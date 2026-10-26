/** Đổi mã lỗi của Firebase Auth thành thông báo tiếng Việt cho người dùng. */
export function getAuthErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';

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
    case 'auth/operation-not-allowed':
      return 'Đăng nhập bằng email chưa được bật trong Firebase.';
    default:
      return 'Có lỗi xảy ra, vui lòng thử lại.';
  }
}
