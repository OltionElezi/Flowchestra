import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// The design tokens live at the repo root (styles.css + tokens/*). Allow Vite to
// serve them so the web app links the canonical design system rather than copying it.
const repoRoot = fileURLToPath(new URL('../../', import.meta.url));

export default defineConfig({
  plugins: [react()],
  // Relative base so the built app also loads over file:// inside the Electron desktop
  // shell. Set VITE_BASE=./ for the desktop build; defaults to '/' for web hosting.
  base: process.env.VITE_BASE || '/',
  server: {
    port: 5173,
    fs: { allow: [repoRoot] },
  },
});
