import { getApp } from '@react-native-firebase/app';
import { getAuth } from '@react-native-firebase/auth';
import type { GenerationConfig } from '@react-native-firebase/ai';
import { AI_MODEL, AI_TIMEOUT_MS } from '../../constants/ai';
import { verifiedAppCheck } from './appCheckService';

export async function createAIModel(
  systemInstruction: string,
  generationConfig: GenerationConfig,
) {
  if (!getAuth().currentUser) throw new Error('unauthenticated');
  const appCheck = await verifiedAppCheck();
  // SDK cài fetch streaming polyfill: chỉ tải khi người dùng gọi AI.
  const { getAI, getGenerativeModel, GoogleAIBackend } = await import(
    '@react-native-firebase/ai'
  );
  return getGenerativeModel(
    getAI(getApp(), { backend: new GoogleAIBackend(), appCheck }),
    { model: AI_MODEL, systemInstruction, generationConfig },
    { timeout: AI_TIMEOUT_MS },
  );
}
