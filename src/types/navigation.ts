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
  Trips: undefined;
  Community: undefined;
  Profile: undefined;
};

/** Luồng sau khi đăng nhập: các tab chính và những màn hình mở chồng lên trên. */
export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  /** `initialFilter`: mở sẵn bộ lọc (ví dụ bấm "Cà phê" ở trang Khám phá). */
  Search: { initialFilter?: SearchFilter } | undefined;
  /** Bản đồ địa điểm quanh vị trí thật của người dùng, có tìm kiếm và lọc. */
  NearbyMap: { initialFilter?: SearchFilter } | undefined;
  ProvinceDetail: { provinceId: string };
  PlaceDetail: { place: PlaceDetailData };
};
