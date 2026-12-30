import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 2500,
    open: true,
    proxy: { '/api': 'http://localhost:5000' }
  },
  build: {
    target: 'baseline-widely-available',
    sourcemap: false,
    minify: 'esbuild'
  },
  optimizeDeps: {
    include: ['react', 'react-dom']
  }
});
