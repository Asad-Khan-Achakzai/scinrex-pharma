'use client';

import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useCallback, useEffect, useRef, type ReactNode } from 'react';

import { duration, ease } from '@/lib/motion/tokens';
import { cn } from '@/lib/utils/cn';

type ModalProps = {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the dialog. */
  label: string;
  /** "end": a panel that slides in from the end edge. "full": a full-screen layer that fades in. */
  placement: 'end' | 'full';
  panelClassName?: string;
  scrimClassName?: string;
  children: ReactNode;
};

/** Longest exit animation plus a margin; closes the dialog even if no animation ran. */
const CLOSE_FALLBACK_MS = 400;

/**
 * Modal layer built on the native <dialog> element, which provides the focus
 * trap, Escape handling, background inertness and focus return. Motion only
 * animates the scrim and the panel.
 */
export function Modal({ open, onClose, label, placement, panelClassName, scrimClassName, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const closeDialog = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      return;
    }
    const timer = window.setTimeout(closeDialog, CLOSE_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [open, closeDialog]);

  const slide = placement === 'end';

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      className="fixed inset-0 m-0 h-dvh w-screen overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
      onCancel={(event) => {
        // Escape: run the exit animation instead of closing abruptly.
        event.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (open) onClose();
      }}
    >
      <AnimatePresence onExitComplete={closeDialog}>
        {open ? (
          <m.div
            key="scrim"
            className={cn('absolute inset-0 bg-navy-950/60', scrimClassName)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: duration.moderate, ease: ease.enter } }}
            exit={{ opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }}
            onClick={onClose}
            aria-hidden="true"
          />
        ) : null}
        {open ? (
          <m.div
            key="panel"
            className={cn('absolute', slide ? 'inset-y-0 end-0' : 'inset-0', panelClassName)}
            initial={slide ? { x: '100%' } : { opacity: 0 }}
            animate={
              slide
                ? { x: 0, transition: { duration: duration.moderate, ease: ease.enter } }
                : { opacity: 1, transition: { duration: duration.fast, ease: ease.enter } }
            }
            // Exits faster than it enters.
            exit={
              slide
                ? { x: '100%', transition: { duration: duration.fast, ease: ease.exit } }
                : { opacity: 0, transition: { duration: duration.instant, ease: ease.exit } }
            }
          >
            {children}
          </m.div>
        ) : null}
      </AnimatePresence>
    </dialog>
  );
}
