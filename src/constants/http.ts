/**
 * Wikimedia (Commons, Wikidata) chặn các yêu cầu có User-Agent chung chung như "okhttp",
 * nên mọi yêu cầu tới Wikimedia phải gửi User-Agent mô tả app và cách liên hệ.
 */
export const WIKIMEDIA_USER_AGENT =
  'VietGo/0.1 (React Native app; student project)';

export const isWikimediaUrl = (url: string) => url.includes('wikimedia.org');
