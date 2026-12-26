import { createContext, type ReactNode, useCallback, useRef, useState } from 'react';
import Toasts from '@/ui/components/molecules/feedback/Toasts';

export type ToastTone = 'success' | 'error';
export type Toast = { id: number; tone: ToastTone; message: string };
export type ShowToast = (message: string, tone?: ToastTone) => void;

export const ToastContext = createContext<ShowToast>(() => {});

const VISIBLE_MS = 3800;

const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const show = useCallback<ShowToast>((message, tone = 'success') => {
    nextId.current += 1;
    const id = nextId.current;
    // Un seul message à la fois : le dernier remplace le précédent.
    setToasts([{ id, tone, message }]);
    setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), VISIBLE_MS);
  }, []);

  return (
    <ToastContext value={show}>
      {children}
      <Toasts toasts={toasts} />
    </ToastContext>
  );
};

export default ToastProvider;
