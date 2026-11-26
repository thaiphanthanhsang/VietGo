import { getApp } from '@react-native-firebase/app';
import { getAuth } from '@react-native-firebase/auth';
import type { GenerationConfig } from '@react-native-firebase/ai';
import { AI_MODEL, AI_TIMEOUT_MS } from '../../constants/ai';
import { verifiedAppCheck } from './appCheckService';
import { aiStage, requireAIStop } from '../../utils/aiDiagnostics';

let probeSucceeded = false;
/** Một lần thử kết nối dùng chung: nhiều lần gọi AI cùng lúc không được mỗi lần thử một lượt. */
let probePromise: Promise<void> | null = null;

export async function createAIModel(
  systemInstruction: string,
  generationConfig: GenerationConfig,
  signal?: AbortSignal,
) {
  await aiStage('auth', async () => {
    if (!getAuth().currentUser) throw new Error('unauthenticated');
  });
  const appCheck = await verifiedAppCheck();
  // SDK cài fetch streaming polyfill: chỉ tải khi người dùng gọi AI.
  const { getAI, getGenerativeModel, GoogleAIBackend } = await import(
    '@react-native-firebase/ai'
  );
  if (signal?.aborted) throw new Error('timeout');
  const ai = getAI(getApp(), { backend: new GoogleAIBackend(), appCheck });
  // One successful plain request per JS session, debug only. A failure stops
  // the operation; retry is explicit, never a background quota-consuming loop.
  if (__DEV__ && !probeSucceeded) {
    probePromise ??= aiStage('connection-probe', async () => {
      const probe = getGenerativeModel(
        ai,
        {
          model: AI_MODEL,
          generationConfig: { maxOutputTokens: 256 },
        },
        { timeout: 20000 },
      );
      const result = await probe.generateContent('Reply with OK.', { signal });
      requireAIStop(result.response, 'connection-probe.response');
      if (!result.response.text().trim()) throw new Error('ai/empty');
      probeSucceeded = true;
    }).catch(error => {
      probePromise = null; // lỗi thì cho phép thử lại ở lần gọi sau
      throw error;
    });
    await probePromise;
  }
  return getGenerativeModel(
    ai,
    { model: AI_MODEL, systemInstruction, generationConfig },
    { timeout: AI_TIMEOUT_MS },
  );
}
