import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During `npm run dev`, calls to /api are proxied to the Express server on :4000.
// In production, Express serves the built files and the API together.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000'
    }
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom']
        }
      }
    }
  }
});
