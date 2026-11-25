import { useEffect, useRef, useState } from 'react';
import { AI_TIMEOUT_MS } from '../constants/ai';
import { generateAITrip } from '../services/ai/tripPlannerService';
import { newAITripId, saveAITrip } from '../services/tripService';
import type { AITripDraft, AITripRequest } from '../types/ai';
import { getAIErrorMessage } from '../utils/aiErrors';
import { withTimeout } from '../utils/withTimeout';
import { aiStage, logAIError } from '../utils/aiDiagnostics';
import { useAuth } from './useAuth';

export function useAITripPlanner() {
  const { user } = useAuth();
  const [draft, setDraft] = useState<AITripDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const alive = useRef(true);
  const controller = useRef<AbortController | null>(null);
  const tripId = useRef('');
  const lastRequest = useRef<AITripRequest | null>(null);
  // Nếu commit timeout, giữ nguyên bản đang gửi đến khi xác nhận lưu thành công.
  const [savePending, setSavePending] = useState(false);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      controller.current?.abort();
    };
  }, []);

  const generate = async (request: AITripRequest) => {
    if (lock.current || savePending) return;
    lastRequest.current = request;
    lock.current = true;
    setBusy(true);
    setError('');
    const abort = new AbortController();
    controller.current = abort;
    const timer = setTimeout(() => abort.abort(), AI_TIMEOUT_MS);
    const started = Date.now();
    try {
      const next = await withTimeout(
        generateAITrip(request, abort.signal),
        AI_TIMEOUT_MS,
        'timeout',
      );
      if (!alive.current) return;
      if (abort.signal.aborted) throw new Error('timeout');
      tripId.current = newAITripId();
      setDraft(next);
    } catch (e) {
      logAIError('planner', e, Date.now() - started);
      if (alive.current)
        setError(
          getAIErrorMessage(abort.signal.aborted ? new Error('timeout') : e),
        );
    } finally {
      clearTimeout(timer);
      abort.abort();
      controller.current = null;
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  };

  const save = async (): Promise<string | undefined> => {
    if (lock.current || !draft || !user) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const id = await aiStage('firestore.trip-save', () =>
        saveAITrip(
          { uid: user.uid, displayName: user.displayName ?? 'Bạn' },
          tripId.current,
          draft,
        ),
      );
      if (alive.current) {
        setSavePending(false);
        return id;
      }
    } catch (e) {
      if (alive.current) {
        const message = getAIErrorMessage(e);
        setError(message);
        setSavePending(
          /timeout/i.test(
            String(e instanceof Error && 'cause' in e ? e.cause : e),
          ),
        );
      }
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  };
  return {
    draft,
    busy,
    error,
    savePending,
    request: lastRequest.current,
    generate,
    save,
    edit: (next: AITripDraft) => {
      if (!lock.current && !savePending) {
        setDraft(next);
        setError('');
      }
    },
    backToForm: () => {
      if (!lock.current && !savePending) {
        setDraft(null);
        setError('');
      }
    },
    retry: () => lastRequest.current && generate(lastRequest.current),
  };
}
