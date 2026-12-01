module.exports = {
  preset: '@react-native/jest-preset',
  // The library ships TypeScript source, so Jest has to compile it like React Native's own packages.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@scribeup)/)',
  ],
};
