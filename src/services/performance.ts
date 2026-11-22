// Đo thời gian chạy bằng Firebase Performance Monitoring.
// Kết quả hiện trên Firebase Console: Release & Monitor > Performance > Custom traces.
import { getPerformance, trace } from '@react-native-firebase/perf';

/** Thuộc tính gắn vào một lần đo để lọc/so sánh trên Console (ví dụ nguồn: bộ nhớ đệm hay mạng). */
export type TraceAttributes = Record<string, string>;

/**
 * Chạy `task` và ghi lại nó mất bao lâu thành một "trace" tên `name`. Thêm thuộc tính
 * `result` = `ok` hoặc `error`. Việc đo hỏng (ví dụ chưa có Google Play services) không bao giờ
 * làm hỏng `task`: kết quả hoặc lỗi của `task` luôn được trả về nguyên vẹn.
 */
export async function measure<T>(
  name: string,
  task: (setAttribute: (key: string, value: string) => void) => Promise<T>,
  attributes: TraceAttributes = {},
): Promise<T> {
  let activeTrace: ReturnType<typeof trace> | null = null;
  try {
    activeTrace = trace(getPerformance(), name);
    Object.entries(attributes).forEach(([key, value]) =>
      activeTrace?.putAttribute(key, value),
    );
    await activeTrace.start();
  } catch {
    activeTrace = null;
  }

  let result = 'ok';
  try {
    return await task((key, value) => {
      try {
        activeTrace?.putAttribute(key, value);
      } catch {
        // Bỏ qua: đo lỗi không ảnh hưởng người dùng.
      }
    });
  } catch (error) {
    result = 'error';
    throw error;
  } finally {
    try {
      activeTrace?.putAttribute('result', result);
      await activeTrace?.stop();
    } catch {
      // Bỏ qua: đo lỗi không ảnh hưởng người dùng.
    }
  }
}
