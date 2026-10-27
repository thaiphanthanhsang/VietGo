// Ảnh đại diện thật của 34 tỉnh/thành: ảnh chính (P18) trên Wikidata của từng tỉnh, lưu sẵn để không phải gọi API khi mở app.
// Thay ảnh tượng đài/quảng trường danh nhân (Điện Biên, Thanh Hóa, Nghệ An) bằng ảnh phong cảnh trên Commons, theo phạm vi sản phẩm.
// Ảnh thuộc Wikimedia Commons; tác giả và giấy phép xem ở trang ảnh (commonsPage).
import { realPhoto } from './illustrations';
import type { PlacePhoto } from '../types/place';

const FILES: Record<string, string> = {
  'Tuyên Quang': 'File:Dongluatuyenquang.jpg',
  'Cao Bằng': 'File:CaoBang.jpg',
  'Lai Châu': 'File:Laichautown.jpg',
  'Lào Cai': 'File:Fansipan-vietnam.jpg',
  'Hà Nội': 'File:Hanoi Skyline - NKS.jpg',
  'Thái Nguyên': 'File:Go Thai Nguyen 2.jpg',
  'Điện Biên': 'File:Mường Thanh Valley.jpg',
  'Lạng Sơn': 'File:Lạng Sơn1.jpg',
  'Sơn La': 'File:Sơn La Province.JPG',
  'Phú Thọ': 'File:Xuan Son 3.jpg',
  'Bắc Ninh': 'File:Trung tâm văn hóa Kinh Bắc.jpg',
  'Quảng Ninh': 'File:Cầu Bãi Cháy.jpg',
  'Hải Phòng': 'File:07-HAIPHONG PORT.jpg',
  'Hưng Yên': 'File:Văn miếu Xích Đằng 02.JPG',
  'Ninh Bình': 'File:Tam Coc by Tuan Mai "007" (8888350545).jpg',
  'Thanh Hóa': 'File:Pu Luong Thanh Hoa.jpg',
  'Nghệ An': 'File:Bãi biển Cửa Lò..jpg',
  'Hà Tĩnh': 'File:Hà Tĩnh Province scenery.jpg',
  'Quảng Trị': 'File:Morning on train SE1 (12172914303).jpg',
  Huế: 'File:Vietnam, Hue, Imperial City of Hue, Enclosure.jpg',
  'Đà Nẵng': 'File:Dragon bridge from above.png',
  'Quảng Ngãi': 'File:Quảng Ngãi.JPG',
  'Gia Lai':
    'File:Chiều cao nguyên - Late afternoon in the Central High Plateaux - panoramio.jpg',
  'Đắk Lắk': 'File:LakLake.jpg',
  'Khánh Hòa': 'File:Ninh Hòa salt production - alt.JPG',
  'Lâm Đồng': 'File:475 Vietnam Aussicht auf Dalat.jpg',
  'Đồng Nai': 'File:Nhà thờ chính Văn miếu Trấn Biên.jpg',
  'TP. Hồ Chí Minh':
    'File:Independence Palace or Reunification Palace (12110625233).jpg',
  'Tây Ninh': 'File:CaoDaiMain.jpg',
  'Đồng Tháp': 'File:Cầu Cao Lãnh.jpg',
  'Vĩnh Long': 'File:Trung tâm Hành chính tỉnh Vĩnh Long.jpg',
  'An Giang':
    'File:Châu lăng, TL 955B, tt Tri tôn an giang vietnam - panoramio.jpg',
  'Cần Thơ': 'File:Can Tho City - Stadt aus Sicht vom Boot.jpg',
  'Cà Mau': 'File:Cà Mau city center.jpg',
};

/** Ảnh đại diện thật của tỉnh theo tên (khớp danh sách 34 tỉnh trong data/provinces.ts). */
export function provincePhoto(name: string): PlacePhoto | undefined {
  const f = FILES[name];
  return f ? realPhoto(f) : undefined;
}
