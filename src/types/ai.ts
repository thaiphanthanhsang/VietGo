import type { TravelPlace } from './place';
import type { TripDay, TripInput } from './trip';

/** Chỉ lưu cặp hội thoại hoàn tất; phản hồi đang stream nằm trong bộ nhớ màn hình. */
export type ChatTurn = {
  id: string;
  user: string;
  model: string;
  createdAt: number;
};
export type ChatConversation = { id: string; title: string; updatedAt: number };
export type ChatPage<T> = { items: T[]; cursor: unknown; hasMore: boolean };
export type AITripRequest = Pick<
  TripInput,
  | 'provinceId'
  | 'startDate'
  | 'dayCount'
  | 'people'
  | 'budgetPerPerson'
  | 'purposes'
>;
export type AITripDraft = {
  input: TripInput;
  days: TripDay[];
  places: TravelPlace[];
  /** Chi phí ngoài điểm dừng, mỗi người, cho cả chuyến. */
  extraCost: number;
  source: string;
  /** Rest policy for this generated preview, rechecked before saving. */
  restMinutes?: number;
};
