const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

const reactPath = path.resolve(__dirname, 'node_modules/react');
const reactDomPath = path.resolve(__dirname, 'node_modules/react-dom');
const reactNativeWebPath = path.resolve(__dirname, 'node_modules/react-native-web');

config.resolver.extraNodeModules = {
  react: reactPath,
  'react/jsx-runtime': path.resolve(reactPath, 'jsx-runtime.js'),
  'react/jsx-dev-runtime': path.resolve(reactPath, 'jsx-dev-runtime.js'),
  'react-dom': reactDomPath,
  'react-native': reactNativeWebPath,
  'react-native-web': reactNativeWebPath,
  three: path.resolve(__dirname, 'node_modules/three'),
};

// Disable package exports resolution for 'three' — Metro mishandles its exports map
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
