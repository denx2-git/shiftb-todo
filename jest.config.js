const nextJest = require('next/jest')

const createJestConfig = nextJest({ dir: './' })

const config = {
  setupFiles: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  testMatch: ['**/__tests__/**/*.test.tsx'],
}

module.exports = createJestConfig(config)
