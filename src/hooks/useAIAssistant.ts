import { useEffect, useRef, useState } from 'react';
import { AI_TIMEOUT_MS } from '../constants/ai';
import { sendAssistant } from '../services/ai/assistantService';
import {
  loadChats,
  loadChatTurns,
  newChatId,
  newTurnId,
  saveChatTurn,
} from '../services/ai/chatService';
import type { ChatConversation, ChatTurn } from '../types/ai';
import { getAIErrorMessage } from '../utils/aiErrors';
import { withTimeout } from '../utils/withTimeout';
import { aiStage, logAIError } from '../utils/aiDiagnostics';
import { useAuth } from './useAuth';

export function useAIAssistant() {
  const { user } = useAuth();
  const uid = user?.uid;
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [chats, setChats] = useState<ChatConversation[]>([]);
  const [pending, setPending] = useState<ChatTurn | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [moreChats, setMoreChats] = useState(false);
  const [moreTurns, setMoreTurns] = useState(false);
  const chatId = useRef('');
  const title = useRef('');
  const chatCursor = useRef<unknown>(null);
  const turnCursor = useRef<unknown>(null);
  const lock = useRef(false);
  const alive = useRef(true);
  const controller = useRef<AbortController | null>(null);
  const completed = useRef<ChatTurn | null>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      controller.current?.abort();
    };
  }, [uid]);

  const fresh = () => {
    if (lock.current || !uid) return;
    chatId.current = newChatId(uid);
    title.current = '';
    completed.current = null;
    turnCursor.current = null;
    setMoreTurns(false);
    setTurns([]);
    setPending(null);
    setError('');
  };

  const history = async (more = false) => {
    if (lock.current || !uid) return;
    lock.current = true;
    setBusy(true);
    setHistoryError('');
    try {
      const page = await aiStage('firestore.chat-list', () =>
        loadChats(uid, more ? chatCursor.current : undefined),
      );
      if (!alive.current) return;
      setChats(previous =>
        more
          ? [
              ...previous,
              ...page.items.filter(
                item => !previous.some(old => old.id === item.id),
              ),
            ]
          : page.items,
      );
      chatCursor.current = page.cursor;
      setMoreChats(page.hasMore);
    } catch (e) {
      if (alive.current) setHistoryError(getAIErrorMessage(e));
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  };

  const open = async (chat: ChatConversation, more = false) => {
    if (lock.current || !uid) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const page = await aiStage('firestore.chat-history', () =>
        loadChatTurns(uid, chat.id, more ? turnCursor.current : undefined),
      );
      if (!alive.current) return;
      chatId.current = chat.id;
      title.current = chat.title;
      setTurns(previous =>
        more
          ? [
              ...page.items.filter(
                item => !previous.some(old => old.id === item.id),
              ),
              ...previous,
            ]
          : page.items,
      );
      turnCursor.current = page.cursor;
      setMoreTurns(page.hasMore);
      setPending(null);
      completed.current = null;
      return true;
    } catch (e) {
      if (alive.current) {
        if (more) setError(getAIErrorMessage(e));
        else setHistoryError(getAIErrorMessage(e));
      }
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  };

  const send = async (question: string, retry = false) => {
    if (lock.current || !uid || (!retry && pending)) return;
    if (!chatId.current) chatId.current = newChatId(uid);
    const turn =
      retry && pending
        ? { ...pending, model: '' }
        : {
            id: newTurnId(uid, chatId.current),
            user: question.trim(),
            model: '',
            createdAt: Date.now(),
          };
    if (!turn.user) return;
    lock.current = true;
    setBusy(true);
    setError('');
    setPending(completed.current ?? turn);
    const abort = new AbortController();
    controller.current = abort;
    const timer = setTimeout(() => abort.abort(), AI_TIMEOUT_MS);
    let saving = false;
    const started = Date.now();
    try {
      const answer =
        completed.current?.model ??
        (await withTimeout(
          sendAssistant(
            turns,
            turn.user,
            text => {
              if (alive.current && !abort.signal.aborted)
                setPending({ ...turn, model: text });
            },
            abort.signal,
          ),
          AI_TIMEOUT_MS,
          'timeout',
        ));
      if (abort.signal.aborted || !alive.current) throw new Error('timeout');
      completed.current = { ...turn, model: answer };
      setPending(completed.current);
      if (!title.current) title.current = turn.user.slice(0, 80);
      saving = true;
      const completedTurn = completed.current;
      await aiStage('firestore.chat-save', () =>
        saveChatTurn(uid, chatId.current, title.current, completedTurn),
      );
      if (!alive.current) return;
      const savedTurn = completed.current;
      setTurns(previous => [
        ...previous.filter(item => item.id !== turn.id),
        savedTurn,
      ]);
      completed.current = null;
      setPending(null);
    } catch (e) {
      logAIError(
        saving ? 'firestore.chat-save' : 'assistant',
        e,
        Date.now() - started,
      );
      if (alive.current)
        setError(
          saving
            ? 'Đã nhận câu trả lời nhưng chưa xác nhận lưu lịch sử. Thử lại sẽ chỉ lưu, không gọi AI thêm.'
            : getAIErrorMessage(
                abort.signal.aborted ? new Error('timeout') : e,
              ),
        );
    } finally {
      clearTimeout(timer);
      abort.abort();
      controller.current = null;
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  };

  return {
    turns,
    chats,
    pending,
    busy,
    error,
    historyError,
    moreChats,
    moreTurns,
    fresh,
    history,
    open,
    send,
    retry: () => pending && send(pending.user, true),
    older: () =>
      open({ id: chatId.current, title: title.current, updatedAt: 0 }, true),
  };
}
