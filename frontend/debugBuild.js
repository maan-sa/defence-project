const { spawnSync } = require('child_process');
const fs = require('fs');

const result = spawnSync('npx.cmd', ['vite', 'build'], { encoding: 'utf-8', shell: true });
if (result.error) {
  fs.writeFileSync('build_debug.txt', 'SPAWN ERROR: ' + result.error.message);
} else {
  fs.writeFileSync('build_debug.txt', 'STDOUT:\n' + (result.stdout || '') + '\nSTDERR:\n' + (result.stderr || ''));
}
