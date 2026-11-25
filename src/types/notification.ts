/** Một thông báo trong `users/{uid}/notifications`. Hiện có một loại: có người thích lịch trình của bạn. */
export type AppNotification = {
  id: string;
  type: 'like';
  tripId: string;
  tripTitle: string;
  /** Tên người đã thích (đã chép lúc thích, không đổi theo hồ sơ sau này). */
  actorName: string;
  /** Mili giây; `null` nếu máy chủ chưa trả mốc thời gian (vừa ghi xong). */
  createdAt: number | null;
  read: boolean;
};
