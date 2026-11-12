// Đăng nhập bằng tài khoản Google: lấy mã định danh (ID token) từ Google rồi đổi lấy phiên đăng nhập Firebase.
// Cần cấu hình trên Firebase console: bật nhà cung cấp Google, thêm SHA-1 của ứng dụng,
// và đặt GOOGLE_WEB_CLIENT_ID (Web client ID) trong file .env.
import {
  GoogleAuthProvider,
  getAuth,
  signInWithCredential,
} from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import Config from 'react-native-config';
import { ensureUserProfile } from './userService';

const WEB_CLIENT_ID = Config.GOOGLE_WEB_CLIENT_ID;

GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });

/** Lỗi do app tự đặt, kèm `code` để `getAuthErrorMessage` dịch sang tiếng Việt. */
const appError = (code: string, message: string) =>
  Object.assign(new Error(message), { code });

/**
 * Mở hộp chọn tài khoản Google rồi đăng nhập Firebase.
 * Trả về `false` nếu người dùng tự đóng hộp chọn (không phải lỗi), `true` nếu đăng nhập thành công.
 */
export async function signInWithGoogle(): Promise<boolean> {
  if (!WEB_CLIENT_ID) {
    throw appError(
      'app/google-not-configured',
      'Thiếu GOOGLE_WEB_CLIENT_ID trong file .env',
    );
  }

  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const response = await GoogleSignin.signIn();
  if (response.type !== 'success') return false;

  const { idToken, user: googleUser } = response.data;
  if (!idToken) {
    throw appError('app/google-no-token', 'Google không trả về mã đăng nhập');
  }

  const { user } = await signInWithCredential(
    getAuth(),
    GoogleAuthProvider.credential(idToken),
  );

  // Lần đầu đăng nhập thì tạo hồ sơ. Hồ sơ lỗi (ví dụ chưa cấu hình quy tắc Firestore)
  // không được làm hỏng việc đăng nhập đã thành công.
  try {
    await ensureUserProfile(user.uid, {
      displayName: user.displayName ?? googleUser.name ?? '',
      email: user.email ?? googleUser.email,
    });
  } catch {
    // bỏ qua có chủ đích
  }
  return true;
}

/** Đăng xuất khỏi Google để lần sau hiện lại hộp chọn tài khoản. Không có phiên Google thì bỏ qua. */
export async function signOutOfGoogle() {
  try {
    await GoogleSignin.signOut();
  } catch {
    // chưa từng đăng nhập bằng Google
  }
}
