import { createAIModel } from '../src/services/ai/aiClient';
import { getGenerativeModel } from '@react-native-firebase/ai';
import { verifiedAppCheck } from '../src/services/ai/appCheckService';

jest.mock('@react-native-firebase/app', () => ({ getApp: () => ({}) }));
jest.mock('@react-native-firebase/auth', () => ({
  getAuth: () => ({ currentUser: {} }),
}));
jest.mock('../src/services/ai/appCheckService', () => ({
  verifiedAppCheck: jest.fn(),
}));
jest.mock('@react-native-firebase/ai', () => ({
  getAI: jest.fn(() => ({})),
  GoogleAIBackend: jest.fn(),
  getGenerativeModel: jest.fn(),
}));

test('App Check precedes plain probe; failed probe preserves cause and explicit retry can succeed', async () => {
  const info = jest.spyOn(console, 'info').mockImplementation(() => {});
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    const original = Object.assign(new Error('quota'), {
      code: 'AI/fetch-error',
      customData: { status: 429 },
    });
    const generateContent = jest
      .fn()
      .mockRejectedValueOnce(original)
      .mockResolvedValue({
        response: { candidates: [{ finishReason: 'STOP' }], text: () => 'OK' },
      });
    jest.mocked(verifiedAppCheck).mockImplementation(async () => {
      expect(generateContent).toHaveBeenCalledTimes(
        jest.mocked(getGenerativeModel).mock.calls.length ? 1 : 0,
      );
      return {} as never;
    });
    jest
      .mocked(getGenerativeModel)
      .mockReturnValue({ generateContent } as never);
    const signal = new AbortController().signal;
    await expect(
      createAIModel(
        'Instruction',
        { responseMimeType: 'application/json' },
        signal,
      ),
    ).rejects.toMatchObject({ stage: 'connection-probe', cause: original });
    await createAIModel(
      'Instruction',
      { responseMimeType: 'application/json' },
      signal,
    );
    expect(generateContent).toHaveBeenCalledWith('Reply with OK.', { signal });
    expect(jest.mocked(getGenerativeModel).mock.calls[0][1]).toEqual({
      model: 'gemini-3.5-flash-lite',
      generationConfig: { maxOutputTokens: 256 },
    });
    jest.mocked(verifiedAppCheck).mockResolvedValue({} as never);
    await createAIModel('Instruction', {}, signal);
    expect(generateContent).toHaveBeenCalledTimes(2);
  } finally {
    info.mockRestore();
    warn.mockRestore();
  }
});
