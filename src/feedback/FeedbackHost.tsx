import React, { useEffect, useRef, useState } from 'react';
import { DialogData, DialogView } from './DialogView';
import { registerFeedbackHost } from './feedback';
import { ToastData, ToastView } from './ToastView';

/**
 * Nơi hiển thị mọi thông báo của app. Đặt đúng một lần ở gốc ứng dụng, sau phần điều hướng để luôn nằm
 * trên cùng và không mất đi khi chuyển màn hình (ví dụ báo "Đã lưu" rồi quay lại màn trước).
 */
export function FeedbackHost() {
  const [toast, setToast] = useState<ToastData | null>(null);
  const [dialog, setDialog] = useState<DialogData | null>(null);
  const counter = useRef(0);

  useEffect(
    () =>
      registerFeedbackHost(
        options => setToast({ ...options, id: ++counter.current }),
        options => setDialog({ ...options, id: ++counter.current }),
      ),
    [],
  );

  return (
    <>
      <ToastView toast={toast} onDismiss={() => setToast(null)} />
      <DialogView dialog={dialog} onClose={() => setDialog(null)} />
    </>
  );
}
