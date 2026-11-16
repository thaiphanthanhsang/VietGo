// Đọc/ghi chuyến đi trên Firestore.
//   trips/{tripId}            thông tin chung của chuyến đi
//   trips/{tripId}/days/{day} lịch trình từng ngày (chủ đề + các điểm dừng)
// Người gọi không cần biết cấu trúc này: chỉ dùng các hàm bên dưới.
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from '@react-native-firebase/firestore';
import type {
  Trip,
  TripDay,
  TripInput,
  TripStop,
  TripVisibility,
} from '../types/trip';

/** Số ảnh xem trước lưu trên thẻ chuyến đi. */
const MAX_PREVIEW_PHOTOS = 4;

const db = () => getFirestore();
const tripsCollection = () => collection(db(), 'trips');
const tripDoc = (tripId: string) => doc(db(), 'trips', tripId);
const daysCollection = (tripId: string) =>
  collection(db(), 'trips', tripId, 'days');
const dayDoc = (tripId: string, dayNumber: number) =>
  doc(db(), 'trips', tripId, 'days', `day-${dayNumber}`);

// ---- Chuyển đổi dữ liệu -------------------------------------------------

/**
 * Firestore từ chối giá trị `undefined` (ví dụ `photo.credit` chưa có).
 * Đi qua JSON để bỏ hết các trường `undefined` trước khi ghi.
 */
const withoutUndefined = <T>(value: T): T => JSON.parse(JSON.stringify(value));

/** Mốc thời gian của Firestore → mili giây. Ghi chưa xong (đang chờ máy chủ) thì là `null`. */
const toMillis = (value: unknown): number | null =>
  value && typeof (value as { toMillis?: unknown }).toMillis === 'function'
    ? (value as { toMillis: () => number }).toMillis()
    : null;

type RawDoc = { id: string; data: () => Record<string, any> | undefined };

function toTrip(snapshot: RawDoc): Trip {
  const data = snapshot.data() ?? {};
  const now = Date.now();
  return {
    id: snapshot.id,
    ownerId: data.ownerId,
    ownerName: data.ownerName ?? '',
    title: data.title ?? '',
    provinceId: data.provinceId,
    startDate: data.startDate,
    dayCount: data.dayCount ?? 1,
    people: data.people ?? 1,
    budgetPerPerson: data.budgetPerPerson ?? 0,
    purposes: data.purposes ?? [],
    description: data.description ?? '',
    tips: data.tips ?? [],
    visibility: data.visibility ?? 'private',
    completed: data.completed ?? false,
    stopCount: data.stopCount ?? 0,
    previewPhotos: data.previewPhotos ?? [],
    sourceTripId: data.sourceTripId ?? null,
    likeCount: data.likeCount ?? 0,
    saveCount: data.saveCount ?? 0,
    postedAt: toMillis(data.postedAt),
    // Vừa ghi xong, máy chủ chưa trả mốc thời gian thì tạm dùng giờ máy.
    createdAt: toMillis(data.createdAt) ?? now,
    updatedAt: toMillis(data.updatedAt) ?? now,
  };
}

function toDay(snapshot: RawDoc): TripDay {
  const data = snapshot.data() ?? {};
  return {
    dayNumber: data.dayNumber ?? 1,
    theme: data.theme ?? '',
    stops: (data.stops ?? []) as TripStop[],
  };
}

/** Tạo `dayCount` ngày trống: "Ngày 1", "Ngày 2"... chưa có điểm dừng. */
const createEmptyDays = (dayCount: number): TripDay[] =>
  Array.from({ length: dayCount }, (_, index) => ({
    dayNumber: index + 1,
    theme: '',
    stops: [],
  }));

// ---- Đọc ----------------------------------------------------------------

/**
 * Lắng nghe thời gian thực các chuyến đi của một người, mới nhất trước.
 * Trả về hàm huỷ lắng nghe (gọi khi rời màn hình).
 * Sắp xếp ngay trên máy: dữ liệu của một người ít, và tránh phải tạo chỉ mục Firestore.
 */
export function subscribeToMyTrips(
  ownerId: string,
  onTrips: (trips: Trip[]) => void,
  onError: (error: Error) => void,
) {
  const myTrips = query(tripsCollection(), where('ownerId', '==', ownerId));
  return onSnapshot(
    myTrips,
    snapshot => {
      const trips = snapshot.docs.map(toTrip);
      trips.sort((a, b) => b.createdAt - a.createdAt);
      onTrips(trips);
    },
    onError,
  );
}

/**
 * Lắng nghe thời gian thực các chuyến đi công khai của một tỉnh, mới đăng trước.
 * Chỉ dùng điều kiện bằng nhau nên không cần tạo chỉ mục; sắp xếp ngay trên máy.
 */
