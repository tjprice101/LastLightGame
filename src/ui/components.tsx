import { Children, useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

/**
 * The React parts on the interface kit (D-498 step N8c). They render the same markup as the string helpers in
 * `src/ui-kit/html.ts` (`button()`, `panel()`, `dialogHead()`, `dialogActions()`), so the opening screens, the
 * save-data panels and the Master Chest dialog look and behave like every other kit screen.
 */

export function Icon({ name }: { name: 'arrow' | 'save' | 'export' | 'load' | 'delete' | 'close' | 'account' }) {
  const paths = {
    arrow: 'M5 12h14m-5-5 5 5-5 5',
    save: 'M5 3h12l4 4v14H3V3h2m2 0v6h10V3M7 21v-8h10v8',
    export: 'M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6',
    load: 'M12 3v13m-5-5 5 5 5-5M4 15v6h16v-6',
    delete: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    close: 'M6 6l12 12M18 6L6 18',
    account: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-3a8 8 0 0 1 16 0v3',
  };
  return <svg className="lk-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

/** A kit pill. Text children are wrapped in a `<span>` (as `button()` does) so the label sits above the light. */
export function Button({ tone = 'secondary', className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: 'primary' | 'secondary' | 'danger' | 'quiet';
}) {
  const parts = Children.map(children, child => typeof child === 'string' || typeof child === 'number' ? <span>{child}</span> : child);
  return <button type="button" {...props} className={className ? `lk-button ${className}` : 'lk-button'} data-variant={tone}>{parts}</button>;
}

/** The glass surface with its lit header strip. Never nest one in another. */
export function Panel({ title, description, children, className }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return <section className={className ? `lk-panel ${className}` : 'lk-panel'}>
    <header className="lk-panel-head"><h2 className="lk-panel-title">{title}</h2></header>
    {description && <p className="lk-flavour lk-panel-note">{description}</p>}
    {children}
  </section>;
}

/** One live line for the outcome of an action. Errors are announced as alerts and carry the loss colour. */
export function Status({ message, error = false }: { message: string; error?: boolean }) {
  return <p className="lk-status" data-tone={error ? 'error' : undefined} role={error ? 'alert' : 'status'} aria-live="polite">{message}</p>;
}

/** The action row of a kit dialog: safe choice first, the action last. */
export function DialogActions({ children }: { children: ReactNode }) {
  return <div className="lk-dialog-actions">{children}</div>;
}

/** A modal kit dialog (N8a anatomy): lit head with the title and round close button, then one body. */
export function Dialog({ id, title, subtitle, onClose, children, busy = false, size }: {
  id: string; title: string; subtitle?: string; onClose: () => void; children: ReactNode; busy?: boolean; size?: 'sm' | 'lg';
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const dialog = ref.current!;
    const previous = document.activeElement;
    dialog.showModal();
    (dialog.querySelector<HTMLElement>('[autofocus]') ?? dialog.querySelector<HTMLElement>('input:not([type=radio])') ??
      dialog.querySelector<HTMLElement>('.lk-dialog-body button') ?? dialog.querySelector<HTMLElement>('button'))?.focus();
    return () => {
      if (dialog.open) dialog.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={ref} id={id} className={size ? `lk-dialog lk-dialog-${size}` : 'lk-dialog'} aria-labelledby={`${id}-heading`} aria-busy={busy}
    onCancel={event => { event.preventDefault(); close.current(); }}>
    <header className="lk-dialog-head"><h2 className="lk-dialog-title" id={`${id}-heading`}>{title}</h2>
      <button type="button" className="lk-icon-button" aria-label={`Close ${title}`} onClick={onClose}><Icon name="close" /></button></header>
    <div className="lk-dialog-body">
      {subtitle && <p className="lk-flavour lk-dialog-lead">{subtitle}</p>}
      {children}
    </div>
  </dialog>;
}
