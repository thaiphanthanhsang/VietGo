import { sendAssistant } from '../src/services/ai/assistantService';
import { createAIModel } from '../src/services/ai/aiClient';

jest.mock('../src/services/ai/aiClient', () => ({ createAIModel: jest.fn() }));
jest.mock('../src/services/performance', () => ({
  measure: (_: string, task: () => Promise<unknown>) => task(),
}));
beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'info').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

test('uses non-streaming chat with complete prior turns and abort signal', async () => {
  const sendMessage = jest
    .fn()
    .mockResolvedValue({
      response: {
        candidates: [{ finishReason: 'STOP' }],
        text: () => 'Answer',
      },
    });
  const startChat = jest.fn().mockReturnValue({ sendMessage });
  jest.mocked(createAIModel).mockResolvedValue({ startChat } as never);
  const onText = jest.fn();
  const signal = new AbortController().signal;
  await expect(
    sendAssistant(
      [{ id: '1', user: 'Question', model: 'Previous', createdAt: 1 }],
      'Next',
      onText,
      signal,
    ),
  ).resolves.toBe('Answer');
  expect(
    startChat.mock.calls[0][0].history.map(
      (item: { role: string }) => item.role,
    ),
  ).toEqual(['user', 'model']);
  expect(sendMessage).toHaveBeenCalledWith('Next', { signal });
  expect(onText).toHaveBeenCalledTimes(1);
});

test.each(['MAX_TOKENS', 'SAFETY'])(
  'does not publish incomplete text on %s',
  async finishReason => {
    jest
      .mocked(createAIModel)
      .mockResolvedValue({
        startChat: () => ({
          sendMessage: async () => ({
            response: { candidates: [{ finishReason }], text: () => 'Partial' },
          }),
        }),
      } as never);
    const onText = jest.fn();
    await expect(
      sendAssistant([], 'Next', onText, new AbortController().signal),
    ).rejects.toThrow();
    expect(onText).not.toHaveBeenCalled();
  },
);