export function subscribeToPublicTrips(
  provinceId: string,
  onTrips: (trips: Trip[]) => void,
  onError: (error: Error) => void,
) {
  const publicTrips = query(
    tripsCollection(),
    where('provinceId', '==', provinceId),
    where('visibility', '==', 'public'),
  );
  return onSnapshot(
    publicTrips,
    snapshot => {
      const trips = snapshot.docs.map(toTrip);
      trips.sort(
        (a, b) => (b.postedAt ?? b.createdAt) - (a.postedAt ?? a.createdAt),
      );
      onTrips(trips);
    },
    onError,
  );
}

/**
 * Lắng nghe thời gian thực mọi chuyến đi công khai (trang Cộng đồng).
 * Sắp xếp ngay trên máy. Dữ liệu cỡ đồ án nên chưa phân trang; sẽ giới hạn khi làm tải dần.
 */
export function subscribeToAllPublicTrips(
  onTrips: (trips: Trip[]) => void,
  onError: (error: Error) => void,
) {
  const publicTrips = query(
    tripsCollection(),
    where('visibility', '==', 'public'),
  );
  return onSnapshot(
    publicTrips,
    snapshot => {
      const trips = snapshot.docs.map(toTrip);
      trips.sort(
        (a, b) => (b.postedAt ?? b.createdAt) - (a.postedAt ?? a.createdAt),
      );
      onTrips(trips);
    },
    onError,
  );
}

/** Lắng nghe thời gian thực mã các chuyến đi mà người này đã thích. */
export function subscribeToMyLikes(
  uid: string,
  onIds: (ids: Set<string>) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    collection(db(), 'users', uid, 'likes'),
    snapshot => onIds(new Set(snapshot.docs.map(d => d.id))),
    onError,
  );
}

/**
 * Thích hoặc bỏ thích một chuyến đi công khai. Ghi nhớ trong `users/{uid}/likes`
 * và tăng/giảm `likeCount` của chuyến đi trong cùng một lần ghi.
 */
export async function setTripLiked(
  uid: string,
  tripId: string,
  liked: boolean,
) {
  const likeRef = doc(db(), 'users', uid, 'likes', tripId);
  const batch = writeBatch(db());
  if (liked) batch.set(likeRef, { createdAt: serverTimestamp() });
  else batch.delete(likeRef);
  batch.update(tripDoc(tripId), { likeCount: increment(liked ? 1 : -1) });
  await batch.commit();
}

/**
 * "Dùng lịch trình này": sao chép một chuyến đi (và mọi ngày của nó) thành chuyến đi riêng tư mới của người dùng.
 * Bản sao độc lập với bản gốc; `startDate` do người gọi chọn. Trả về mã chuyến đi mới.
 */
