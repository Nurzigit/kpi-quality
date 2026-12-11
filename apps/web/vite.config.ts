import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    proxy: { '/api': process.env.VITE_API_PROXY ?? 'http://localhost:4000' },
  },
  build: { target: 'es2022', sourcemap: false },
});
