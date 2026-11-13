/** Đổi lỗi của Firestore thành thông báo tiếng Việt cho người dùng. */
export function getFirestoreErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';

  switch (code) {
    case 'firestore/permission-denied':
      return 'Không có quyền truy cập dữ liệu. Hãy đăng nhập lại hoặc kiểm tra quy tắc Firestore.';
    case 'firestore/unavailable':
      return 'Không kết nối được máy chủ. Kiểm tra kết nối mạng.';
    case 'firestore/failed-precondition':
      return 'Truy vấn này cần tạo chỉ mục trên Firestore (xem liên kết trong nhật ký lỗi).';
    case 'firestore/not-found':
      return 'Không tìm thấy dữ liệu.';
    default:
      return `Có lỗi dữ liệu${code ? ` (${code})` : ''}, vui lòng thử lại.`;
  }
}
