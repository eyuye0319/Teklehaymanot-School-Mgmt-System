// server/classes.ts
// The classes a student can be placed in: Grade 9 to 12, sections A to G.
// Used by sign-up (to record the class a student asks for) and by the
// admin's class requests (to approve it or assign a different one).

import { db } from "./storage.js";
import { uid } from "./auth.js";

export const PLACEMENT_GRADES = [9, 10, 11, 12];
export const PLACEMENT_SECTIONS = ["A", "B", "C", "D", "E", "F", "G"];

// Returns { grade, section } if both are on the allowed list, otherwise null
export function validPlacement(grade: unknown, section: unknown): { grade: number; section: string } | null {
  const g = Number(grade);
  const sec = String(section || "").toUpperCase();
  if (!PLACEMENT_GRADES.includes(g) || !PLACEMENT_SECTIONS.includes(sec)) return null;
  return { grade: g, section: sec };
}

function currentAcademicYear(): string {
  const existing = db.classes.map(c => c.academicYear).filter(Boolean).sort();
  if (existing.length) return existing[existing.length - 1];
  const now = new Date();
  const start = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1; // school year starts in September
  return `${start}/${start + 1}`;
}

// Returns the id of the class for this grade and section, creating it the
// first time it is needed. Anything outside the allowed list returns null.
export function classIdFor(grade: unknown, section: unknown): string | null {
  const place = validPlacement(grade, section);
  if (!place) return null;
  const found = db.classes.find(c => Number(c.grade) === place.grade && String(c.section).toUpperCase() === place.section);
  if (found) return found.id;
  const created = {
    id: `c-${uid()}`,
    name: `Grade ${place.grade}${place.section}`,
    grade: place.grade,
    section: place.section,
    academicYear: currentAcademicYear(),
    advisorTeacherId: null,
  };
  db.classes.push(created);
  return created.id;
}
