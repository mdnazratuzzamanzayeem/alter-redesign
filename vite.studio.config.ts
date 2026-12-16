import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

const rootDir = import.meta.dirname;
const outDir = path.resolve(rootDir, 'dist-studio');

/**
 * Independent Alter Studio (Admin CMS) Vite configuration.
 * Builds strictly into dist-studio/ for separate deployment at studio.<domain>.
 * Zero Admin Studio code is ever bundled into the public website's dist/.
 */
export default defineConfig({
  root: rootDir,
  publicDir: path.resolve(rootDir, 'studio/public'),
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'alter-studio-root-html',
      closeBundle() {
        const nestedHtml = path.join(outDir, 'studio', 'index.html');
        const rootHtml = path.join(outDir, 'index.html');
        if (fs.existsSync(nestedHtml)) {
          fs.renameSync(nestedHtml, rootHtml);
          fs.rmSync(path.join(outDir, 'studio'), { recursive: true, force: true });
        }
      },
    },
  ],
  build: {
    target: 'es2022',
    outDir,
    emptyOutDir: true,
    cssCodeSplit: true,
    rollupOptions: {
      input: path.resolve(rootDir, 'studio/index.html'),
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('node_modules/@supabase/')) {
            return 'vendor-supabase';
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': rootDir,
      '@studio': path.resolve(rootDir, 'src-studio'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3001,
    strictPort: true,
  },
});
