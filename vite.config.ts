import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const PORT = Number(process.env.QUIRE_PORT ?? 5194);

// 组件画廊（examples/）：e2e 在这页上量字号、无障碍、截图，打磨组件也在这页上做。
export default defineConfig({
  root: new URL('./examples', import.meta.url).pathname,
  plugins: [react(), tailwindcss()],
  server: {
    host: '127.0.0.1',
    port: PORT,
    strictPort: true,
  },
});
