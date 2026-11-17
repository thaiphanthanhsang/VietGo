import type { User } from '@react-native-firebase/auth';

/** Giá trị mà `AuthProvider` cung cấp cho toàn app qua `useAuth()`. */
export type AuthContextValue = {
  user: User | null;
  /** `true` cho tới khi Firebase trả về trạng thái đăng nhập lần đầu. */
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  /** Trả về `false` nếu người dùng tự đóng hộp chọn tài khoản Google. */
  signInWithGoogle: () => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<void>;
  /** Đổi tên hiển thị; màn hình đang dùng `user.displayName` tự cập nhật. */
  updateDisplayName: (name: string) => Promise<void>;
  signOut: () => Promise<void>;
};
