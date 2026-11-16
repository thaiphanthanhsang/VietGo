import type { PlacePhoto } from './place';

/** Ai xem được chuyến đi: chỉ chủ (private) hay mọi người đã đăng nhập (public). */
export type TripVisibility = 'private' | 'public';

/** Một điểm dừng trong lịch trình của một ngày. */
export type TripStop = {
  id: string;
  name: string;
  /** Giờ đến, dạng "08:30". */
  time: string;
  /** Thời lượng dự kiến, đơn vị phút. */
  durationMin: number;
  /** Chi phí mỗi người (VND); 0 nếu miễn phí hoặc chưa nhập. */
  cost: number;
  note: string;
  lat: number;
  lng: number;
  /** Nhãn loại địa điểm, ví dụ "Quán cà phê". */
  kind: string;
  photo: PlacePhoto;
};

/** Lịch trình của một ngày: chủ đề và các điểm dừng theo thứ tự thời gian. */
export type TripDay = {
  /** Ngày thứ mấy của chuyến đi, bắt đầu từ 1. */
  dayNumber: number;
  /** Chủ đề của ngày, ví dụ "Khám phá trung tâm". */
  theme: string;
  stops: TripStop[];
};

/** Thông tin chung của chuyến đi (không gồm các ngày). */
export type Trip = {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  provinceId: string;
  /** Ngày đi, dạng ISO "2026-12-12". */
  startDate: string;
  dayCount: number;
  people: number;
  /** Ngân sách mỗi người, đơn vị VND. */
  budgetPerPerson: number;
  /** Mã mục đích: "checkin", "food", "nature", "chill", "other". */
  purposes: string[];
  description: string;
  /** Kinh nghiệm chia sẻ, mỗi mẹo một dòng. */
  tips: string[];
  visibility: TripVisibility;
  /** Người dùng tự đánh dấu đã đi xong. */
  completed: boolean;
  /** Tổng số điểm dừng của mọi ngày, để thẻ chuyến đi hiện "N điểm đến" mà không phải đọc từng ngày. */
  stopCount: number;
  /** Ảnh của vài điểm dừng đầu tiên (tối đa 4), để thẻ cộng đồng hiện ảnh mà không phải đọc từng ngày. */
  previewPhotos: PlacePhoto[];
  /** Mã chuyến đi gốc nếu đây là bản sao từ "Dùng lịch trình này"; `null` nếu tự tạo. */
  sourceTripId: string | null;
  likeCount: number;
  saveCount: number;
  /** Thời điểm đăng công khai (mili giây); `null` nếu chưa đăng. */
  postedAt: number | null;
  createdAt: number;
  updatedAt: number;
};

/** Dữ liệu người dùng nhập khi tạo hoặc sửa chuyến đi (phần còn lại do hệ thống điền). */
export type TripInput = Pick<
  Trip,
  | 'title'
  | 'provinceId'
  | 'startDate'
  | 'dayCount'
  | 'people'
  | 'budgetPerPerson'
  | 'purposes'
  | 'description'
  | 'tips'
>;
