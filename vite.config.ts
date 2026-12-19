import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The site is served from https://youngeunbae.github.io/zero-emission-truck-survey/,
// so every asset path starts with the repository name.
export default defineConfig({
  base: '/zero-emission-truck-survey/',
  plugins: [react()],
  build: {
    sourcemap: false,
  },
});
