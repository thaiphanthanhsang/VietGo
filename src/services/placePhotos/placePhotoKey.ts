/**
 * Mã tài liệu Firestore cho ảnh của một địa điểm (`placePhotos/{key}`). Cùng một địa điểm đi qua nhiều đường
 * (OpenStreetMap, tìm kiếm, Wikidata) phải ra cùng một mã để mọi người dùng chung kết quả:
 * - có mã Wikidata ở cuối (`Q123`, `tp:Q123`) → `wd_Q123`;
 * - còn lại bỏ tiền tố nguồn (`osm:`, `geo:`) → `g_<mã Geoapify>`.
 * Chỉ gồm chữ, số, `_`, `-` (khớp quy tắc Firestore) và tối đa 120 ký tự.
 */
export function placePhotoKey(id: string): string | null {
  const wikidata = /(?:^|[:_])(Q\d+)$/.exec(id);
  if (wikidata) return `wd_${wikidata[1]}`;
  const clean = id
    .replace(/^(osm|geo|tp):/, '')
    .replace(/[^A-Za-z0-9_-]/g, '_');
  return clean ? `g_${clean}`.slice(0, 120) : null;
}
