import { Ellipsis, type LucideIcon } from 'lucide-react';
import { Fragment, type KeyboardEvent, useId, useRef, useState } from 'react';
import Button from '@/ui/components/atoms/action/Button';
import MenuItem from '@/ui/components/atoms/action/MenuItem';
import IconAction from '@/ui/components/molecules/action/IconAction';

type MenuAction = { label: string; icon: LucideIcon; onSelect: () => void; danger?: boolean };

type ActionMenuProps = { label: string; caption?: string; actions: MenuAction[] };

/** Sans `caption`, le bouton reste discret, pour une liste. Menu « … » : range les actions rares ou risquées, chacune avec son texte. */
const ActionMenu = ({ label, caption, actions }: ActionMenuProps) => {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = [...event.currentTarget.querySelectorAll('button')];
    const current = items.findIndex((item) => item === document.activeElement);
    const targets: Record<string, number> = {
      ArrowDown: (current + 1) % items.length,
      ArrowUp: (Math.max(current, 0) - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    const target = targets[event.key];
    if (target !== undefined) {
      event.preventDefault();
      items[target]?.focus();
    } else if (event.key === 'Tab') {
      ref.current?.hidePopover();
    }
  };

  return (
    <>
      {caption ? (
        <IconAction icon={Ellipsis} label={label} caption={caption} menuId={id} expanded={open} />
      ) : (
        <Button variant="ghost" icon={Ellipsis} label={label} menuId={id} expanded={open} />
      )}
      <div
        ref={ref}
        id={id}
        popover="auto"
        role="menu"
        tabIndex={-1}
        aria-label={label}
        onToggle={(event) => {
          const opened = event.newState === 'open';
          setOpen(opened);
          if (opened) {
            event.currentTarget.querySelector('button')?.focus();
          }
        }}
        onKeyDown={moveFocus}
        className="menu min-w-56 rounded-lg border bg-surface p-1.5 shadow-float"
      >
        {actions.map(({ label: text, icon, onSelect, danger = false }) => (
          <Fragment key={text}>
            {danger && <hr aria-hidden className="my-1.5" />}
            <MenuItem
              label={text}
              icon={icon}
              danger={danger}
              onClick={() => {
                ref.current?.hidePopover();
                onSelect();
              }}
            />
          </Fragment>
        ))}
      </div>
    </>
  );
};

export default ActionMenu;
