import { Alert } from 'react-native';
import { alertFeedback } from './feedbackAlert';

/** Loại thông báo; quyết định biểu tượng và màu. */
export type FeedbackType = 'success' | 'error' | 'warning' | 'info' | 'like';

/** Thông báo nhỏ tự biến mất (không chặn thao tác). */
export type ToastOptions = {
  type?: FeedbackType;
  title: string;
  message?: string;
  /** Thời gian hiện (mili giây); mặc định 3 giây, lỗi 4,5 giây. */
  duration?: number;
};

/** Một nút trong hộp thoại. */
export type DialogAction = {
  label: string;
  /** `primary` nút chính; `destructive` hành động nguy hiểm (màu san hô); `cancel` nút phụ để huỷ. */
  style?: 'primary' | 'destructive' | 'cancel';
  onPress?: () => void;
};

/** Hộp thoại ở giữa màn hình, cần người dùng chọn một nút. */
export type DialogOptions = {
  type?: FeedbackType;
  title: string;
  message?: string;
  /** Mặc định chỉ có một nút "Đã hiểu". */
  actions?: DialogAction[];
};

export type ConfirmOptions = {
  type?: FeedbackType;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** `true` thì nút xác nhận có màu san hô (xoá, đăng xuất...). */
  destructive?: boolean;
};

type ToastListener = (options: ToastOptions) => void;
type DialogListener = (options: DialogOptions) => void;

let toastListener: ToastListener | null = null;
let dialogListener: DialogListener | null = null;

/** `FeedbackHost` đăng ký ở đây khi hiện lên; trả về hàm huỷ đăng ký. */
export function registerFeedbackHost(
  onToast: ToastListener,
  onDialog: DialogListener,
) {
  toastListener = onToast;
  dialogListener = onDialog;
  return () => {
    if (toastListener === onToast) toastListener = null;
    if (dialogListener === onDialog) dialogListener = null;
  };
}

const toast = (options: ToastOptions) => {
  // Mỗi thông báo kèm rung và âm thanh theo loại (tắt được trong Cài đặt).
  alertFeedback(options.type ?? 'info');
  // Chưa có nơi hiển thị (rất hiếm, ví dụ lỗi ngay lúc khởi động): dùng hộp thoại hệ thống để không mất thông báo.
  if (!toastListener) {
    Alert.alert(options.title, options.message);
    return;
  }
  toastListener(options);
};

const dialog = (options: DialogOptions) => {
  // Hộp thoại chỉ rung và kêu khi báo lỗi; hộp xác nhận thường thì im lặng để không làm phiền.
  if (options.type === 'error') alertFeedback('error');
  if (!dialogListener) {
    Alert.alert(options.title, options.message);
    return;
  }
  dialogListener(options);
};

/**
 * Cách duy nhất để báo cho người dùng trong app (thay `Alert.alert`):
 * - `success`, `error`, `warning`, `info`: thông báo nhỏ ở đầu màn hình, tự biến mất.
 * - `confirm`: hỏi xác nhận, trả về `true` nếu người dùng đồng ý.
 * - `dialog`: hộp thoại tuỳ biến nút.
 */
export const feedback = {
  toast,
  success: (title: string, message?: string) =>
    toast({ type: 'success', title, message }),
  error: (title: string, message?: string) =>
    toast({ type: 'error', title, message, duration: 4500 }),
  warning: (title: string, message?: string) =>
    toast({ type: 'warning', title, message, duration: 4000 }),
  info: (title: string, message?: string) =>
    toast({ type: 'info', title, message }),
  /** Có người thích lịch trình của bạn: tim màu san hô, hiện lâu hơn một chút để kịp đọc tên. */
  like: (title: string, message?: string) =>
    toast({ type: 'like', title, message, duration: 4000 }),
  dialog,
  confirm: (options: ConfirmOptions) =>
    new Promise<boolean>(resolve => {
      dialog({
        type: options.type ?? (options.destructive ? 'warning' : 'info'),
        title: options.title,
        message: options.message,
        actions: [
          {
            label: options.cancelLabel ?? 'Huỷ',
            style: 'cancel',
            onPress: () => resolve(false),
          },
          {
            label: options.confirmLabel ?? 'Đồng ý',
            style: options.destructive ? 'destructive' : 'primary',
            onPress: () => resolve(true),
          },
        ],
      });
    }),
};
