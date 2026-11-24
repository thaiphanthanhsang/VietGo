/** Không hiển thị lỗi thô: SDK có thể kèm URL, nội dung yêu cầu hoặc thông tin dự án. */
export function getAIErrorMessage(error: unknown): string {
  const value = error as { code?: string; message?: string; name?: string };
  const text = `${value?.code ?? ''} ${value?.message ?? ''}`.toLowerCase();
  if (value?.name === 'AbortError') return 'Đã dừng yêu cầu AI.';
  if (/app.?check|attestation|integrity/.test(text))
    return 'Không xác minh được ứng dụng (App Check). Kiểm tra mạng và cấu hình Debug Token / Play Integrity trong Firebase Console.';
  if (/429|quota|resource.exhausted|rate.limit/.test(text))
    return 'Đã hết hạn mức AI hoặc gửi quá nhanh. Vui lòng chờ rồi thử lại; không cần bật thanh toán.';
  if (/404|model.not.found|not-found/.test(text))
    return 'Model AI chưa khả dụng cho dự án. Kiểm tra model và Gemini Developer API trong Firebase Console.';
  if (/401|403|permission|unauth|api.key|api.not.enabled/.test(text))
    return 'AI bị từ chối truy cập. Kiểm tra đăng nhập, Firebase AI Logic, App Check và Firestore Rules.';
  if (/timeout|timed.out|hết thời gian/.test(text))
    return 'AI phản hồi quá lâu. Kiểm tra mạng rồi thử lại.';
  if (/network|fetch|offline|unavailable|503/.test(text))
    return 'Không kết nối được dịch vụ. Kiểm tra mạng hoặc thử lại sau.';
  if (/safety|blocked|recitation|prohibited/.test(text))
    return 'AI không thể trả lời nội dung này. Hãy đổi cách hỏi về chuyến du lịch.';
  if (text.includes('ai/invalid'))
    return 'Dữ liệu AI chưa hợp lệ hoặc vượt ngân sách. Hãy thử tạo lại hoặc điều chỉnh yêu cầu.';
  if (text.includes('ai/empty'))
    return 'AI chưa trả về câu trả lời đầy đủ. Hãy thử lại.';
  if (text.includes('ai/no-places'))
    return 'Chưa tải được địa điểm thật cho điểm đến này. Kiểm tra mạng hoặc chọn tỉnh khác.';
  if (text.includes('ai/input'))
    return 'Kiểm tra thông tin: 1–7 ngày, 1–30 người, ngày hợp lệ và ngân sách từ 1 đến 100 triệu đồng/người.';
  return 'Không hoàn tất được yêu cầu. Vui lòng thử lại.';
}
