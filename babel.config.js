module.exports = {
  presets: ['module:@react-native/babel-preset'],
  env: {
    // Jest runs CommonJS; Metro keeps the production lazy import unchanged.
    test: { plugins: ['@babel/plugin-transform-dynamic-import'] },
  },
};
