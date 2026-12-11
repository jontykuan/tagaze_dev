import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./src/test/setup.ts'],
    pool: 'threads',
    poolOptions: {
      threads: {
        singleThread: true
      }
    },
    alias: {
      'react-native': 'react-native-web'
    }
  },
  resolve: {
    alias: {
      'react-native': 'react-native-web'
    }
  }
});
