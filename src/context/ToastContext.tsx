import {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
} from "react";
import type { ReactNode } from "react";
import { CheckCircle2, X } from "lucide-react";
import styles from "@/components/ui/Toast.module.scss";

interface ToastData {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContextType {
  showToast: (message: string, actionLabel?: string, onAction?: () => void) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [activeToast, setActiveToast] = useState<ToastData | null>(null);

  const timerRef = useRef<number | null>(null);
  const remainingTimeRef = useRef(4000);
  const startTimeRef = useRef<number>(0);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const dismissToast = useCallback(() => {
    clearTimer();
    setActiveToast(null);
  }, []);

  const startTimer = useCallback(
    (duration: number) => {
      clearTimer();
      startTimeRef.current = Date.now();
      remainingTimeRef.current = duration;
      timerRef.current = window.setTimeout(() => {
        dismissToast();
      }, duration);
    },
    [dismissToast]
  );

  const showToast = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      clearTimer();
      remainingTimeRef.current = 4000;
      setActiveToast({
        id: Date.now(),
        message,
        actionLabel,
        onAction,
      });
      startTimer(4000);
    },
    [startTimer]
  );

  const handleMouseEnter = () => {
    // Pause timer
    const elapsed = Date.now() - startTimeRef.current;
    remainingTimeRef.current = Math.max(500, remainingTimeRef.current - elapsed);
    clearTimer();
  };

  const handleMouseLeave = () => {
    // Resume timer with remaining time
    startTimer(remainingTimeRef.current);
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {activeToast && (
        <div
          className={styles.toastContainer}
          role="status"
          aria-live="polite"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <div className={styles.toastCard}>
            <div className={styles.toastMessageGroup}>
              <CheckCircle2
                size={18}
                className={styles.toastSuccessIcon}
                aria-hidden="true"
              />
              <span className={styles.toastText}>{activeToast.message}</span>
            </div>

            <div className={styles.toastActions}>
              {activeToast.actionLabel && activeToast.onAction && (
                <button
                  type="button"
                  className={styles.toastActionBtn}
                  onClick={() => {
                    activeToast.onAction?.();
                    dismissToast();
                  }}
                >
                  {activeToast.actionLabel}
                </button>
              )}
              <button
                type="button"
                className={styles.toastDismissBtn}
                onClick={dismissToast}
                aria-label="Dismiss notification"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextType {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
