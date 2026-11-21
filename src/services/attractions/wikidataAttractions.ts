// Điểm du lịch thật quanh một toạ độ từ Wikidata (CC0), ảnh từ Wikimedia Commons.
// Không có điểm đánh giá: nguồn này không cung cấp và app không tự đặt ra số liệu.
import { illustrationFor } from '../../data/illustrations';
import type { TravelPlace } from '../../types/place';
import {
  basicCommonsPhoto,
  fetchCommonsPhotoInfo,
} from '../wikimedia/commonsPhotos';
import { fetchWikimediaJson } from '../wikimedia/wikimediaClient';

// Loại điểm: điểm du lịch, bãi biển, thác, hang động, vườn quốc gia, núi, hồ, công viên giải trí,
// vịnh, đảo, chùa, khu vui chơi chủ đề, khu nghỉ trên núi. Ngoài ra lấy điểm có danh hiệu Di sản thế giới
// (P1435 = Q9259). Không lấy bảo tàng để tránh nội dung lịch sử (theo phạm vi sản phẩm).
const ATTRACTION_TYPES = [
  'Q570116',
  'Q40080',
  'Q34038',
  'Q35509',
  'Q46169',
  'Q8502',
  'Q23397',
  'Q194195',
  'Q39594',
  'Q23442',
  'Q842402',
  'Q2416723',
  'Q1146180',
];
const MAX_RESULTS = 20;
/** Truy vấn SPARQL hay chậm: quá hạn thì bỏ, dùng nguồn OpenStreetMap thay vì bắt người dùng chờ. */
const SPARQL_TIMEOUT_MS = 12000;
const MIN_POPULARITY_WITHOUT_PHOTO = 3;
const NATURE_PATTERN = /núi|hồ|thác|vịnh|đảo|vườn quốc gia|bãi/i;

const fileFromCommonsUrl = (url: string) =>
  `File:${decodeURIComponent(url.split('/Special:FilePath/')[1] ?? '').replace(
    /_/g,
    ' ',
  )}`;

const buildQuery = (lat: number, lng: number, radiusKm: number) => `
SELECT ?item ?itemLabel ?coord ?image ?typeLabel ?desc ?article ?links WHERE {
  SERVICE wikibase:around { ?item wdt:P625 ?coord . bd:serviceParam wikibase:center "Point(${lng} ${lat})"^^geo:wktLiteral . bd:serviceParam wikibase:radius "${radiusKm}" . }
  { VALUES ?type { ${ATTRACTION_TYPES.map(t => `wd:${t}`).join(
    ' ',
  )} } ?item wdt:P31 ?type }
  UNION { ?item wdt:P1435 wd:Q9259 . ?item wdt:P31 ?type0 . BIND(?type0 AS ?type) }
  ?item wikibase:sitelinks ?links .
  OPTIONAL { ?item wdt:P18 ?image }
  OPTIONAL { ?item schema:description ?desc FILTER(LANG(?desc) = "vi") }
  OPTIONAL { ?article schema:about ?item ; schema:isPartOf <https://vi.wikipedia.org/> }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "vi,en". }
} ORDER BY DESC(?links) LIMIT 120`;

// Điểm tìm được, chưa gắn ảnh: ảnh được tra sau theo `photoFile`.
type Candidate = Omit<TravelPlace, 'photo'> & { photoFile?: string };

/** Điểm du lịch trong bán kính `radiusKm` quanh (lat, lng), phổ biến nhất trước. */
export async function fetchWikidataAttractions(
  lat: number,
  lng: number,
  radiusKm: number,
): Promise<TravelPlace[]> {
  const data = await fetchWikimediaJson(
    `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(
      buildQuery(lat, lng, radiusKm),
    )}`,
    { Accept: 'application/sparql-results+json' },
    SPARQL_TIMEOUT_MS,
  );

  const byId = new Map<string, Candidate>();
  for (const row of data.results?.bindings ?? []) {
    const id = String(row.item.value).split('/').pop()!;
    const coordinates = /Point\(([-\d.]+) ([-\d.]+)\)/.exec(
      row.coord?.value ?? '',
    );
    const name = row.itemLabel?.value;
    // Tên là mã "Q123" nghĩa là chưa có nhãn tiếng Việt/Anh: bỏ.
    if (!coordinates || !name || /^Q\d+$/.test(name) || byId.has(id)) continue;

    byId.set(id, {
      id,
      name,
      lat: Number(coordinates[2]),
      lng: Number(coordinates[1]),
      kind: row.typeLabel?.value ?? 'Điểm du lịch',
      description: row.desc?.value,
      wikipediaUrl: row.article?.value,
      wikidataId: id,
      popularity: Number(row.links?.value ?? 0),
      sourceLabel: 'Wikidata',
      photoFile: row.image ? fileFromCommonsUrl(row.image.value) : undefined,
    });
  }

  // Chỉ giữ điểm có ảnh hoặc đủ phổ biến, để danh sách không lẫn các địa danh ít người biết.
  const top = Array.from(byId.values())
    .filter(p => p.photoFile || p.popularity >= MIN_POPULARITY_WITHOUT_PHOTO)
    .slice(0, MAX_RESULTS);

  const photoInfo = await fetchCommonsPhotoInfo(
    top.map(p => p.photoFile).filter((f): f is string => !!f),
  );
  return top.map(({ photoFile, ...place }) => ({
    ...place,
    photo: photoFile
      ? photoInfo.get(photoFile) ?? basicCommonsPhoto(photoFile)
      : illustrationFor(
          [],
          place.id,
          place.name,
          NATURE_PATTERN.test(place.kind) ? 'nature' : 'sights',
        ),
  }));
}
