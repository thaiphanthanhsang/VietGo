import type { PlaceGroup, PlacePhoto } from './place';

/** Một kết quả tìm kiếm: địa điểm (quán, chỗ chơi...) hoặc khu vực (thành phố, phường, đường). */
export type SearchHit = {
  id: string;
  name: string;
  address?: string;
  lat: number;
  lng: number;
  /** Khoảng cách từ người dùng (mét); không có khi chưa biết vị trí. */
  distance?: number;
  /** Có với địa điểm đã phân loại; không có với đường, phường, thành phố. */
  group?: PlaceGroup;
  isCafe: boolean;
  /** Nhãn loại bằng tiếng Việt, ví dụ "Quán cà phê". */
  label: string;
  /** Tỉnh/thành phố/quận/phường: xếp lên đầu khi tìm theo tên nơi chốn. */
  isArea: boolean;
  photo: PlacePhoto;
};

/** Bộ lọc loại kết quả trên màn Tìm kiếm. */
export type SearchFilter = 'all' | 'cafe' | PlaceGroup;
