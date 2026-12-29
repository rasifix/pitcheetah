import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import styles from './Toast.module.css';

interface ToastItem {
  id: number;
  message: string;
}

export interface ToastContextValue {
  notifySuccess: (message: string) => void;
}

const NOOP_TOAST: ToastContextValue = {
  notifySuccess: () => {},
};

const ToastContext = createContext<ToastContextValue>(NOOP_TOAST);

const AUTO_DISMISS_MS = 4000;

export function ToastProvider({
  children,
  dismissLabel = '×',
}: {
  children: ReactNode;
  dismissLabel?: string;
}) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

  const dismiss = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notifySuccess = useCallback(
    (message: string) => {
      const id = nextIdRef.current++;
      setItems((prev) => [...prev.slice(-3), { id, message }]);
      const timer = setTimeout(() => {
        timersRef.current.delete(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
      }, AUTO_DISMISS_MS);
      timersRef.current.set(id, timer);
    },
    [],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  const value = useMemo(() => ({ notifySuccess }), [notifySuccess]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {items.length > 0 && (
        <div className={styles.viewport} aria-live="polite" aria-atomic="false">
          {items.map((item) => (
            <div key={item.id} className={styles.toast} role="status">
              <span>{item.message}</span>
              <button
                type="button"
                className={styles.dismiss}
                aria-label={dismissLabel}
                onClick={() => dismiss(item.id)}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
