import type { IconName } from '../components/Icon';
import { C } from '../ui/tokens';
import type { FeedbackType } from './feedback';

type FeedbackStyle = {
  icon: IconName;
  /** Màu biểu tượng và nút chính. */
  color: string;
  /** Nền nhạt của vòng tròn chứa biểu tượng. */
  soft: string;
};

/** Biểu tượng và màu cho từng loại thông báo, dùng chung cho thông báo nhỏ và hộp thoại. */
export const FEEDBACK_STYLE: Record<FeedbackType, FeedbackStyle> = {
  success: { icon: 'checkmark-circle', color: C.primary, soft: C.primarySoft },
  error: { icon: 'alert-circle', color: C.coral, soft: '#FFEDEA' },
  warning: { icon: 'warning', color: C.orange, soft: '#FFF3E2' },
  info: { icon: 'information-circle', color: C.navy, soft: C.aqua },
  like: { icon: 'heart', color: C.coral, soft: '#FFEDEA' },
};
