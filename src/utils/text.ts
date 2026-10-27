/** Chữ thường, bỏ dấu tiếng Việt: "Phở Bò" → "pho bo", "Đà Lạt" → "da lat". */
export const removeAccents = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

/**
 * So khớp tên theo từ khoá. Gõ không dấu thì bỏ dấu khi so ("pho" khớp "Phở");
 * gõ có dấu thì phải đúng dấu ("phở" không khớp "Hải Phòng" hay "Phong Châu").
 */
export function createNameMatcher(query: string) {
  const keyword = query.trim().normalize('NFC').toLowerCase();
  const hasAccents = removeAccents(keyword) !== keyword;
  return hasAccents
    ? (name: string) => name.normalize('NFC').toLowerCase().includes(keyword)
    : (name: string) => removeAccents(name).includes(keyword);
}
