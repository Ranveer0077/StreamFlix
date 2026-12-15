
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { readdirSync } from 'fs';
import { fileURLToPath } from 'url';

const root = fileURLToPath(new URL('.', import.meta.url));

const htmlFiles = readdirSync(root)
  .filter(file => file.endsWith('.html'));

const input = Object.fromEntries(
  htmlFiles.map(file => [
    file.replace('.html', ''),
    resolve(root, file)
  ])
);

export default defineConfig({
  plugins: [react()],

  server: {
    port: 3000,
    open: false
  },

  build: {
    rollupOptions: {
      input
    }
  }
});
