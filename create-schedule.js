const { spawnSync } = require('child_process');

// On Windows, npx is a .cmd file and needs shell: true to be found,
// but we also need to pass the JSON argument correctly.
// We resolve the full npx path and invoke node directly to avoid shell quoting.
const path = require('path');

const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const result = spawnSync(npxCmd, args, {
  encoding: 'utf8',
  cwd: __dirname,
  shell: false,
  env: process.env,
});

if (result.stdout) console.log(result.stdout);
if (result.stderr) console.error(result.stderr);
console.log('Exit code:', result.status);
process.exit(result.status ?? 0);
