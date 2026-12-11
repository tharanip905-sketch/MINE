import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const extraArgs = process.argv.slice(2);

const authProc = spawn(process.execPath, [path.join(rootDir, 'server', 'index.mjs')], {
  cwd: rootDir,
  stdio: 'inherit',
});

const viteScript = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
const viteProc = spawn(process.execPath, [viteScript, ...extraArgs], {
  cwd: rootDir,
  stdio: 'inherit',
});

function shutdown(code = 0) {
  if (!authProc.killed) authProc.kill();
  if (!viteProc.killed) viteProc.kill();
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
authProc.on('exit', (code) => {
  if (code && code !== 0) shutdown(code);
});
viteProc.on('exit', (code) => shutdown(code ?? 0));
