import { useCallback, useEffect, useState } from 'react';
import { useContainer } from '@/hooks/app/useContainer';

export type Timer = { id: number; minutes: number; step: number; endsAt: number; rung: boolean };

/** Minuteurs lancés depuis les étapes ; ils continuent quand on change d'étape. */
export const useTimers = () => {
  const { cookingDevice } = useContainer();
  const [timers, setTimers] = useState<Timer[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const running = timers.some(({ rung }) => !rung);

  useEffect(() => {
    if (!running) {
      return;
    }
    const tick = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(tick);
  }, [running]);

  useEffect(() => {
    if (timers.some((timer) => !timer.rung && timer.endsAt <= now)) {
      cookingDevice.ring();
      setTimers((current) =>
        current.map((timer) => (timer.endsAt <= now ? { ...timer, rung: true } : timer)),
      );
    }
  }, [timers, now, cookingDevice]);

  const start = useCallback((minutes: number, step: number) => {
    const startedAt = Date.now();
    setNow(startedAt);
    setTimers((current) => [
      ...current,
      { id: startedAt, minutes, step, endsAt: startedAt + minutes * 60_000, rung: false },
    ]);
  }, []);

  const stop = useCallback(
    (id: number) => setTimers((current) => current.filter((timer) => timer.id !== id)),
    [],
  );

  return { timers: timers.map((timer) => ({ ...timer, left: (timer.endsAt - now) / 1000 })), start, stop };
};
