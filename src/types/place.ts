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
