// Ảnh MINH HOẠ theo loại địa điểm, dùng khi nguồn dữ liệu không có ảnh thật của chính địa điểm đó.
// Tất cả lấy từ Wikimedia Commons với giấy phép tự do; luôn hiển thị nhãn "Ảnh minh họa" + tác giả + giấy phép.
// Một số loại tạm dùng ảnh gần nghĩa (chợ/điểm tham quan → phố đèn lồng; trung tâm thương mại/bar → phố đêm).
import type { PlacePhoto } from '../types/place';

type Ill = { file: string; credit: string; license: string };
const fileKey = (file: string) =>
  encodeURIComponent(file.replace(/^File:/, '').replace(/ /g, '_'));
export const commonsThumb = (file: string, width = 480) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${fileKey(
    file,
  )}?width=${width}`;
export const commonsPage = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${fileKey(file)}`;

const SETS: Record<string, Ill[]> = {
  pho: [
    {
      file: 'File:Pho Vietnamese noodle soup in Ho Chi Minh City, Vietnam.jpg',
      credit: 'Vyacheslav Argenberg',
      license: 'CC BY 4.0',
    },
    {
      file: 'File:Beef noodle soup (Phở bò) - Pho Hanoi Authentic 2024-12-01.jpg',
      credit: 'Andy Li',
      license: 'CC0',
    },
  ],
  food: [
    {
      file: 'File:Cơm tấm bì chả.jpg',
      credit: 'Vietcuongdao',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Noodle Bowl for Lunch (Unsplash).jpg',
      credit: 'Tran Mau Tri Tam',
      license: 'CC0',
    },
    {
      file: 'File:Pho Vietnamese noodle soup in Ho Chi Minh City, Vietnam.jpg',
      credit: 'Vyacheslav Argenberg',
      license: 'CC BY 4.0',
    },
  ],
  cafe: [
    { file: 'File:Ca Phe Sua Da.jpg', credit: 'Clarin', license: 'CC BY 2.5' },
    {
      file: 'File:Vietnamese Coffee in Da Lat.jpg',
      credit: 'Frank Fox',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Vietnamese coffee brewing with metal filter.jpg',
      credit: 'HungryHuy',
      license: 'CC BY 2.0',
    },
  ],
  banhmi: [
    {
      file: 'File:Banh mi PaMi 1.jpg',
      credit: 'Hồ Trọng Ba',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Special Baguette (Bánh mì) - Banh Mi Ancient Saigon 2024-12-20.jpg',
      credit: 'Andy Li',
      license: 'CC0',
    },
  ],
  night: [
    {
      file: 'File:Bui Vien Street, Ho Chi Minh City, at night, 2023 (05).jpg',
      credit: 'Bahnfrend',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Bui Vien Street, Ho Chi Minh City, at night, 2023 (07).jpg',
      credit: 'Bahnfrend',
      license: 'CC BY-SA 4.0',
    },
  ],
  karaoke: [
    {
      file: 'File:Karaoke in Nha Trang.jpg',
      credit: 'Christophe95',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Yakata Karaoke Lounge 20160405.jpg',
      credit: '玄史生',
      license: 'CC0',
    },
  ],
  park: [
    {
      file: 'File:Parque Tao Dan, Ciudad Ho Chi Minh, Vietnam, 2013-08-15, DD 02.JPG',
      credit: 'Diego Delso',
      license: 'CC BY-SA 3.0',
    },
    {
      file: 'File:Parque Tao Dan, Ciudad Ho Chi Minh, Vietnam, 2013-08-15, DD 05.JPG',
      credit: 'Diego Delso',
      license: 'CC BY-SA 3.0',
    },
  ],
  cinema: [
    {
      file: 'File:Columbia City Cinema main hall.jpg',
      credit: 'Joe Mabel',
      license: 'CC BY-SA 3.0',
    },
  ],
  beach: [
    {
      file: 'File:Nha Trang Beach 10.jpg',
      credit: 'Christophe95',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Nha Trang Beach 7.jpg',
      credit: 'Christophe95',
      license: 'CC BY-SA 4.0',
    },
  ],
  nature: [
    {
      file: 'File:Coast of Nha Trang, Vietnam. June 2025.jpg',
      credit: 'Rayrayokocha',
      license: 'CC BY 4.0',
    },
  ],
  sights: [
    {
      file: 'File:Lanterns in Hoi An 3.jpg',
      credit: 'Christophe95',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Lanterns in Hoi An 5.jpg',
      credit: 'Christophe95',
      license: 'CC BY-SA 4.0',
    },
    {
      file: 'File:Lanterns in Hoi An 2.jpg',
      credit: 'Christophe95',
      license: 'CC BY-SA 4.0',
    },
  ],
  hotel: [
    {
      file: 'File:Bed in hotel room 2.jpg',
      credit: 'Kurt Kaiser',
      license: 'CC0',
    },
  ],
};

// Mã phân loại (Geoapify/OSM) → bộ ảnh. Thứ tự quan trọng: mã cụ thể đứng trước mã chung.
const BY_CATEGORY: [string, string][] = [
  ['catering.cafe', 'cafe'],
  ['catering.fast_food', 'banhmi'],
  ['catering.bar', 'night'],
  ['catering.pub', 'night'],
  ['adult.nightclub', 'karaoke'],
  ['catering', 'food'],
  ['entertainment.cinema', 'cinema'],
  ['commercial.shopping_mall', 'night'],
  ['leisure.park', 'park'],
  ['entertainment', 'park'],
  ['leisure', 'park'],
  ['beach', 'beach'],
  ['natural', 'nature'],
  ['tourism.attraction.viewpoint', 'nature'],
  ['commercial.marketplace', 'sights'],
  ['tourism', 'sights'],
  ['accommodation', 'hotel'],
];

/** Số băm nhỏ để mỗi địa điểm luôn ra cùng một ảnh trong bộ (không phải quán nào cũng giống nhau). */
function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Ảnh minh hoạ cho một địa điểm theo mã phân loại; tên có chữ "phở" thì dùng ảnh phở.
 * `fallback` là bộ ảnh khi không nhận ra loại (mặc định: điểm tham quan).
 */
export function illustrationFor(
  cats: string[],
  seed: string,
  name = '',
  fallback = 'sights',
): PlacePhoto {
  const lower = name.normalize('NFC').toLowerCase();
  const key =
    lower.includes('phở') || lower.startsWith('pho ')
      ? 'pho'
      : BY_CATEGORY.find(([c]) =>
          cats.some(x => x === c || x.startsWith(c + '.')),
        )?.[1] ?? fallback;
  const set = SETS[key] ?? SETS.sights;
  const it = set[hash(seed) % set.length];
  return {
    uri: commonsThumb(it.file),
    page: commonsPage(it.file),
    credit: it.credit,
    license: it.license,
    illustrative: true,
  };
}

/** Ảnh thật từ tên file Commons (thẻ wikimedia_commons hoặc P18 của Wikidata). */
export const realPhoto = (file: string): PlacePhoto => ({
  uri: commonsThumb(file),
  page: commonsPage(file),
  illustrative: false,
});

/** Dòng ghi nguồn ảnh hiển thị dưới ảnh. */
export const photoCredit = (p: PlacePhoto) =>
  (p.illustrative ? 'Ảnh minh họa · ' : 'Ảnh: ') +
  (p.credit ?? 'Wikimedia Commons') +
  (p.license ? ' · ' + p.license : '');
