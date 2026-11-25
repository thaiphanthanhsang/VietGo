import { getApp } from '@react-native-firebase/app';
import {
  getToken,
  initializeAppCheck,
  ReactNativeFirebaseAppCheckProvider,
} from '@react-native-firebase/app-check';
import { withTimeout } from '../../utils/withTimeout';
import { aiStage } from '../../utils/aiDiagnostics';

let instance: ReturnType<typeof initializeAppCheck> | undefined;

/** Khởi tạo trước yêu cầu AI. Debug token do SDK tạo, tuyệt đối không ghi token vào source. */
export async function verifiedAppCheck() {
  return aiStage('app-check', async () => {
    if (!instance) {
      const provider = new ReactNativeFirebaseAppCheckProvider();
      provider.configure({
        android: { provider: __DEV__ ? 'debug' : 'playIntegrity' },
        apple: {
          provider: __DEV__ ? 'debug' : 'appAttestWithDeviceCheckFallback',
        },
      });
      instance = initializeAppCheck(getApp(), {
        provider,
        isTokenAutoRefreshEnabled: true,
      });
    }
    const result = await withTimeout(
      getToken(instance),
      15000,
      'App Check timeout',
    );
    if (!result.token) throw new Error('Missing token');
    return instance;
  });
}
