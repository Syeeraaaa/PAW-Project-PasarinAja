module.exports = {
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.js'],
    setupFiles: ['./tests/setup/test-setup.js'],
    clearMocks: true,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      reportsDirectory: './coverage',
      include: [
        'controllers/**', 'services/**', 'utils/**',
        'middlewares/**', 'routes/**', 'models/**', 'app.js',
      ],
      exclude: ['utils/seed.js', 'tests/**', 'coverage/**'],
    },
  },
};