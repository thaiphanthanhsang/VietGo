import { AI_MODEL } from '../constants/ai';

export class AIStageError extends Error {
  constructor(public stage: string, public cause: unknown) {
    super(`AI stage failed: ${stage}`);
    this.name = 'AIStageError';
  }
}

// Never log request/response bodies, credentials, headers or user identifiers.
export function redactAIError(value: unknown): string {
  return String(value ?? '')
    .replace(/https?:\/\/[^\s)]+/gi, '[URL]')
    .replace(/\b(?:Bearer|Firebase)\s+\S+/gi, '[credential]')
    .replace(
      /(?:token|api[_-]?key|authorization)\s*[:=]\s*[^\s,]+/gi,
      '[credential]',
    )
    .replace(/\bAIza[\w-]+|\beyJ[\w.-]+/g, '[credential]')
    .replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, '[email]')
    .replace(/\b[0-9a-f]{8}-[0-9a-f-]{27,}\b/gi, '[identifier]')
    .replace(/(["']).*?\1/g, '[quoted data]')
    .replace(/\{[\s\S]*/g, '[details omitted]')
    .slice(0, 2000);
}

export function aiDebug(
  stage: string,
  details: Record<string, string | number | boolean>,
) {
  if (__DEV__)
    console.info(
      '[VietGo AI]',
      JSON.stringify({ stage, model: AI_MODEL, ...details }),
    );
}

export function logAIError(stage: string, error: unknown, durationMs = 0) {
  if (!__DEV__) return;
  const original = error instanceof AIStageError ? error.cause : error;
  const value = original as {
    code?: unknown;
    message?: unknown;
    stack?: unknown;
    status?: unknown;
    customData?: { status?: unknown };
    response?: { status?: unknown };
  };
  console.warn(
    '[VietGo AI]',
    JSON.stringify({
      stage: error instanceof AIStageError ? error.stage : stage,
      model: AI_MODEL,
      durationMs,
      code: redactAIError(value?.code),
      message: redactAIError(value?.message ?? original),
      // Stack frames only: the first line can contain server/user content.
      stack: redactAIError(
        String(value?.stack ?? '')
          .split('\n')
          .filter(line => /^\s*at |@.*:\d/.test(line))
          .join('\n'),
      ),
      httpStatus:
        Number(
          value?.status ??
            value?.customData?.status ??
            value?.response?.status ??
            String(value?.message ?? '').match(/\b([45]\d{2})\b/)?.[1],
        ) || null,
    }),
  );
}

export async function aiStage<T>(
  stage: string,
  task: () => Promise<T>,
): Promise<T> {
  const started = Date.now();
  aiDebug(stage, { event: 'start' });
  try {
    const result = await task();
    aiDebug(stage, { event: 'ok', durationMs: Date.now() - started });
    return result;
  } catch (error) {
    logAIError(stage, error, Date.now() - started);
    throw error instanceof AIStageError
      ? error
      : new AIStageError(stage, error);
  }
}

export function requireAIStop(
  response: {
    candidates?: Array<{ finishReason?: string }>;
    promptFeedback?: { blockReason?: string };
  },
  stage: string,
) {
  const reason = response.candidates?.[0]?.finishReason;
  aiDebug(stage, {
    finishReason: reason ?? 'missing',
    blocked: Boolean(response.promptFeedback?.blockReason),
  });
  if (response.promptFeedback?.blockReason) throw new Error('ai/blocked');
  if (reason === 'MAX_TOKENS') throw new Error('ai/output-limit');
  if (reason && /SAFETY|RECITATION|PROHIBITED/.test(reason))
    throw new Error('ai/blocked');
  if (reason !== 'STOP') throw new Error('ai/empty');
}