export async function copyTrip(
  owner: TripOwner,
  sourceTripId: string,
  startDate: string,
) {
  const source = await getDoc(tripDoc(sourceTripId));
  if (!source.exists()) throw new Error('Lịch trình gốc không còn tồn tại');
  const trip = toTrip(source);
  const days = (await getDocs(daysCollection(sourceTripId))).docs
    .map(toDay)
    .sort((a, b) => a.dayNumber - b.dayNumber);

  const reference = doc(tripsCollection());
  await setDoc(
    reference,
    withoutUndefined({
      title: trip.title,
      provinceId: trip.provinceId,
      startDate,
      dayCount: trip.dayCount,
      people: trip.people,
      budgetPerPerson: trip.budgetPerPerson,
      purposes: trip.purposes,
      description: trip.description,
      tips: trip.tips,
      ownerId: owner.uid,
      ownerName: owner.displayName,
      visibility: 'private' as TripVisibility,
      completed: false,
      stopCount: trip.stopCount,
      previewPhotos: trip.previewPhotos,
      sourceTripId,
      likeCount: 0,
      saveCount: 0,
      postedAt: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

  const batch = writeBatch(db());
  days.forEach(day =>
    batch.set(dayDoc(reference.id, day.dayNumber), withoutUndefined(day)),
  );
  await batch.commit();
  return reference.id;
}

/** Lắng nghe thời gian thực một chuyến đi; `null` nếu chuyến đi không còn tồn tại. */
export function subscribeToTrip(
  tripId: string,
  onTrip: (trip: Trip | null) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    tripDoc(tripId),
    snapshot => onTrip(snapshot.exists() ? toTrip(snapshot) : null),
    onError,
  );
}

/** Lắng nghe thời gian thực các ngày của chuyến đi, theo thứ tự ngày. */
export function subscribeToTripDays(
  tripId: string,
  onDays: (days: TripDay[]) => void,
  onError: (error: Error) => void,
) {
  const orderedDays = query(daysCollection(tripId), orderBy('dayNumber'));
  return onSnapshot(
    orderedDays,
    snapshot => onDays(snapshot.docs.map(toDay)),
    onError,
  );
}

// ---- Ghi ----------------------------------------------------------------

type TripOwner = { uid: string; displayName: string };

/**
 * Tạo chuyến đi mới (riêng tư) cùng các ngày trống. Trả về mã chuyến đi.
 * Phải ghi chuyến đi TRƯỚC rồi mới ghi các ngày: quy tắc bảo mật của `days`
 * cần đọc chuyến đi cha, mà trong cùng một lần ghi thì cha chưa tồn tại.
 */
export async function createTrip(owner: TripOwner, input: TripInput) {
  const reference = doc(tripsCollection());
  await setDoc(reference, {
    ...withoutUndefined(input),
    ownerId: owner.uid,
    ownerName: owner.displayName,
    visibility: 'private' as TripVisibility,
    completed: false,
    stopCount: 0,
    previewPhotos: [],
    sourceTripId: null,
    likeCount: 0,
    saveCount: 0,
    postedAt: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const batch = writeBatch(db());
  createEmptyDays(input.dayCount).forEach(day =>
    batch.set(dayDoc(reference.id, day.dayNumber), day),
  );
  await batch.commit();
  return reference.id;
}

/** Cập nhật thông tin chung của chuyến đi (không đụng tới các ngày). */
export async function updateTrip(tripId: string, changes: Partial<TripInput>) {
  await updateDoc(tripDoc(tripId), {
    ...withoutUndefined(changes),
    updatedAt: serverTimestamp(),
  });
}

/** Lưu lịch trình của một ngày (thay toàn bộ chủ đề và danh sách điểm dừng của ngày đó). */
export async function saveDay(tripId: string, day: TripDay) {
  await setDoc(dayDoc(tripId, day.dayNumber), withoutUndefined(day));
  await refreshStopCount(tripId);
}

/** Đếm lại tổng số điểm dừng của mọi ngày và ghi vào chuyến đi (kèm giờ cập nhật). */
async function refreshStopCount(tripId: string) {
  const snapshot = await getDocs(daysCollection(tripId));
  const days = snapshot.docs
    .map(toDay)
    .sort((a, b) => a.dayNumber - b.dayNumber);
  const stops = days.flatMap(day => day.stops);
  await updateDoc(tripDoc(tripId), {
    stopCount: stops.length,
    previewPhotos: withoutUndefined(
      stops.slice(0, MAX_PREVIEW_PHOTOS).map(stop => stop.photo),
    ),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Đổi số ngày của chuyến đi: thêm ngày trống nếu tăng, xoá các ngày cuối nếu giảm.
 * Cập nhật cả `dayCount` trong thông tin chung.
 */
export async function resizeTripDays(
  tripId: string,
  previousCount: number,
  nextCount: number,
) {
  const batch = writeBatch(db());
  for (let dayNumber = previousCount + 1; dayNumber <= nextCount; dayNumber++) {
    batch.set(dayDoc(tripId, dayNumber), {
      dayNumber,
      theme: '',
      stops: [],
    });
  }
  for (let dayNumber = nextCount + 1; dayNumber <= previousCount; dayNumber++) {
    batch.delete(dayDoc(tripId, dayNumber));
  }
  await batch.commit();
  await updateTrip(tripId, { dayCount: nextCount });
  await refreshStopCount(tripId);
}

/** Đổi chế độ xem. Chuyển sang công khai thì ghi lại thời điểm đăng; về riêng tư thì xoá thời điểm đó. */
export async function setTripVisibility(
  tripId: string,
  visibility: TripVisibility,
) {
  await updateDoc(tripDoc(tripId), {
    visibility,
    postedAt: visibility === 'public' ? serverTimestamp() : null,
    updatedAt: serverTimestamp(),
  });
}

export async function setTripCompleted(tripId: string, completed: boolean) {
  await updateDoc(tripDoc(tripId), {
    completed,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Xoá chuyến đi và các ngày của nó. Xoá các ngày TRƯỚC rồi mới xoá chuyến đi cha:
 * quy tắc bảo mật của `days` cần đọc chuyến đi cha để kiểm tra chủ sở hữu.
 */
export async function deleteTrip(tripId: string) {
  const days = await getDocs(daysCollection(tripId));
  const batch = writeBatch(db());
  days.docs.forEach(day => batch.delete(day.ref));
  await batch.commit();
  await deleteDoc(tripDoc(tripId));
}
