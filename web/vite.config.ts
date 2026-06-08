import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const HUB = 'http://localhost:4317';

// In dev, proxy API + WebSocket to the hub so the whole app is same-origin.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': HUB,
      '/ws': { target: HUB, ws: true },
    },
  },
});
