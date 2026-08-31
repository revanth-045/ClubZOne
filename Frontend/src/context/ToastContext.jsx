/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

const ICONS = {
  success: "✓",
  error: "!",
  info: "i"
};

const TONES = {
  success: "border-emerald-500/40 text-emerald-500",
  error: "border-rose-500/40 text-rose-500",
  info: "border-brand/40 text-brand"
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message, type = "info") => {
      const id = Date.now() + Math.random();
      setToasts((current) => [...current, { id, message, type }]);
      setTimeout(() => dismiss(id), 4200);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}

      <div className="fixed bottom-5 left-1/2 z-[100] flex w-[min(92vw,26rem)] -translate-x-1/2 flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            onClick={() => dismiss(t.id)}
            className={`glass animate-rise flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 shadow-float ${TONES[t.type]}`}
          >
            <span
              className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-bold ${TONES[t.type]}`}
            >
              {ICONS[t.type]}
            </span>
            <p className="text-sm font-medium text-ink">{t.message}</p>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
