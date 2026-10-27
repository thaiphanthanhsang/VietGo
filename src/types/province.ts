export type Region = 'Bắc' | 'Trung' | 'Nam';

export type Province = {
  id: string;
  name: string;
  region: Region;
  /** Thành phố/điểm đến đại diện hiển thị thay tên tỉnh (ví dụ Lâm Đồng → Đà Lạt). */
  city?: string;
  tagline: string;
  lat: number;
  lng: number;
};
