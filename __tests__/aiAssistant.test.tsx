import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { useAIAssistant } from '../src/hooks/useAIAssistant';
import { streamAssistant } from '../src/services/ai/assistantService';
import { saveChatTurn } from '../src/services/ai/chatService';

jest.mock('../src/hooks/useAuth', () => ({
  useAuth: () => ({ user: { uid: 'test-user' } }),
}));
jest.mock('../src/services/ai/assistantService', () => ({
  streamAssistant: jest.fn(),
}));
jest.mock('../src/services/ai/chatService', () => ({
  newChatId: () => 'chat-id',
  newTurnId: () => 'turn-id',
  saveChatTurn: jest.fn(),
  loadChats: jest.fn(),
  loadChatTurns: jest.fn(),
}));

let hook: ReturnType<typeof useAIAssistant>;
let tree: ReactTestRenderer;
function Harness() {
  hook = useAIAssistant();
  return null;
}
beforeEach(async () => {
  jest.clearAllMocks();
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  await act(async () => {
    tree = create(<Harness />);
  });
});
afterEach(async () => {
  await act(async () => tree.unmount());
});

test('double send starts only one request and commits the completed pair', async () => {
  let resolve: (value: string) => void = () => {};
  jest.mocked(streamAssistant).mockImplementation(
    () =>
      new Promise(done => {
        resolve = done;
      }),
  );
  jest.mocked(saveChatTurn).mockResolvedValue();
  let task: Promise<void>;
  await act(async () => {
    task = hook.send('Hà Nội');
    await hook.send('Gửi lần hai');
  });
  expect(streamAssistant).toHaveBeenCalledTimes(1);
  await act(async () => {
    resolve('Câu trả lời');
    await task;
  });
  expect(hook.turns).toHaveLength(1);
  expect(hook.turns[0].model).toBe('Câu trả lời');
  expect(hook.pending).toBeNull();
  expect(saveChatTurn).toHaveBeenCalledTimes(1);
});

test('retry after save timeout reuses the answer and document ID', async () => {
  jest.mocked(streamAssistant).mockResolvedValue('Câu trả lời');
  jest
    .mocked(saveChatTurn)
    .mockRejectedValueOnce(new Error('timeout'))
    .mockResolvedValueOnce();
  await act(async () => hook.send('Đà Nẵng'));
  expect(hook.pending?.model).toBe('Câu trả lời');
  await act(async () => {
    await hook.retry();
  });
  expect(streamAssistant).toHaveBeenCalledTimes(1);
  expect(saveChatTurn).toHaveBeenCalledTimes(2);
  expect(jest.mocked(saveChatTurn).mock.calls[0][3].id).toBe(
    jest.mocked(saveChatTurn).mock.calls[1][3].id,
  );
  expect(hook.turns[0].model).toBe('Câu trả lời');
});

test('quota error leaves a retryable question and does not save partial text', async () => {
  jest.mocked(streamAssistant).mockRejectedValue(new Error('429 quota'));
  await act(async () => hook.send('Du lịch Huế'));
  expect(hook.error).toContain('hạn mức');
  expect(hook.pending?.user).toBe('Du lịch Huế');
  expect(saveChatTurn).not.toHaveBeenCalled();
});

test('unmount aborts the request and prevents saving its late answer', async () => {
  let resolve: (value: string) => void = () => {};
  jest.mocked(streamAssistant).mockImplementation(
    () =>
      new Promise(done => {
        resolve = done;
      }),
  );
  let task: Promise<void>;
  await act(async () => {
    task = hook.send('Hà Nội');
  });
  await act(async () => tree.unmount());
  expect(jest.mocked(streamAssistant).mock.calls[0][3].aborted).toBe(true);
  await act(async () => {
    resolve('Muộn');
    await task;
  });
  expect(saveChatTurn).not.toHaveBeenCalled();
});
