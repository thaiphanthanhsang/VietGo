import { saveChatTurn } from '../src/services/ai/chatService';
import { getAuth } from '@react-native-firebase/auth';
import { writeBatch } from '@react-native-firebase/firestore';

jest.mock('@react-native-firebase/auth', () => ({ getAuth: jest.fn() }));
jest.mock('@react-native-firebase/firestore', () => ({
  getFirestore: () => ({ app: { name: '[DEFAULT]' } }),
  collection: (parent: { path?: string }, ...parts: string[]) => ({
    path: [parent.path, ...parts].filter(Boolean).join('/'),
  }),
  doc: (parent: { path: string }, id: string) => ({
    path: `${parent.path}/${id}`,
  }),
  serverTimestamp: () => ({ sentinel: 'serverTimestamp' }),
  writeBatch: jest.fn(),
}));

const turn = { id: 'turn', user: 'Question', model: 'Answer', createdAt: 1 };
beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'info').mockImplementation(() => {});
  jest
    .mocked(getAuth)
    .mockReturnValue({ currentUser: { uid: 'owner' } } as never);
});
afterEach(() => jest.restoreAllMocks());

test('writes the two exact rule paths and fields atomically with server timestamps', async () => {
  const set = jest.fn();
  const commit = jest.fn().mockResolvedValue(undefined);
  jest.mocked(writeBatch).mockReturnValue({ set, commit } as never);
  await saveChatTurn('owner', 'chat', 'Title', turn);
  expect(set.mock.calls).toEqual([
    [
      { path: 'users/owner/aiChats/chat' },
      {
        title: 'Title',
        model: 'gemini-3.5-flash-lite',
        updatedAt: { sentinel: 'serverTimestamp' },
      },
    ],
    [
      { path: 'users/owner/aiChats/chat/turns/turn' },
      {
        user: 'Question',
        model: 'Answer',
        createdAt: { sentinel: 'serverTimestamp' },
      },
    ],
  ]);
  expect(commit).toHaveBeenCalledTimes(1);
});

test('rejects a stale owner before attempting a write', async () => {
  await expect(
    saveChatTurn('previous-user', 'chat', 'Title', turn),
  ).rejects.toThrow('auth/chat-owner-mismatch');
  expect(writeBatch).not.toHaveBeenCalled();
});

test('preserves permission-denied from commit for diagnosis and retry', async () => {
  const error = Object.assign(new Error('denied'), {
    code: 'firestore/permission-denied',
  });
  jest
    .mocked(writeBatch)
    .mockReturnValue({
      set: jest.fn(),
      commit: jest.fn().mockRejectedValue(error),
    } as never);
  await expect(saveChatTurn('owner', 'chat', 'Title', turn)).rejects.toBe(
    error,
  );
});
