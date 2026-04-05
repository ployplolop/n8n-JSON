import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': {
        target: 'https://kochchakorn.app.n8n.cloud',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/webhook'),
      },
    },
  },
})
