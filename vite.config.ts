import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'motion-vendor': ['framer-motion', 'gsap'],
          'firebase-vendor': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
          'firebase-storage-vendor': ['firebase/storage'],
        },
      },
    },
  },
});
