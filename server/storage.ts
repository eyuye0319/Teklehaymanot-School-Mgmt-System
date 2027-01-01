// server/storage.ts
// Data layer for TSSMS.
//
// With DATABASE_URL (or POSTGRES_URL) set, every record is a row in Postgres:
//   records(collection, id, data jsonb)
// Each API request loads only the collections it needs, and a save writes
// only the rows that changed, so staff saving at the same time do not
// overwrite each other. Without a database URL, a local JSON file is used,
// which is enough for development.
//
// Route handlers use the `db` object as if it were in memory
// (db.students.find(...), db.books.push(...)); each request gets its own
// copy through AsyncLocalStorage, so concurrent requests never share state.

import fs from "fs";
import path from "path";
import { AsyncLocalStorage } from "async_hooks";
import pg from "pg";
import type {
  User, Student, Teacher, Parent, Class, Subject, Attendance,
  Exam, Result, Assignment, Submission, Book, BorrowRecord,
  Payment, Announcement, Timetable
} from "../shared/types.js";

export interface DatabaseSchema {
  users: User[];
  teachers: Teacher[];
  parents: Parent[];
  classes: Class[];
  students: Student[];
  subjects: Subject[];
  attendance: Attendance[];
  exams: Exam[];
  results: Result[];
  assignments: Assignment[];
  submissions: Submission[];
  books: Book[];
  borrowRecords: BorrowRecord[];
  payments: Payment[];
  announcements: Announcement[];
  timetables: Timetable[];
}

export type CollectionName = keyof DatabaseSchema;

export const COLLECTIONS: CollectionName[] = [
  "users", "teachers", "parents", "classes", "students", "subjects",
  "attendance", "exams", "results", "assignments", "submissions", "books",
  "borrowRecords", "payments", "announcements", "timetables",
];

export function emptyDB(): DatabaseSchema {
  return Object.fromEntries(COLLECTIONS.map(c => [c, []])) as unknown as DatabaseSchema;
}

// Local data file (git-ignored, so real records never reach the repository).
// DATA_FILE can point elsewhere, which the tests use to keep your data safe.
const DB_PATH = process.env.DATA_FILE || path.join(process.cwd(), "data", "db.json");
// Sample school, used only when SEED_DEMO_DATA=on
const DEMO_DATA_PATH = path.join(process.cwd(), "server", "data", "demo_data.json");

function readDemoData(): DatabaseSchema | null {
  if (process.env.SEED_DEMO_DATA !== "on") return null;
  try {
    return { ...emptyDB(), ...JSON.parse(fs.readFileSync(DEMO_DATA_PATH, "utf-8")) };
  } catch (error) {
    console.error("Failed to load demo data", error);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Backend selection
// ---------------------------------------------------------------------------

const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;
export const usePostgres = Boolean(DATABASE_URL);

let pool: pg.Pool | null = null;
function getPool(): pg.Pool {
  if (!pool) {
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(DATABASE_URL!);
    pool = new pg.Pool({
      connectionString: DATABASE_URL,
      max: 3,
      ssl: local ? undefined : { rejectUnauthorized: false },
    });
  }
  return pool;
}

let schemaReady: Promise<void> | null = null;

// Create tables on first use, and load the sample school into an empty
// database when SEED_DEMO_DATA=on.
function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      const p = getPool();
      await p.query(`
        CREATE TABLE IF NOT EXISTS records (
          collection text NOT NULL,
          id text NOT NULL,
          data jsonb NOT NULL,
          updated_at timestamptz NOT NULL DEFAULT now(),
          PRIMARY KEY (collection, id)
        );
        CREATE INDEX IF NOT EXISTS records_attendance_class_date
          ON records ((data->>'classId'), (data->>'date'))
          WHERE collection = 'attendance';
        CREATE INDEX IF NOT EXISTS records_attendance_date
          ON records ((data->>'date'))
          WHERE collection = 'attendance';
        CREATE TABLE IF NOT EXISTS app_kv (
          key text PRIMARY KEY,
          value text NOT NULL,
          expires_at timestamptz
        );
      `);
      const { rowCount } = await p.query("SELECT 1 FROM records LIMIT 1");
      const demo = rowCount ? null : readDemoData();
      if (demo) {
        const rows: Record<string, any>[] = [];
        for (const c of COLLECTIONS) for (const row of (demo[c] as any[])) rows.push({ c, row });
        await upsertRows(p, rows.map(r => [r.c, r.row.id, r.row]));
      }
    })().catch(error => {
      schemaReady = null; // retry on the next request
      throw error;
    });
  }
  return schemaReady;
}

