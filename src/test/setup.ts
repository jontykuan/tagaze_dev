// Mock minimal browser globals for react-native-web in node environment
if (typeof globalThis.document === 'undefined') {
  globalThis.document = {
    createElement: () => ({
      setAttribute: () => {},
      style: {},
      addEventListener: () => {},
      removeEventListener: () => {}
    }),
    getElementById: () => null,
    body: {
      appendChild: () => {},
      removeChild: () => {}
    }
  } as any;
}

if (typeof globalThis.window === 'undefined') {
  globalThis.window = {
    addEventListener: () => {},
    removeEventListener: () => {},
    location: { href: 'http://localhost' }
  } as any;
}
