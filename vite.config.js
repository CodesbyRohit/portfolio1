import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2020',
    // The intentionally large, lazy-loaded 3D chunk exceeds Vite's default
    // 500 kB warning threshold — raise it so the warning is not noise.
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // Split the heavy 3D stack into its own chunk (lazy-loaded with the Hero canvas)
            if (
              id.includes('three') ||
              id.includes('@react-three') ||
              id.includes('postprocessing') ||
              id.includes('troika') ||
              id.includes('maath')
            ) {
              return 'three-core';
            }
            // React + animation runtime in a shared vendor chunk
            if (id.includes('react') || id.includes('framer-motion')) {
              return 'vendor';
            }
            return 'deps';
          }
        },
      },
    },
  },
});
