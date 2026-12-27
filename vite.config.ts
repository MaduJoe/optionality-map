import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // 어느 경로에 올려도 열리도록 상대 경로로 빌드한다
  base: './',
  plugins: [react(), tailwindcss()],
})
