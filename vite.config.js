import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { firstPaint } from './scripts/first-paint.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), firstPaint()],
})
