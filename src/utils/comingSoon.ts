import { feedback } from '../feedback/feedback';
/** Báo rõ tính năng chưa làm, thay vì để nút bấm không phản hồi. */
export const showComingSoon = (feature: string) =>
  feedback.info(feature, 'Tính năng này sẽ có ở bước phát triển tiếp theo.');
