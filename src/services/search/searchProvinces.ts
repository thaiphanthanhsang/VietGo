import { provinces } from '../../data/provinces';
import type { Province } from '../../types/province';
import { createNameMatcher } from '../../utils/text';

const MAX_PROVINCE_RESULTS = 5;

/** Tỉnh thành có tên (hoặc tên thành phố đại diện, như "Đà Lạt") khớp từ khoá. Tìm ngay trên máy. */
export function searchProvinces(query: string): Province[] {
  if (!query.trim()) return [];
  const matches = createNameMatcher(query);
  return provinces
    .filter(p => matches(p.name) || (!!p.city && matches(p.city)))
    .slice(0, MAX_PROVINCE_RESULTS);
}
