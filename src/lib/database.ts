import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { defaults, type Catalog } from "./catalog";
let connection: DatabaseSync;
export function db() {
  if (!connection) {
    const dir = process.env.SAHOUR_DATA || ".sahour";
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const sql = new DatabaseSync(join(dir, "store.sqlite"));
    sql.exec(`PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS photos(id TEXT PRIMARY KEY,content BLOB);
 CREATE TABLE IF NOT EXISTS versions(id INTEGER PRIMARY KEY, created INTEGER, label TEXT, data TEXT);
 CREATE TABLE IF NOT EXISTS tickets(id TEXT PRIMARY KEY,kind TEXT,name TEXT,phone TEXT,details TEXT,status TEXT,slot TEXT UNIQUE,created INTEGER,note TEXT,secret TEXT,moves INTEGER DEFAULT 0);
 CREATE INDEX IF NOT EXISTS booking_secret ON tickets(secret);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,expires INTEGER);
 CREATE TABLE IF NOT EXISTS attempts(at INTEGER);`);
    connection = sql;
  }
  return connection;
}
export function latest() {
  const row = db()
    .prepare("SELECT id,data FROM versions ORDER BY id DESC LIMIT 1")
    .get();
  return {
    version: Number(row?.id || 0),
    catalog: (row
      ? JSON.parse(String(row.data))
      : structuredClone(defaults)) as Catalog,
  };
}
export const catalog = () => latest().catalog;
