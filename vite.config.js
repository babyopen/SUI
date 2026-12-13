import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // 相对路径 base，兼容 GitHub Pages 项目子路径（/SUI/）
  base: './',
  plugins: [react()],
  server: {
    port: 5199,
    host: true,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
