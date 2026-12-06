import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Ruta base necesaria para GitHub Pages (debe coincidir con el
  // nombre del repositorio): Exp2_S7_Felipe_Gennari_Pruebas_Unitarias_Y_E2E
  base: '/Exp2_S7_Felipe_Gennari_Pruebas_Unitarias_Y_E2E/',
  plugins: [react()],
})
