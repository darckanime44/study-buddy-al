import { useState, useEffect, useCallback, useRef } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const initialValueRef = useRef(initialValue);
  initialValueRef.current = initialValue;

  const readFromStorage = useCallback((targetKey: string): T => {
    try {
      const item = window.localStorage.getItem(targetKey);
      return item !== null ? (JSON.parse(item) as T) : initialValueRef.current;
    } catch {
      return initialValueRef.current;
    }
  }, []);

  const [prevKey, setPrevKey] = useState(key);
  const [storedValue, setStoredValue] = useState<T>(() => readFromStorage(key));
  const activeKeyRef = useRef(key);

  if (key !== prevKey) {
    setPrevKey(key);
    activeKeyRef.current = key;
    setStoredValue(readFromStorage(key));
  }

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    const currentKey = activeKeyRef.current;
    setStoredValue((prev) => {
      const nextValue = value instanceof Function ? value(prev) : value;
      try {
        window.localStorage.setItem(currentKey, JSON.stringify(nextValue));
      } catch {
        // Storage quota exceeded or unavailable
      }
      return nextValue;
    });
  }, []);

  useEffect(() => {
    activeKeyRef.current = key;
  }, [key]);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          setStoredValue(JSON.parse(e.newValue) as T);
        } catch {
          // Ignore malformed external storage updates
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key]);

  return [storedValue, setValue];
}
