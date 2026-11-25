import {
  AIStageError,
  aiStage,
  logAIError,
  redactAIError,
  requireAIStop,
} from '../src/utils/aiDiagnostics';
import { getAIErrorMessage } from '../src/utils/aiErrors';

beforeEach(() => {
  jest.spyOn(console, 'info').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

test('preserves the original SDK error and HTTP status through stages', async () => {
  const original = Object.assign(
    new Error('Error fetching: [400 Bad Request] invalid schema'),
    {
      code: 'AI/fetch-error',
      customData: { status: 400 },
    },
  );
  let caught: unknown;
  try {
    await aiStage('planner', () =>
      aiStage('planner.generate', async () => {
        throw original;
      }),
    );
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(AIStageError);
  expect((caught as AIStageError).cause).toBe(original);
  expect(getAIErrorMessage(caught)).toContain('schema');
  expect(JSON.parse(jest.mocked(console.warn).mock.calls[0][1])).toMatchObject({
    httpStatus: 400,
    stage: 'planner.generate',
  });
});

test.each([
  ['app-check', '403 rejected', 'App Check'],
  ['auth', 'unauthenticated', 'đăng nhập'],
  ['planner.generate', '429 quota', 'hạn mức'],
  ['planner.generate', '404 model not found', 'Model'],
  ['planner.json', 'Unexpected token', 'JSON'],
  ['firestore.trip-save', 'permission-denied', 'Firestore'],
  ['assistant.generate', 'AI/parse-failed', 'streaming'],
  ['planner.generate', 'Network request failed', 'mạng'],
  ['planner.generate', 'timeout', 'quá lâu'],
])('classifies %s / %s', (stage, message, expected) => {
  expect(
    getAIErrorMessage(new AIStageError(stage, new Error(message))),
  ).toContain(expected);
});

test('redacts credentials, URLs, email and quoted response content', () => {
  const safe = redactAIError(
    'https://example.com?key=secret Bearer private eyJsecret.part.signature AIzaSecretKey person@example.com "private chat" {"prompt":"private"}',
  );
  for (const secret of ['secret', 'private', 'AIza', 'person@example.com'])
    expect(safe).not.toContain(secret);
});

test('does not log response bodies or the error stack message', () => {
  const error = new Error('Error parsing JSON response: "private chat"');
  logAIError('planner.json', error);
  expect(JSON.stringify(jest.mocked(console.warn).mock.calls)).not.toContain(
    'private chat',
  );
});

test('rejects truncated and blocked responses before text/JSON is consumed', () => {
  expect(() =>
    requireAIStop({ candidates: [{ finishReason: 'MAX_TOKENS' }] }, 'test'),
  ).toThrow('ai/output-limit');
  expect(() =>
    requireAIStop({ promptFeedback: { blockReason: 'SAFETY' } }, 'test'),
  ).toThrow('ai/blocked');
  expect(() => requireAIStop({}, 'test')).toThrow('ai/empty');
  expect(() =>
    requireAIStop({ candidates: [{ finishReason: 'STOP' }] }, 'test'),
  ).not.toThrow();
});
