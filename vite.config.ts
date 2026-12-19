import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The site is served from https://youngeunbae.github.io/zero-emission-truck-survey/,
// so every asset path starts with the repository name. PR previews live one level
// deeper (.../pr-preview/pr-12/), so the preview workflow sets BASE_PATH.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/zero-emission-truck-survey/',
  plugins: [react()],
  build: {
    sourcemap: false,
  },
});
