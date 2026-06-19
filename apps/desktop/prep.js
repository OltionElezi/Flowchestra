// Copies the freshly built web app (apps/web/dist) into ./renderer so Electron can load
// it via file://. Run `npm run build` in apps/web with VITE_BASE=./ first.
const fs = require('node:fs');
const path = require('path');

const src = path.join(__dirname, '..', 'web', 'dist');
const dest = path.join(__dirname, 'renderer');

if (!fs.existsSync(src)) {
  console.error('Web build not found at', src);
  console.error('Build it first:  (in apps/web)  VITE_BASE=./ npm run build');
  process.exit(1);
}
fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(src, dest, { recursive: true });
console.log('✓ Copied web build into desktop/renderer');
