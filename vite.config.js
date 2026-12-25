import { defineConfig } from 'vite';
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 4000 }, server: { port: 5188, strictPort: true, host: '127.0.0.1' } });
