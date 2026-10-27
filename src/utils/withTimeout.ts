/**
 * Chờ `promise` tối đa `ms` mili giây, quá hạn thì báo lỗi với `message`.
 * Dùng cho mọi lần gọi mạng để màn hình không bị kẹt ở trạng thái "đang tải" mãi.
 */
export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message: string,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      value => {
        clearTimeout(timer);
        resolve(value);
      },
      error => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}
