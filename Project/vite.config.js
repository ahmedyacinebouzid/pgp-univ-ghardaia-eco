import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { terser } from 'rollup-plugin-terser'

require('dotenv').config()

// https://vitejs.dev/config/
export default defineConfig({
  sourcemap: false,
  plugins: [react()],
  build: {
    // minify the output with terser
    rollupOptions: {
      plugins: [terser()],
    },
  },
})
