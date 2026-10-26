import {
  doc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from '@react-native-firebase/firestore';

type NewUserProfile = { displayName: string; email: string };

/** Tạo hồ sơ người dùng ở Firestore: `users/{uid}`. */
export async function createUserProfile(uid: string, profile: NewUserProfile) {
  await setDoc(doc(getFirestore(), 'users', uid), {
    ...profile,
    createdAt: serverTimestamp(),
  });
}
