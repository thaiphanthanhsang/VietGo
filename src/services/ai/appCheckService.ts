import { getApp } from '@react-native-firebase/app';
import Config from 'react-native-config';
import {
  getToken,
  initializeAppCheck,
  ReactNativeFirebaseAppCheckProvider,
} from '@react-native-firebase/app-check';
import { withTimeout } from '../../utils/withTimeout';
import { aiStage } from '../../utils/aiDiagnostics';

let instance: ReturnType<typeof initializeAppCheck> | undefined;

/**
 * Debug token cố định (chỉ dùng khi chạy bản dev). Đăng ký MỘT lần trong Firebase Console → App Check →
 * Manage debug tokens, rồi máy nào có cùng giá trị trong `.env` cũng lấy được token App Check, không phải
 * đăng ký lại từng máy hay mỗi lần cài lại app. Để trống thì SDK tự sinh token riêng cho từng lần cài.
 */
const DEBUG_TOKEN = __DEV__ ? Config.APP_CHECK_DEBUG_TOKEN : undefined;

/** Khởi tạo trước yêu cầu AI. Debug token do SDK tạo, tuyệt đối không ghi token vào source. */
export async function verifiedAppCheck() {
  return aiStage('app-check', async () => {
    if (!instance) {
      const provider = new ReactNativeFirebaseAppCheckProvider();
      provider.configure({
        android: {
          provider: __DEV__ ? 'debug' : 'playIntegrity',
          debugToken: DEBUG_TOKEN || undefined,
        },
        apple: {
          provider: __DEV__ ? 'debug' : 'appAttestWithDeviceCheckFallback',
          debugToken: DEBUG_TOKEN || undefined,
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
