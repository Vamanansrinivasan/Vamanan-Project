import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.resolve(__dirname, '../mysql-data');
const mysqldPath = 'C:\\Program Files\\MySQL\\MySQL Server 8.4\\bin\\mysqld.exe';

if (!fs.existsSync(mysqldPath)) {
  console.error(`MySQL Server binary not found at: ${mysqldPath}`);
  process.exit(1);
}

if (!fs.existsSync(dataDir)) {
  console.error(`MySQL data directory not found at: ${dataDir}`);
  process.exit(1);
}

console.log(`Starting MySQL 8.4 with datadir: ${dataDir}`);
const child = spawn(mysqldPath, [`--datadir=${dataDir}`, '--port=3306', '--console'], {
  stdio: 'inherit'
});

const shutdown = () => {
  if (!child.killed) child.kill('SIGTERM');
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
