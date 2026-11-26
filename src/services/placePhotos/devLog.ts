/** Log tìm ảnh địa điểm, chỉ in khi phát triển (không in khi chạy bản phát hành). Không bao giờ in khoá API. */
export function devLog(...args: unknown[]) {
  if (__DEV__) console.log('[placePhotos]', ...args);
}
