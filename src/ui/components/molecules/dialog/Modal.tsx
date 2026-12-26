import { X } from 'lucide-react';
import { type ReactNode, type PointerEvent as ReactPointerEvent, useEffect, useId, useRef } from 'react';
import Button from '@/ui/components/atoms/action/Button';
import Title from '@/ui/components/atoms/text/Title';
import { cx } from '@/ui/design-system/cx';
import { TEXT_ROLES } from '@/ui/design-system/typography';
import { t } from '@/ui/locales/t';

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

const isOutside = (event: ReactPointerEvent<HTMLDialogElement>): boolean => {
  const box = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  );
};

/** Fenêtre native : le navigateur gère le focus, la touche Échap et l'inertie de la page derrière. */
const Modal = ({ open, title, onClose, children, footer }: ModalProps) => {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) {
      dialog?.showModal();
    } else if (!open && dialog?.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // Appui et relâchement dehors : une sélection de texte qui déborde ne ferme pas la fenêtre.
      onPointerDown={(event) => {
        pressedOutside.current = isOutside(event);
      }}
      onPointerUp={(event) => {
        if (pressedOutside.current && isOutside(event)) {
          ref.current?.close();
        }
      }}
      className={cx(
        'sheet mx-auto mt-auto mb-0 max-h-[88dvh] w-[min(100%,36rem)] max-w-none flex-col overflow-hidden rounded-t-2xl bg-page shadow-float open:flex sm:my-auto sm:rounded-2xl',
        TEXT_ROLES.body,
      )}
    >
      <header className="flex items-center justify-between gap-3 py-3 pr-3 pl-5">
        <Title level={2} size="title" id={titleId}>
          {title}
        </Title>
        <Button variant="ghost" icon={X} label={t('common.close')} onClick={() => ref.current?.close()} />
      </header>
      <div className="@container overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>
      {footer && (
        <footer className="flex flex-wrap justify-end gap-2 border-t bg-surface px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {footer}
        </footer>
      )}
    </dialog>
  );
};

export default Modal;