async function upsertRows(client: pg.Pool | pg.PoolClient, rows: [string, string, any][]) {
  for (let i = 0; i < rows.length; i += 500) {
    const chunk = rows.slice(i, i + 500);
    await client.query(
      `INSERT INTO records (collection, id, data)
       SELECT * FROM unnest($1::text[], $2::text[], $3::jsonb[])
       ON CONFLICT (collection, id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
      [chunk.map(r => r[0]), chunk.map(r => r[1]), chunk.map(r => JSON.stringify(r[2]))]
    );
  }
}

// ---------------------------------------------------------------------------
// Local file backend
// ---------------------------------------------------------------------------

let fileDb: DatabaseSchema | null = null;

function loadFileDb(): DatabaseSchema {
  if (fileDb) return fileDb;
  try {
    if (fs.existsSync(DB_PATH)) {
      fileDb = { ...emptyDB(), ...JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) };
      return fileDb!;
    }
  } catch (error) {
    console.error("Failed to load the local data file, starting from the seed", error);
  }
  fileDb = readDemoData() || emptyDB();
  return fileDb;
}

function writeFileDb() {
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(fileDb, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to save the local data file", error);
  }
}

// ---------------------------------------------------------------------------
// Per-request data
// ---------------------------------------------------------------------------

interface RequestData {
  db: DatabaseSchema;
  loaded: Set<CollectionName>;
  snapshot: Map<CollectionName, Map<string, string>>;
  dirty: boolean;
  label: string;
}

const requestData = new AsyncLocalStorage<RequestData>();

function current(): RequestData {
  const store = requestData.getStore();
  if (!store) throw new Error("Data accessed outside of an API request");
  return store;
}

// `db.students` etc. resolve to the current request's data. A collection
// the route did not ask for throws, instead of quietly looking empty.
export const db: DatabaseSchema = new Proxy({} as DatabaseSchema, {
  get(_t, prop: string) {
    const store = current();
    if (!store.loaded.has(prop as CollectionName)) {
      throw new Error(`Data "${prop}" was not loaded for ${store.label}`);
    }
    return (store.db as any)[prop];
  },
  set(_t, prop: string, value) {
    const store = current();
    if (!store.loaded.has(prop as CollectionName)) {
      throw new Error(`Data "${prop}" was not loaded for ${store.label}`);
    }
    (store.db as any)[prop] = value;
    return true;
  },
});

// Mark the current request's data as changed. With Postgres the changes are
// written by persistChanges(); the local file is written right away.
export function saveDB(_db?: unknown) {
  if (usePostgres) {
    current().dirty = true;
  } else {
    writeFileDb();
  }
}

export interface AttendanceFilter {
  classId?: string;
  date?: string;
}

// Load the given collections and run `next` with them as `db`.
export async function withData(
  label: string,
  collections: CollectionName[],
  attendance: AttendanceFilter | "none",
  next: () => void
): Promise<void> {
  if (!usePostgres) {
    const all = loadFileDb();
    const store: RequestData = {
      db: all, loaded: new Set(COLLECTIONS), snapshot: new Map(), dirty: false, label,
    };
    requestData.run(store, next);
    return;
  }

  await ensureSchema();
  const wanted = [...new Set(collections.filter(c => c !== "attendance"))];
  const data = emptyDB();
  const { rows } = await getPool().query(
    "SELECT collection, data FROM records WHERE collection = ANY($1::text[])",
    [wanted]
  );
  for (const r of rows) (data as any)[r.collection].push(r.data);

  const loaded = new Set<CollectionName>(wanted);
  if (attendance !== "none") {
    const where = ["collection = 'attendance'"];
    const params: string[] = [];
    if (attendance.classId) { params.push(attendance.classId); where.push(`data->>'classId' = $${params.length}`); }
    if (attendance.date) { params.push(attendance.date); where.push(`data->>'date' = $${params.length}`); }
    const att = await getPool().query(`SELECT data FROM records WHERE ${where.join(" AND ")}`, params);
    data.attendance = att.rows.map(r => r.data);
    loaded.add("attendance");
  }

  const snapshot = new Map<CollectionName, Map<string, string>>();
  for (const c of loaded) {
    snapshot.set(c, new Map((data[c] as any[]).map(row => [String(row.id), JSON.stringify(row)])));
  }

  requestData.run({ db: data, loaded, snapshot, dirty: false, label }, next);
}

export function hasChanges(): boolean {
  return usePostgres && current().dirty;
}

// Write the rows this request added, changed or removed, in one transaction.
export async function persistChanges(): Promise<void> {
  const store = current();
  if (!usePostgres || !store.dirty) return;

  const upserts: [string, string, any][] = [];
  const deletes: [string, string][] = [];
  for (const c of store.loaded) {
    const before = store.snapshot.get(c)!;
    const seen = new Set<string>();
    for (const row of store.db[c] as any[]) {
      const id = String(row.id);
      seen.add(id);
      const json = JSON.stringify(row);
      if (before.get(id) !== json) upserts.push([c, id, row]);
    }
    for (const id of before.keys()) if (!seen.has(id)) deletes.push([c, id]);
  }
  if (!upserts.length && !deletes.length) { store.dirty = false; return; }

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    if (deletes.length) {
      await client.query(
        `DELETE FROM records r USING unnest($1::text[], $2::text[]) AS d(collection, id)
         WHERE r.collection = d.collection AND r.id = d.id`,
        [deletes.map(d => d[0]), deletes.map(d => d[1])]
      );
    }
    await upsertRows(client, upserts);
    await client.query("COMMIT");
    store.dirty = false;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

// ---------------------------------------------------------------------------
// Attendance totals for the dashboard (computed in the database)
// ---------------------------------------------------------------------------

export interface AttendanceSummary {
  total: number;
  present: number;
  byDate: { date: string; total: number; present: number }[]; // last 7 recorded days
}

export async function attendanceSummary(): Promise<AttendanceSummary> {
  const isPresent = (s: string) => s === "PRESENT" || s === "LATE";
  if (!usePostgres) {
    const all = loadFileDb().attendance;
    const dates = [...new Set(all.map(a => a.date))].sort().slice(-7);
    return {
      total: all.length,
      present: all.filter(a => isPresent(a.status)).length,
      byDate: dates.map(date => {
        const day = all.filter(a => a.date === date);
        return { date, total: day.length, present: day.filter(a => isPresent(a.status)).length };
      }),
    };
  }
  const present = "count(*) FILTER (WHERE data->>'status' IN ('PRESENT', 'LATE'))";
  const totals = await getPool().query(
    `SELECT count(*)::int AS total, ${present}::int AS present FROM records WHERE collection = 'attendance'`
  );
  const days = await getPool().query(
    `SELECT data->>'date' AS date, count(*)::int AS total, ${present}::int AS present
     FROM records WHERE collection = 'attendance'
     GROUP BY 1 ORDER BY 1 DESC LIMIT 7`
  );
  return {
    total: totals.rows[0].total,
    present: totals.rows[0].present,
    byDate: days.rows.reverse(),
  };
}

// ---------------------------------------------------------------------------
// Small key-value store (session secret, failed sign-in counters)
// ---------------------------------------------------------------------------

const localKv = new Map<string, { value: string; expires: number | null }>();

export async function kvGet(key: string): Promise<string | null> {
  if (!usePostgres) {
    const e = localKv.get(key);
    if (!e || (e.expires !== null && e.expires < Date.now())) return null;
    return e.value;
  }
  await ensureSchema();
  const r = await getPool().query(
    "SELECT value FROM app_kv WHERE key = $1 AND (expires_at IS NULL OR expires_at > now())",
    [key]
  );
  return r.rows[0]?.value ?? null;
}

// Set a value only if the key has none yet; returns the stored value.
export async function kvSetIfMissing(key: string, value: string): Promise<string> {
  if (!usePostgres) {
    if (!localKv.has(key)) localKv.set(key, { value, expires: null });
    return localKv.get(key)!.value;
  }
  await ensureSchema();
  await getPool().query(
    "INSERT INTO app_kv (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING",
    [key, value]
  );
  return (await kvGet(key))!;
}

// Add one to a counter that resets after `ttlSeconds`.
export async function kvIncrement(key: string, ttlSeconds: number): Promise<number> {
  if (!usePostgres) {
    const e = localKv.get(key);
    if (!e || (e.expires !== null && e.expires < Date.now())) {
      localKv.set(key, { value: "1", expires: Date.now() + ttlSeconds * 1000 });
      return 1;
    }
    e.value = String(Number(e.value) + 1);
    return Number(e.value);
  }
  await ensureSchema();
  const r = await getPool().query(
    `INSERT INTO app_kv (key, value, expires_at) VALUES ($1, '1', now() + make_interval(secs => $2))
     ON CONFLICT (key) DO UPDATE SET
       value = CASE WHEN app_kv.expires_at < now() THEN '1' ELSE (app_kv.value::int + 1)::text END,
       expires_at = CASE WHEN app_kv.expires_at < now() THEN now() + make_interval(secs => $2) ELSE app_kv.expires_at END
     RETURNING value`,
    [key, ttlSeconds]
  );
  return Number(r.rows[0].value);
}

export async function kvDelete(key: string): Promise<void> {
  if (!usePostgres) { localKv.delete(key); return; }
  await ensureSchema();
  await getPool().query("DELETE FROM app_kv WHERE key = $1", [key]);
}
