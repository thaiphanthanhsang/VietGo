// Giao thức nhắn tin giữa app (React Native) và trang bản đồ MapLibre chạy trong WebView (xem map/mapHtml.ts).

/** Một điểm trên bản đồ: tỉnh hoặc địa điểm. */
export type MapPoint = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  /** URL ảnh nhỏ cho pin trên bản đồ. */
  image?: string;
  /** Pin không có ảnh: icon emoji và màu nền theo loại địa điểm. */
  emoji?: string;
  color?: string;
};

/** Nhãn của app trên bản đồ: tên biển (chữ hoa giãn cách) hoặc tên quần đảo. */
export type MapLabel = {
  name: string;
  lat: number;
  lng: number;
  kind: 'sea' | 'island';
};

/** Dữ liệu khởi tạo, gửi một lần khi trang bản đồ báo `ready`. */
export type MapInit = {
  provinces: (MapPoint & { major: boolean })[];
  /** Vòng đa giác [lat, lng] của các nước lân cận, dùng để phủ mờ. */
  mask: [number, number][][];
  labels: MapLabel[];
};

/** Khung nhìn [tây, nam, đông, bắc] theo kinh độ/vĩ độ. */
export type MapBounds = [number, number, number, number];

/** Lệnh từ app gửi sang bản đồ. `bottom` = chiều cao vùng bị che ở đáy (bảng thông tin), để bản đồ chừa chỗ. */
export type MapCommand =
  | { type: 'fly'; lat: number; lng: number; zoom: number; bottom?: number }
  | { type: 'fit'; bounds: MapBounds; bottom?: number }
  | { type: 'places'; items: MapPoint[]; selected?: string | null }
  /** Chấm "bạn ở đây". */
  | { type: 'me'; lat: number; lng: number };

/** Sự kiện từ bản đồ gửi về app. */
export type MapEvent =
  | { type: 'ready' }
  | { type: 'province'; id: string }
  | { type: 'place'; id: string }
  | { type: 'error'; message: string };

export type TravelMapHandle = { send: (command: MapCommand) => void };
