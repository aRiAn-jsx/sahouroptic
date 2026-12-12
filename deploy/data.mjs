import { DatabaseSync, backup } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';

const [, , action, directory, destination] = process.argv;
if (!directory || !['init', 'backup'].includes(action)) {
  throw new Error('Use data.mjs init DATA_DIR or data.mjs backup DATA_DIR NEW_FILE');
}
const file = resolve(directory, 'store.sqlite');
if (action === 'init' && !existsSync(file)) {
  const packed = readFileSync(new URL('./store.sqlite.gz.b64', import.meta.url), 'ascii');
  const bytes = gunzipSync(Buffer.from(packed, 'base64'));
  if (createHash('sha256').update(bytes).digest('hex') !==
      'eb241d8faf6c159c2a80f0bf1c2138d0fe40702ba79e18ee0957fd293c9eba65') {
    throw new Error('Invalid SQLite snapshot');
  }
  mkdirSync(directory, { recursive: true });
  writeFileSync(file, bytes, { flag: 'wx', mode: 0o600 });
}
function verify(path) {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    if (db.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok') {
      throw new Error('SQLite integrity check failed');
    }
    for (const table of ['versions', 'tickets', 'photos', 'sessions', 'attempts']) {
      db.prepare('SELECT 1 FROM ' + table + ' LIMIT 1').get();
    }
  } catch (error) {
    db.close();
    throw error;
  }
  return db;
}
const db = verify(file);
try {
  if (action === 'backup') {
    if (!destination) throw new Error('Specify a new backup file');
    writeFileSync(destination, '', { flag: 'wx', mode: 0o600 });
    await backup(db, destination);
    verify(destination).close();
  }
} finally {
  db.close();
}
console.log('SQLite OK:', destination || file);
