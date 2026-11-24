import { AI_HISTORY_CHARS, AI_HISTORY_TURNS } from '../constants/ai';
import type { ChatTurn } from '../types/ai';

/** Giữ nguyên cặp user/model, lấy các lượt gần nhất trong giới hạn ký tự. */
export function boundedChatHistory(turns: ChatTurn[]) {
  const selected: ChatTurn[] = [];
  let size = 0;
  for (const turn of turns.slice(-AI_HISTORY_TURNS).reverse()) {
    const length = turn.user.length + turn.model.length;
    if (size + length > AI_HISTORY_CHARS) break;
    size += length;
    selected.unshift(turn);
  }
  return selected.flatMap(turn => [
    {
      role: 'user' as const,
      parts: [{ type: 'text' as const, text: turn.user }],
    },
    {
      role: 'model' as const,
      parts: [{ type: 'text' as const, text: turn.model }],
    },
  ]);
}
