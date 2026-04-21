import { useState, useEffect, useRef } from "react";

const PREFIX = "memoria_v1_";

/**
 * Persistent state hook backed by localStorage.
 * Falls back to initialValue if parse fails.
 */
export function useStorage(key, initialValue) {
  const fullKey = PREFIX + key;
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(fullKey);
      return raw ? JSON.parse(raw) : initialValue;
    } catch (_) {
      return initialValue;
    }
  });

  const isFirst = useRef(true);
  useEffect(() => {
    if (isFirst.current) { isFirst.current = false; return; }
    try {
      localStorage.setItem(fullKey, JSON.stringify(state));
    } catch (_) {}
  }, [fullKey, state]);

  return [state, setState];
}
