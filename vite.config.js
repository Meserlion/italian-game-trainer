import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: { port: 5199 },
  worker: { format: 'es' },
  test: { include: ['tests/**/*.test.js'], environment: 'node' },
})
