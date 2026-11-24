const path = require('path');
const { withVietGoAIFallback } = require('../compat/expo/aiResolver');

test.each(['AIAssistantScreen', 'AITripPlannerScreen'])(
  'Expo resolves %s to a screen without native services',
  name => {
    const config = withVietGoAIFallback({ resolver: {} }, '/expo-project');
    const result = config.resolver.resolveRequest(
      {},
      `../screens/ai/${name}`,
      'ios',
    );
    expect(result.filePath).toBe(
      path.resolve('/expo-project', 'src/screens/ai/AIUnavailableScreen.tsx'),
    );
  },
);
test('keeps existing Expo resolver for unrelated modules', () => {
  const previous = jest.fn(() => 'unchanged');
  const config = withVietGoAIFallback(
    { resolver: { resolveRequest: previous } },
    '/expo-project',
  );
  expect(config.resolver.resolveRequest({}, 'react-native', 'ios')).toBe(
    'unchanged',
  );
});
