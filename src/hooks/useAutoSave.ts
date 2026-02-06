import { useEffect, useRef, useCallback } from 'react';

/**
 * Auto-save hook with debounce
 * Triggers save callback after user stops making changes
 * 
 * @param value - Value to watch for changes
 * @param onSave - Callback to execute on save
 * @param delay - Debounce delay in ms (default: 1000ms)
 */
export function useAutoSave<T>(
  value: T,
  onSave: (value: T) => void,
  delay: number = 1000
): { isSaving: boolean; lastSaved: Date | null } {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedRef = useRef<Date | null>(null);
  const isFirstRender = useRef(true);

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Watch for value changes and trigger save
  useEffect(() => {
    // Skip first render to avoid saving initial value
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout for delayed save
    timeoutRef.current = setTimeout(() => {
      onSave(value);
      lastSavedRef.current = new Date();
    }, delay);
  }, [value, onSave, delay]);

  return {
    isSaving: false, // Could be extended for async saves
    lastSaved: lastSavedRef.current,
  };
}
