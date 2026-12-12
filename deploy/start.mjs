import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const at = path => new URL(path, import.meta.url);
const password = readFileSync(at('../private/admin.txt'), 'utf8').trim();
if (password.length < 16 || !existsSync(at('../data/store.sqlite'))) {
  throw new Error('Missing database or admin password');
}
Object.assign(process.env, {
  NODE_ENV: 'production',
  HOSTNAME: '127.0.0.1',
  PORT: '3100',
  SAHOUR_DATA: fileURLToPath(at('../data/')),
  SAHOUR_ADMIN_PASSWORD: password,
});
await import('./server.js');
