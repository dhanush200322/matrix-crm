import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const tscBin = require.resolve('typescript/bin/tsc');

const initial = spawnSync(process.execPath, [tscBin, '-p', 'tsconfig.json'], {
  stdio: 'inherit',
});
if (initial.status !== 0) {
  process.exit(initial.status ?? 1);
}

const watcher = spawn(process.execPath, [tscBin, '-p', 'tsconfig.json', '--watch', '--preserveWatchOutput'], {
  stdio: 'inherit',
});

const server = spawn(process.execPath, ['--watch', 'dist/main.js'], {
  stdio: 'inherit',
});

function shutdown(signal) {
  watcher.kill(signal);
  server.kill(signal);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
