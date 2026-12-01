import { AIStageError } from './aiDiagnostics';

/** Không hiển thị lỗi thô: SDK có thể kèm URL, nội dung yêu cầu hoặc thông tin dự án. */
export function getAIErrorMessage(error: unknown): string {
  const stage = error instanceof AIStageError ? error.stage : '';
  const original = error instanceof AIStageError ? error.cause : error;
  const value = original as {
    code?: string;
    message?: string;
    name?: string;
    status?: number;
    customData?: { status?: number };
  };
  const text = `${value?.code ?? ''} ${value?.message ?? ''} ${
    value?.status ?? value?.customData?.status ?? ''
  }`.toLowerCase();
  if (text.includes('visit_and_rest_outside_05_to_22'))
    return 'Không thể xếp ngay cả điểm trải nghiệm còn lại cùng 1 giờ nghỉ trong khung 05:00–22:00. Hãy tạo lại lịch trình với giờ bắt đầu phù hợp.';
  if (text.includes('rest_and_travel_gap_min_'))
    return 'Giữa các địa điểm cần đủ 1 giờ nghỉ giải lao và thời gian di chuyển riêng. Hãy điều chỉnh giờ hoặc tạo lại.';
  if (stage.startsWith('firestore') || text.includes('firestore/'))
    return 'Không đọc/lưu được dữ liệu Firestore. Kiểm tra mạng, đăng nhập và Firestore Rules.';
  if (stage === 'planner.json' || value?.name === 'SyntaxError')
    return 'AI trả JSON không đọc được. Hãy thử tạo lại lịch trình.';
  if (text.includes('ai/output-limit'))
    return 'AI đã chạm giới hạn token trước khi hoàn tất. Hãy giảm số ngày hoặc rút gọn yêu cầu rồi thử lại.';
  if (/parse-failed|stream/.test(text))
    return 'Không đọc được phản hồi streaming. Bản hiện tại dùng non-streaming; hãy kiểm tra đã tải đúng bản cập nhật.';
  if (stage === 'app-check')
    return 'Xác minh App Check thất bại. Kiểm tra mạng và Debug Token / Play Integrity của đúng ứng dụng Firebase.';
  if (stage === 'auth' || /auth\/|unauthenticated|401/.test(text))
    return 'Phiên đăng nhập Firebase không hợp lệ. Hãy đăng nhập lại rồi thử AI.';
  if (value?.name === 'AbortError') return 'Đã dừng yêu cầu AI.';
  if (/app.?check|attestation|integrity/.test(text))
    return 'Không xác minh được ứng dụng (App Check). Kiểm tra mạng và cấu hình Debug Token / Play Integrity trong Firebase Console.';
  if (/429|quota|resource.exhausted|rate.limit/.test(text))
    return 'Đã hết hạn mức AI hoặc gửi quá nhanh. Vui lòng chờ rồi thử lại; không cần bật thanh toán.';
  if (/404|model.not.found|not-found/.test(text))
    return 'Model AI chưa khả dụng cho dự án. Kiểm tra model và Gemini Developer API trong Firebase Console.';
  if (/401|403|permission|unauth|api.key|api.not.enabled/.test(text))
    return 'Firebase AI Logic từ chối truy cập. Kiểm tra API đã bật, quyền dự án và App Check; mã 403 chưa đủ xác định nguyên nhân.';
  if (/400|invalid.argument|schema/.test(text))
    return 'Gemini từ chối cấu trúc yêu cầu hoặc schema. Kiểm tra log debug ở bước planner.generate.';
  if (/timeout|timed.out|hết thời gian/.test(text))
    return 'AI phản hồi quá lâu. Kiểm tra mạng rồi thử lại.';
  if (/network|offline/.test(text))
    return 'Yêu cầu mạng thất bại. Kiểm tra kết nối rồi thử lại.';
  if (/503|unavailable|500|502/.test(text))
    return 'Dịch vụ AI tạm thời không sẵn sàng. Vui lòng thử lại sau.';
  if (/fetch/.test(text))
    return 'SDK không hoàn tất yêu cầu AI. Xem mã HTTP và giai đoạn trong log [VietGo AI]; chưa thể kết luận là lỗi mạng.';
  if (/safety|blocked|recitation|prohibited/.test(text))
    return 'AI không thể trả lời nội dung này. Hãy đổi cách hỏi về chuyến du lịch.';
  if (text.includes('ai/not-enough-experiences'))
    return 'Nguồn hiện có chưa có điểm tham quan/trải nghiệm phù hợp. Hãy thử lại hoặc chọn điểm đến khác.';
  if (/travel_gap_min_|outside_07_to_22/.test(text))
    return 'Lịch trình chưa dành đủ thời gian di chuyển hoặc phân bổ trong ngày chưa hợp lý. Hãy thử tạo lại hoặc giảm số ngày/đổi điểm đến.';
  if (/ai\/plan-infeasible|ai\/insufficient-plan/.test(text))
    return 'Chưa tạo được lịch trình có trải nghiệm phù hợp mỗi ngày trong giới hạn thời gian và ngân sách. Hãy giảm số ngày, điều chỉnh ngân sách hoặc đổi điểm đến.';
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
