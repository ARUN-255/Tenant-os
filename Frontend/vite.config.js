// vite.config.js: Configures Vite server and /api dev proxy preserving tenant Host header. Written by Arun.
import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: false, //Keeps company-a.localhost in req.headers.host
      },
    },
  },
});