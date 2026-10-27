export type PlacePhoto = {
  uri: string;
  /** Trang ảnh trên Wikimedia Commons (tác giả, giấy phép đầy đủ). */
  page?: string;
  credit?: string;
  license?: string;
  /** `true` = ảnh minh hoạ theo loại địa điểm, không phải ảnh của chính địa điểm đó. */
  illustrative: boolean;
};

/** Ba nhóm địa điểm hiển thị trong app. */
export type PlaceGroup = 'food' | 'fun' | 'checkin';

export type NearbyPlace = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  group: PlaceGroup;
  /** Nhãn tiếng Việt của loại địa điểm, ví dụ "Quán cà phê". */
  kind: string;
  /** Khoảng cách tính từ vị trí truy vấn, đơn vị mét. */
  distance: number;
  address?: string;
  openingHours?: string;
  website?: string;
  /** Mã phân loại Geoapify, dùng để chọn ảnh minh hoạ. */
  categories: string[];
  photo: PlacePhoto;
  /** Mã Wikidata lấy từ OpenStreetMap (nếu có), dùng để tìm ảnh thật. */
  wikidataId?: string;
};

/**
 * Dữ liệu hiển thị ở màn chi tiết địa điểm. Mọi nguồn (gợi ý gần bạn, tìm kiếm, điểm du lịch của tỉnh)
 * đều quy về dạng này; chỉ chứa dữ liệu thuần để truyền qua tham số điều hướng.
 */
export type PlaceDetailData = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  /** Nhãn tiếng Việt của loại địa điểm, ví dụ "Bãi biển". */
  kind: string;
  photo: PlacePhoto;
  /** Khoảng cách từ người dùng (mét), nếu biết. */
  distance?: number;
  address?: string;
  openingHours?: string;
  website?: string;
  /** Mô tả ngắn (Wikidata). */
  description?: string;
  /** Link bài viết Wikipedia tiếng Việt, nếu có. */
  wikipediaUrl?: string;
  wikidataId?: string;
  /** Nguồn dữ liệu để ghi trên màn hình, ví dụ "Wikidata". */
  sourceLabel: string;
};

/** Điểm du lịch của một tỉnh (Wikidata hoặc OpenStreetMap). */
export type TravelPlace = PlaceDetailData & {
  /** Số trang Wikipedia liên kết tới, dùng làm thước đo độ phổ biến để sắp xếp. */
  popularity: number;
};
