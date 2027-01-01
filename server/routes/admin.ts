// server/routes/admin.ts
// Super Admin tools: a full backup download of the school's data.

import express from "express";
import { db, COLLECTIONS } from "../storage.js";
import type { User } from "../../shared/types.js";

const router = express.Router();

// Every record as one JSON file. Password hashes are left out, so the file
// is safe to store; after restoring from it, passwords need to be reset.
router.get("/api/admin/backup", (req, res) => {
  const user = (req as any).user as User;
  if (user.role !== "SUPER_ADMIN") {
    res.status(403).json({ error: "Only a Super Admin can download a backup" });
    return;
  }
  const data: Record<string, unknown[]> = {};
  for (const c of COLLECTIONS) {
    data[c] = c === "users"
      ? db.users.map(u => {
          const { password, ownerEnvPassword, ...rest } = u as any;
          return rest;
        })
      : (db as any)[c];
  }
  const date = new Date().toISOString().slice(0, 10);
  res.setHeader("Content-Disposition", `attachment; filename="tssms-backup-${date}.json"`);
  res.json({
    app: "TSSMS",
    exportedAt: new Date().toISOString(),
    exportedBy: user.email,
    counts: Object.fromEntries(COLLECTIONS.map(c => [c, data[c].length])),
    data,
  });
});

export default router;
