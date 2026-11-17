// Hồ sơ công khai của người dùng: `profiles/{uid}` (mọi người đã đăng nhập đọc được, chỉ chủ ghi được).
// Hiện chỉ chứa ảnh đại diện, lưu dạng data URI nhỏ (ảnh đã thu về ~256 px) ngay trong Firestore
// để không phải dùng Firebase Storage. Ảnh được nhớ tạm trong phiên để mỗi người chỉ tải một lần.
import {
  doc,
  getDoc,
  getFirestore,
  setDoc,
} from '@react-native-firebase/firestore';

const profileDoc = (uid: string) => doc(getFirestore(), 'profiles', uid);

/** Ảnh đã biết của từng người: data URI, hoặc `null` nếu người đó chưa đặt ảnh. */
const cache = new Map<string, string | null>();
const loading = new Set<string>();
const listeners = new Set<() => void>();

const notify = () => listeners.forEach(listener => listener());

/** Đăng ký nhận báo mỗi khi bộ nhớ tạm ảnh đại diện đổi. Trả về hàm huỷ đăng ký. */
export function subscribeToProfilePhotos(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Ảnh đại diện đã nhớ tạm của một người; `undefined` nếu chưa tải. */
export const getCachedProfilePhoto = (uid: string) => cache.get(uid);

/** Tải ảnh đại diện của một người nếu chưa có trong bộ nhớ tạm (lỗi thì coi như chưa có ảnh). */
export function loadProfilePhoto(uid: string) {
  if (cache.has(uid) || loading.has(uid)) return;
  loading.add(uid);
  getDoc(profileDoc(uid))
    .then(snapshot => {
      const photo = snapshot.exists() ? snapshot.data()?.photo : null;
      cache.set(uid, typeof photo === 'string' ? photo : null);
    })
    .catch(() => cache.set(uid, null))
    .finally(() => {
      loading.delete(uid);
      notify();
    });
}

/** Lưu (hoặc xoá, khi `photo` là `null`) ảnh đại diện của chính mình; các màn đang hiện ảnh tự đổi theo. */
export async function saveProfilePhoto(uid: string, photo: string | null) {
  await setDoc(profileDoc(uid), { photo }, { merge: true });
  cache.set(uid, photo);
  notify();
}
