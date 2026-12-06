import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    // La app vive en la subruta del base de Vite en el puerto dev.
    baseUrl: 'http://localhost:5173/Exp2_S7_Felipe_Gennari_Pruebas_Unitarias_Y_E2E/',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: false,
    video: false,
  },
});
