import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from '@react-native-firebase/firestore';

type NewUserProfile = { displayName: string; email: string };

const userDoc = (uid: string) => doc(getFirestore(), 'users', uid);

/** Tạo hồ sơ người dùng ở Firestore: `users/{uid}`. */
export async function createUserProfile(uid: string, profile: NewUserProfile) {
  await setDoc(userDoc(uid), { ...profile, createdAt: serverTimestamp() });
}

/** Tạo hồ sơ nếu chưa có (dùng khi đăng nhập Google: lần đầu tạo, các lần sau giữ nguyên). */
export async function ensureUserProfile(uid: string, profile: NewUserProfile) {
  const snapshot = await getDoc(userDoc(uid));
  if (!snapshot.exists()) await createUserProfile(uid, profile);
}
