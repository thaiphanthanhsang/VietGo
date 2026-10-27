import { Alert } from 'react-native';

/** Báo rõ tính năng chưa làm, thay vì để nút bấm không phản hồi. */
export const showComingSoon = (feature: string) =>
  Alert.alert(feature, 'Tính năng này sẽ có ở bước phát triển tiếp theo.');
