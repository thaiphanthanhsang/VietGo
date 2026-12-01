/** Không chứa API key. Firebase AI Logic proxy quản lý Gemini key trên máy chủ. */
export const AI_MODEL = 'gemini-3.5-flash-lite';
export const AI_TIMEOUT_MS = 90000;
export const AI_INPUT_LIMIT = 2000;
export const AI_REPLY_LIMIT = 16000;
export const AI_HISTORY_CHARS = 12000;
export const AI_HISTORY_TURNS = 6;
export const AI_MAX_DAYS = 7;
/** At least one real experience; the count depends on time, travel and budget. */
export const AI_MIN_EXPERIENCES = 1;
/** At most 10 stops including meals/cafes. Below the shared 20-stop limit. */
export const AI_MAX_STOPS = 10;
export const AI_MAX_BUDGET = 100000000;
export const AI_COST_NOTE =
  'Chi phí do AI đề xuất là ước tính, cần kiểm tra lại trước khi đi.';
