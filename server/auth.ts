// server/auth.ts
// Identity: passwords, session tokens, the owner admin account from the
// environment, and limits on failed sign-ins.

import express from "express";
import crypto from "crypto";
import {
  db, saveDB, kvGet, kvSetIfMissing, kvIncrement, kvDelete, usePostgres,
} from "./storage.js";
import type {
  User,
} from "../shared/types.js";

// --- Password handling ---
// Seeded demo accounts have no stored password; they sign in with the
// password for their role, as listed on the login page.
export const DEMO_PASSWORDS: Record<string, string> = {
  SUPER_ADMIN: "admin123",
  SCHOOL_ADMIN: "admin123",
  TEACHER: "teacher123",
  STUDENT: "student123",
  PARENT: "parent123",
};

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

export function verifyPassword(user: User, password: string): boolean {
  const stored = (user as any).password as string | undefined;
  if (!stored) {
    if (!demoAccountsEnabled) return false;
    const demo = DEMO_PASSWORDS[user.role];
    return demo !== undefined && safeEqual(password, demo);
  }
  if (stored.startsWith("scrypt:")) {
    const [, salt, hash] = stored.split(":");
    const candidate = crypto.scryptSync(password, salt, 64).toString("hex");
    return safeEqual(candidate, hash);
  }
  // Legacy record saved before hashing was added
  return safeEqual(password, stored);
}

// Never send stored password data to the client
export function publicUser<T extends User | undefined | null>(user: T): T {
  if (!user) return user;
  const { password, ownerEnvPassword, ...rest } = user as any;
  return rest as T;
}

// Unique record ids: a timestamp alone can repeat when two saves happen in
// the same millisecond, and the database would then overwrite a record
export function uid(): string {
  return `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
}

// --- Signed session tokens ---
export let authSecret: string | null = process.env.AUTH_SECRET || null;

export async function getAuthSecret(): Promise<string> {
  if (authSecret) return authSecret;
  // Stored in the database so every server instance signs with the same key
  if (!usePostgres) {
    console.warn("AUTH_SECRET is not set; using a per-process secret (sessions end when the server restarts).");
  }
  authSecret = await kvSetIfMissing("auth-secret", crypto.randomBytes(32).toString("hex"));
  return authSecret;
}

export const TOKEN_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export function signToken(user: User, secret: string): string {
  const payload = Buffer.from(JSON.stringify({
    sub: user.id,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  })).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyToken(token: string, secret: string): string | null {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  if (!safeEqual(sig, expected)) return null;
  try {
    const { sub, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof sub !== "string" || typeof exp !== "number" || exp < Date.now() / 1000) return null;
    return sub;
  } catch {
    return null;
  }
}

// --- Owner admin account from environment variables ---
export let adminEnsured = false;

export function ensureOwnerAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || adminEnsured) return;
  adminEnsured = true;
  const existing = db.users.find(u => u.email.toLowerCase() === email);
  if (!existing) {
    const admin: User = {
      // Same id on every server instance, so two cannot create two owners
      id: `u-owner-${crypto.createHash("sha256").update(email).digest("hex").slice(0, 12)}`,
      email,
      name: process.env.ADMIN_NAME || "School Owner",
      role: "SUPER_ADMIN",
      createdAt: new Date().toISOString(),
    };
    (admin as any).password = hashPassword(password);
    (admin as any).ownerEnvPassword = hashPassword(password);
    db.users.push(admin);
    saveDB(db);
    return;
  }
  // Re-apply ADMIN_PASSWORD only when that setting changed, so a password
  // changed inside the app is not overwritten on every cold start.
  const envRecorded = (existing as any).ownerEnvPassword as string | undefined;
  const envChanged = !envRecorded || !verifyPassword({ ...existing, password: envRecorded } as any, password);
  if (existing.role !== "SUPER_ADMIN" || envChanged) {
    existing.role = "SUPER_ADMIN";
    if (envChanged) {
      (existing as any).password = hashPassword(password);
      (existing as any).ownerEnvPassword = hashPassword(password);
    }
    saveDB(db);
  }
}

// Students a signed-in student or parent is linked to; null means "all" (staff)
export function linkedStudentIds(user: User): Set<string> | null {
  if (user.role === "STUDENT") {
    return new Set(db.students.filter(s => s.userId === user.id).map(s => s.id));
  }
  if (user.role === "PARENT") {
    const parentIds = new Set(db.parents.filter(p => p.userId === user.id).map(p => p.id));
    return new Set(db.students.filter(s => s.parentId && parentIds.has(s.parentId)).map(s => s.id));
  }
  return null;
}

export function temporaryPassword(): string {
  return crypto.randomBytes(9).toString("base64url"); // 12 characters
}

// For accounts an admin creates: use the given password, or generate one
export function prepareAccountPassword(email: string, password: unknown):
  { password: string; generated: boolean } | { error: string; status: number } {
  if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { error: "A user with this email already exists", status: 409 };
  }
  if (password === undefined || password === null || password === "") {
    return { password: temporaryPassword(), generated: true };
  }
  if (typeof password !== "string" || password.length < 8) {
    return { error: "Password must be at least 8 characters", status: 400 };
  }
  return { password, generated: false };
}

// --- Login attempt limits ---
// After too many failed sign-ins, further attempts are refused for a while.
// Limits apply per email+IP (stops password guessing on one account without
// letting a stranger lock a real user out everywhere) and per IP overall.
export const LOGIN_WINDOW_SECONDS = 15 * 60;
export const MAX_FAILS_PER_ACCOUNT = 5;
export const MAX_FAILS_PER_IP = 20;
export function clientIp(req: express.Request): string {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || req.socket.remoteAddress || "unknown";
}

// Storage errors must not block sign-in, so these helpers never throw
export function logLimitError(error: unknown): null {
  console.error("Login limit storage error", error);
  return null;
}
export async function failCount(key: string): Promise<number> {
  return Number(await kvGet(key).catch(logLimitError)) || 0;
}
export async function addFail(key: string): Promise<void> {
  await kvIncrement(key, LOGIN_WINDOW_SECONDS).catch(logLimitError);
}
export async function clearFails(key: string): Promise<void> {
  await kvDelete(key).catch(logLimitError);
}

// Demo accounts (password-less seed users) can be turned off in production
export const demoAccountsEnabled = process.env.DEMO_ACCOUNTS !== "off";

// Role groups used by permission checks
export const ADMINS = ["SUPER_ADMIN", "SCHOOL_ADMIN"];
export const STAFF = [...ADMINS, "TEACHER"];
