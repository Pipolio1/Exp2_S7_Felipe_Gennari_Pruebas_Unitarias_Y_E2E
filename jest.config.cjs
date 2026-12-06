module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  // MSW y sus dependencias se distribuyen como ESM puro: hay que
  // dejar que babel-jest también transforme estos paquetes (incluye
  // archivos .mjs, que el transform por defecto no cubre).
  transform: {
    '^.+\\.[tj]sx?$': 'babel-jest',
    '^.+\\.mjs$': 'babel-jest',
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(msw|@mswjs|@msw|@open-draft|until-async|strict-event-emitter|headers-polyfill|outvariant|rettime|is-node-process|cookie|set-cookie-parser|tough-cookie|tagged-tag|type-fest)/)',
  ],
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/mocks/browser.js',
  ],
  coverageThreshold: {
    global: {
      statements: 60,
      functions: 60,
      lines: 60,
    },
  },
};
