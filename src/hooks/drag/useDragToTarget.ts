import {
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

const DRAG_THRESHOLD = 4;

const SCROLL_ZONE = 112;

const MAX_SCROLL_SPEED = 900;

type Drag = { itemId: string; targetId: string | null };

type DragToTarget = { onDrop: (itemId: string, targetId: string) => void };

const targetAt = (x: number, y: number): string | null =>
  document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-drop-target]')?.dataset.dropTarget ?? null;

const scrollSpeed = (y: number): number => {
  const above = SCROLL_ZONE - y;
  const below = y - (window.innerHeight - SCROLL_ZONE);
  const depth = Math.min(1, Math.max(0, above, below) / SCROLL_ZONE);
  return (above > 0 ? -1 : 1) * depth * MAX_SCROLL_SPEED;
};

export const useDragToTarget = ({ onDrop }: DragToTarget) => {
  const [drag, setDrag] = useState<Drag | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const draggedRef = useRef(false);
  const onDropRef = useRef(onDrop);
  onDropRef.current = onDrop;

  useEffect(() => () => stopRef.current?.(), []);

  const start = useCallback((itemId: string, event: ReactPointerEvent<HTMLButtonElement>) => {
    const handle = event.currentTarget;
    const item = handle.closest<HTMLElement>('[data-drag-item]');
    if (!item || event.button !== 0 || !event.isPrimary || stopRef.current) {
      return;
    }
    const { pointerId, clientX, clientY } = event;
    const startScroll = window.scrollY;
    const lastScroll = document.documentElement.scrollHeight - window.innerHeight;
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let point = { x: clientX, y: clientY };
    let targetId: string | null = null;
    let frame = 0;
    let lastFrame = 0;
    draggedRef.current = false;
    handle.setPointerCapture(pointerId);

    const follow = () => {
      item.style.translate = `${point.x - clientX}px ${point.y - clientY + window.scrollY - startScroll}px`;
      targetId = targetAt(point.x, point.y);
      setDrag((current) =>
        current?.itemId === itemId && current.targetId === targetId ? current : { itemId, targetId },
      );
    };

    const scroll = (time: number) => {
      const elapsed = lastFrame === 0 ? 0 : (time - lastFrame) / 1000;
      lastFrame = time;
      const before = window.scrollY;
      const top = Math.min(lastScroll, before + scrollSpeed(point.y) * elapsed);
      window.scrollTo({ top, behavior: 'instant' });
      if (window.scrollY !== before) {
        follow();
      }
      frame = requestAnimationFrame(scroll);
    };

    const stop = () => {
      listeners.abort();
      cancelAnimationFrame(frame);
      item.style.translate = '';
      item.style.pointerEvents = '';
      document.documentElement.classList.remove('dragging');
      stopRef.current = null;
      setDrag(null);
    };
    stopRef.current = stop;

    document.addEventListener(
      'pointermove',
      (move) => {
        if (move.pointerId !== pointerId) {
          return;
        }
        point = { x: move.clientX, y: move.clientY };
        if (!draggedRef.current) {
          if (Math.hypot(point.x - clientX, point.y - clientY) < DRAG_THRESHOLD) {
            return;
          }
          draggedRef.current = true;
          document.documentElement.classList.add('dragging');
          item.style.pointerEvents = 'none';
          frame = requestAnimationFrame(scroll);
        }
        follow();
      },
      options,
    );
    document.addEventListener(
      'pointerup',
      (up) => {
        if (up.pointerId !== pointerId) {
          return;
        }
        const droppedOn = draggedRef.current ? targetId : null;
        stop();
        if (droppedOn !== null) {
          onDropRef.current(itemId, droppedOn);
        }
      },
      options,
    );
    const cancel = (ended: PointerEvent) => {
      if (ended.pointerId === pointerId) {
        stop();
      }
    };
    document.addEventListener('pointercancel', cancel, options);
    document.addEventListener('lostpointercapture', cancel, options);
    document.addEventListener(
      'keydown',
      (key) => {
        if (key.key === 'Escape') {
          key.preventDefault();
          stop();
        }
      },
      options,
    );
  }, []);

  const endsDrag = useCallback(
    ({ detail }: ReactMouseEvent<HTMLButtonElement>) => detail > 0 && draggedRef.current,
    [],
  );

  return { drag, start, endsDrag };
};
