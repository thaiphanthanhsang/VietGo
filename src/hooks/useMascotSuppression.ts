import { useEffect, useSyncExternalStore } from 'react';

// Sheets can overlap; one closing must not expose the mascot over another.
const sheets = new Set<symbol>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const snapshot = () => sheets.size > 0;

export function useSuppressMascot(visible: boolean) {
  useEffect(() => {
    if (!visible) return;
    const token = Symbol();
    sheets.add(token);
    notify();
    return () => {
      sheets.delete(token);
      notify();
    };
  }, [visible]);
}
export const useMascotSuppressed = () =>
  useSyncExternalStore(subscribe, snapshot, snapshot);
