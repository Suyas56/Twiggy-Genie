import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiTarget = process.env.VITE_API_PROXY ?? 'http://127.0.0.1:3000';
const proxy = { '/api': apiTarget, '/health': apiTarget };

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Keep framework code cacheable across application-only releases.
        manualChunks: { react: ['react', 'react-dom/client', 'react/jsx-runtime'] },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy,
  },
  preview: { proxy },
});
