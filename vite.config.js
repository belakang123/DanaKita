import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// https://vitejs.dev/config/
// PENTING: base: './' agar semua asset path bersifat relative
// sehingga kompatibel dengan file:///android_asset/www/index.html
export default defineConfig({
  plugins: [
    react(),
    viteSingleFile(), // ← inline semua JS + CSS ke dalam 1 file index.html
  ],
  base: './',
  build: {
    outDir: 'dist',
    // Semua aset diinline, tidak perlu assets dir terpisah
    assetsInlineLimit: Infinity,
    // Nonaktifkan CSS code splitting agar semua CSS masuk inline
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        // JANGAN pakai manualChunks saat pakai singlefile
        // karena semua harus jadi 1 bundle
        inlineDynamicImports: true,
      },
    },
  },
})
