import {
  collection,
  doc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  writeBatch,
} from '@react-native-firebase/firestore';
import type { QueryConstraint } from '@react-native-firebase/firestore';
import type { ChatConversation, ChatPage, ChatTurn } from '../../types/ai';
import { AI_INPUT_LIMIT, AI_MODEL, AI_REPLY_LIMIT } from '../../constants/ai';
import { withTimeout } from '../../utils/withTimeout';
import { getAuth } from '@react-native-firebase/auth';
import { aiDebug } from '../../utils/aiDiagnostics';

const chats = (uid: string) =>
  collection(getFirestore(), 'users', uid, 'aiChats');
const turns = (uid: string, chatId: string) =>
  collection(doc(chats(uid), chatId), 'turns');
export const newChatId = (uid: string) => doc(chats(uid)).id;
export const newTurnId = (uid: string, chatId: string) =>
  doc(turns(uid, chatId)).id;
const millis = (value: { toMillis?: () => number } | null) =>
  value?.toMillis?.() ?? 0;

export async function loadChats(
  uid: string,
  after?: unknown,
): Promise<ChatPage<ChatConversation>> {
  const constraints: QueryConstraint[] = [orderBy('updatedAt', 'desc')];
  if (after) constraints.push(startAfter(after as never));
  constraints.push(limit(20));
  const snapshot = await withTimeout(
    getDocs(query(chats(uid), ...constraints)),
    15000,
    'timeout',
  );
  return {
    items: snapshot.docs.map(item => ({
      id: item.id,
      title: String(item.data().title),
      updatedAt: millis(item.data().updatedAt),
    })),
    cursor: snapshot.docs.at(-1) ?? null,
    hasMore: snapshot.size === 20,
  };
}

export async function loadChatTurns(
  uid: string,
  chatId: string,
  after?: unknown,
): Promise<ChatPage<ChatTurn>> {
  const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];
  if (after) constraints.push(startAfter(after as never));
  constraints.push(limit(20));
  const snapshot = await withTimeout(
    getDocs(query(turns(uid, chatId), ...constraints)),
    15000,
    'timeout',
  );
  return {
    items: snapshot.docs
      .map(item => {
        const data = item.data();
        return {
          id: item.id,
          user: String(data.user),
          model: String(data.model),
          createdAt: millis(data.createdAt),
        };
      })
      .reverse(),
    cursor: snapshot.docs.at(-1) ?? null,
    hasMore: snapshot.size === 20,
  };
}

/** ID ổn định qua các lần thử lưu: mất ACK không tạo thêm lượt chat. */
export async function saveChatTurn(
  uid: string,
  chatId: string,
  title: string,
  turn: ChatTurn,
) {
  const firestore = getFirestore();
  const ownerMatches = getAuth(firestore.app).currentUser?.uid === uid;
  const chatTitle = title.trim().slice(0, 80);
  aiDebug('firestore.chat-save.preflight', {
    ownerMatches,
    titleLength: chatTitle.length,
    userLength: turn.user.length,
    answerLength: turn.model.length,
    path: 'users/{uid}/aiChats/{chatId}/turns/{turnId}',
    defaultApp: firestore.app.name === '[DEFAULT]',
  });
  if (!ownerMatches) throw new Error('auth/chat-owner-mismatch');
  if (!chatTitle) throw new Error('ai/invalid field=title condition=nonempty');
  if (
    !turn.user.trim() ||
    turn.user.length > AI_INPUT_LIMIT ||
    !turn.model.trim() ||
    turn.model.length > AI_REPLY_LIMIT
  )
    throw new Error('ai/invalid');
  const batch = writeBatch(firestore);
  batch.set(doc(chats(uid), chatId), {
    title: chatTitle,
    updatedAt: serverTimestamp(),
    model: AI_MODEL,
  });
  batch.set(doc(turns(uid, chatId), turn.id), {
    user: turn.user,
    model: turn.model,
    createdAt: serverTimestamp(),
  });
  // Firestore có thể chờ mạng. Giữ ID khi timeout để retry không nhân đôi dữ liệu.
  await withTimeout(batch.commit(), 15000, 'timeout');
}
