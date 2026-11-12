import {
  type User,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from '@react-native-firebase/auth';
import { signOutOfGoogle } from './googleAuthService';
import { createUserProfile } from './userService';

/** Lắng nghe đăng nhập/đăng xuất. Trả về hàm để huỷ lắng nghe. */
export const subscribeToAuthState = (listener: (user: User | null) => void) =>
  onAuthStateChanged(getAuth(), listener);

export async function signInWithEmail(email: string, password: string) {
  await signInWithEmailAndPassword(getAuth(), email.trim(), password);
}

export async function registerWithEmail(
  name: string,
  email: string,
  password: string,
) {
  const { user } = await createUserWithEmailAndPassword(
    getAuth(),
    email.trim(),
    password,
  );
  await updateProfile(user, { displayName: name.trim() });

  // Tài khoản đã tạo xong ở trên. Nếu lưu hồ sơ lỗi (ví dụ chưa cấu hình
  // quy tắc Firestore) thì vẫn cho đăng nhập, hồ sơ sẽ được tạo lại sau.
  try {
    await createUserProfile(user.uid, {
      displayName: name.trim(),
      email: email.trim(),
    });
  } catch {
    // bỏ qua có chủ đích
  }
}

export async function requestPasswordReset(email: string) {
  await sendPasswordResetEmail(getAuth(), email.trim());
}

export async function signOutCurrentUser() {
  await signOutOfGoogle();
  await signOut(getAuth());
}
