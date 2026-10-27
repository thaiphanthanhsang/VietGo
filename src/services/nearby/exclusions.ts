// Loại bỏ nội dung ngoài phạm vi sản phẩm: tượng đài, đài tưởng niệm, bảo tàng, di tích chiến tranh
// và tin quảng cáo/dịch vụ (dữ liệu OpenStreetMap đôi khi gắn nhầm thành điểm tham quan).

const EXCLUDED_CATEGORIES = [
  'tourism.sights.memorial',
  'tourism.attraction.artwork.statue',
  'tourism.sights.ruines',
  'tourism.sights.battlefield',
  'entertainment.museum',
];

// Từ đứng đầu tên. Dùng (\s|$) thay cho \b vì \b không hiểu chữ có dấu
// (tránh "mộ" bắt nhầm "Mộc"). So khớp trên chuỗi đã chuẩn hoá NFC.
const EXCLUDED_NAME_PREFIXES = new RegExp(
  `^(${[
    'tượng',
    'đài tưởng niệm',
    'bia kỷ niệm',
    'bia tưởng niệm',
    'lăng',
    'mộ',
    'bảo tàng',
    'căn cứ',
    'nghĩa trang',
    'di tích',
  ]
    .map(word => word.normalize('NFC'))
    .join('|')})(\\s|$)`,
  'i',
);

// Từ khoá bị loại ở bất kỳ vị trí nào trong tên.
const EXCLUDED_NAME_WORDS = [
  'cho thuê',
  'bđs',
  'bất động sản',
  'xe du lịch',
  'tank',
  'hangar',
  'xe tăng',
  'trận địa',
  'chiến trường',
  'kháng chiến',
  'hầm ',
  'cannon',
  'tưởng niệm',
].map(word => word.normalize('NFC'));

/** Tên cứ điểm kiểu "Đồi A1", "Hill C1". */
const HILL_CODE_NAME = /^(đồi|hill)\s+[a-z]\d/i;

export function isExcludedCategory(categories: string[]) {
  return categories.some(category =>
    EXCLUDED_CATEGORIES.some(
      excluded => category === excluded || category.startsWith(`${excluded}.`),
    ),
  );
}

export function isExcludedName(name: string) {
  const normalized = name.normalize('NFC').trim();
  const lowerCase = `${normalized.toLowerCase()} `;
  return (
    HILL_CODE_NAME.test(normalized) ||
    EXCLUDED_NAME_PREFIXES.test(normalized) ||
    EXCLUDED_NAME_WORDS.some(word => lowerCase.includes(word))
  );
}
