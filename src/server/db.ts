import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { env } from "./env";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS shares (
  slug        TEXT PRIMARY KEY,
  question    TEXT NOT NULL,
  provider    TEXT NOT NULL,
  mode        TEXT NOT NULL,
  answer      TEXT,
  answered_by TEXT,
  answer_ms   INTEGER,
  signature   TEXT,
  created_at  TEXT NOT NULL,
  views       INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS shares_created_at ON shares (created_at);
CREATE INDEX IF NOT EXISTS shares_mode_created ON shares (mode, created_at);
`;

let instance: DatabaseSync | null = null;

export function openDb(path: string): DatabaseSync {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec(SCHEMA);
  return db;
}

export function getDb(): DatabaseSync {
  if (!instance) {
    instance = openDb(env().LMCTFY_DB);
  }
  return instance;
}

export function closeDb(): void {
  instance?.close();
  instance = null;
}
