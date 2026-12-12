const sharedConfig = {
  setupFiles: ['./jest.setup.js'],
  transformIgnorePatterns: [
    '/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|@react-native-async-storage|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|react-redux|@reduxjs/toolkit|immer|redux|redux-thunk|reselect|use-sync-external-store))',
    '/node_modules/react-native-reanimated/plugin/',
    '/node_modules/@react-native/babel-preset/',
  ],
};

module.exports = {
  projects: [
    {
      ...sharedConfig,
      displayName: 'native',
      preset: 'jest-expo',
      testMatch: ['**/__tests__/**/*.test.(ts|tsx)'],
      testPathIgnorePatterns: ['/node_modules/', '\\.web\\.test\\.tsx?$'],
    },
    {
      ...sharedConfig,
      displayName: 'web',
      preset: 'jest-expo/web',
      testMatch: ['**/__tests__/**/*.web.test.(ts|tsx)'],
    },
  ],
  coverageDirectory: 'coverage',
  collectCoverageFrom: ['src/**/*.{ts,tsx}'],
};
