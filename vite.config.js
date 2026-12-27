import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: '.vite-build',
    rolldownOptions: { input: ['index.html', 'roadmap-v2.html'] },
  },
});
