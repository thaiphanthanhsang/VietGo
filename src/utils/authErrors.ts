import { statusCodes } from '@react-native-google-signin/google-signin';

/** Đổi mã lỗi của Firebase Auth thành thông báo tiếng Việt cho người dùng. */
export function getAuthErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  const message = (error as { message?: string })?.message ?? '';
  if (/DEVELOPER_ERROR/.test(message) || code === '10') {
    return 'Cấu hình Google Sign-In chưa đúng (kiểm tra SHA-1 và Web client ID trên Firebase).';
  }

  switch (code) {
    case 'auth/invalid-email':
      return 'Email không hợp lệ.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email hoặc mật khẩu không đúng.';
    case 'auth/email-already-in-use':
      return 'Email này đã được đăng ký.';
    case 'auth/weak-password':
      return 'Mật khẩu quá yếu (tối thiểu 6 ký tự).';
    case 'auth/too-many-requests':
      return 'Thử quá nhiều lần, vui lòng đợi một lúc rồi thử lại.';
    case 'auth/network-request-failed':
      return 'Không có kết nối mạng.';
    case 'auth/account-exists-with-different-credential':
      return 'Email này đã đăng ký bằng cách khác. Hãy đăng nhập bằng email và mật khẩu.';
    case 'app/google-not-configured':
      return 'Đăng nhập Google chưa được cấu hình (thiếu GOOGLE_WEB_CLIENT_ID).';
    case 'app/google-no-token':
      return 'Google không trả về thông tin đăng nhập, vui lòng thử lại.';
    case statusCodes.IN_PROGRESS:
      return 'Đang đăng nhập, vui lòng đợi.';
    case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
      return 'Máy chưa có Google Play Services hoặc đã cũ, không đăng nhập Google được.';
    case 'auth/operation-not-allowed':
      return 'Đăng nhập bằng email chưa được bật trong Firebase.';
    default:
      return 'Có lỗi xảy ra, vui lòng thử lại.';
  }
}
