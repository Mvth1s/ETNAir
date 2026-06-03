import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    host: '0.0.0.0',
    port: 8080,
    hmr: {
      host: '172.16.248.210'
    }
  }
  ,
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setupTests.js']
  }
})
