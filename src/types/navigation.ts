import type { NavigatorScreenParams } from '@react-navigation/native';
import type { PlaceDetailData } from './place';
import type { SearchFilter } from './search';

/** Màn hình của luồng chưa đăng nhập. */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

/** 5 tab chính của app sau khi đăng nhập. */
export type MainTabParamList = {
  Discover: undefined;
  /** `provinceId`: mở sẵn một tỉnh; `pin`: ghim một địa điểm (từ màn chi tiết địa điểm). */
  Map: { provinceId?: string; pin?: PlaceDetailData } | undefined;
  Trips: NavigatorScreenParams<TripsStackParamList> | undefined;
  Community: NavigatorScreenParams<CommunityStackParamList> | undefined;
  Profile: undefined;
};

/** Các màn hình bên trong tab "Chuyến đi" (thanh tab dưới cùng vẫn hiện). */
export type TripsStackParamList = {
  AITripPlanner: undefined;
  TripList: undefined;
  /**
   * Tạo chuyến đi mới, hoặc sửa chuyến đã có khi có `tripId`. `provinceId`: điền sẵn điểm đến;
   * `flow`: đang giữa luồng tạo 3 bước (hiện thanh bước, sửa xong đi tiếp bước 2).
   */
  TripEditor:
    | { provinceId?: string; tripId?: string; flow?: boolean }
    | undefined;
  /** Lịch trình theo ngày. `flow`: đang là bước 2 của luồng tạo chuyến đi. */
  Itinerary: { tripId: string; flow?: boolean };
  /** Thêm địa điểm vào một ngày của chuyến đi. */
  AddPlace: { tripId: string; dayNumber: number };
  /** Chia sẻ chuyến đi (riêng tư/công khai). `flow`: đang là bước 3 của luồng tạo chuyến đi. */
  TripPublish: { tripId: string; flow?: boolean };
};

/** Các màn hình bên trong tab "Cộng đồng" (thanh tab dưới cùng vẫn hiện). */
export type CommunityStackParamList = {
  /** `provinceId`: mở sẵn lịch trình của một tỉnh (ví dụ từ trang chi tiết tỉnh hoặc bản đồ). */
  CommunityList: { provinceId?: string } | undefined;
  PlanDetail: { tripId: string };
};

/** Luồng sau khi đăng nhập: các tab chính và những màn hình mở chồng lên trên. */
export type AppStackParamList = {
  AIAssistant: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  /** `initialFilter`: mở sẵn bộ lọc (ví dụ bấm "Cà phê" ở trang Khám phá). */
  Search: { initialFilter?: SearchFilter } | undefined;
  /**
   * Bản đồ địa điểm quanh vị trí thật của người dùng, có tìm kiếm và lọc.
   * `selectedPlaceId`: mã địa điểm gần bạn được chọn sẵn (bấm từ thẻ ở trang Khám phá).
   */
  NearbyMap:
    | { initialFilter?: SearchFilter; selectedPlaceId?: string }
    | undefined;
  ProvinceDetail: { provinceId: string };
  PlaceDetail: { place: PlaceDetailData };
  /** Đổi tên hiển thị. */
  EditProfile: undefined;
  /** Hoạt động trên các lịch trình bạn đã đăng (lượt thích...). */
  Notifications: undefined;
  Settings: undefined;
  /** Câu hỏi thường gặp và giới thiệu ứng dụng, nguồn dữ liệu. */
  Help: undefined;
  /** Số liệu tổng hợp của cộng đồng, cập nhật thời gian thực. */
  CommunityStats: undefined;
};
