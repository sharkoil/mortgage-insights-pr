import { useState, useEffect, useCallback } from 'react';

type SetStateFunction<T> = (value: T | ((prevValue: T) => T)) => void;

export function useKV<T>(
  key: string,
  defaultValue: T
): [T, SetStateFunction<T>, () => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const setStoredValue: SetStateFunction<T> = useCallback((newValue) => {
    try {
      const valueToStore = newValue instanceof Function ? newValue(value) : newValue;
      setValue(valueToStore);
      localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error saving to localStorage:`, error);
    }
  }, [key, value]);

  const deleteValue = useCallback(() => {
    try {
      localStorage.removeItem(key);
      setValue(defaultValue);
    } catch (error) {
      console.error(`Error removing from localStorage:`, error);
    }
  }, [key, defaultValue]);

  return [value, setStoredValue, deleteValue];
}