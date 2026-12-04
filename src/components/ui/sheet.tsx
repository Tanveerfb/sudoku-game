'use client';

import * as React from 'react';
import { Drawer } from '@base-ui/react/drawer';
import { XIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Dialogs — B · Bottom sheet (design-system.md → Component kit). On a phone every dialog rises
 * from the bottom with a grab handle and closes on a swipe down; from `sm` up it is a centred
 * panel. Backdrop press and Escape close it, focus is trapped and returned (Base UI Drawer).
 */
interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Label of the close button; say what closing does when it is not plain "Close". */
  closeLabel?: string;
  /** Decoration shown above the sheet, over the dimmed page (the solved ripples). */
  above?: React.ReactNode;
  /** Larger title, for a moment rather than a question. */
  titleSize?: 'md' | 'lg';
  children?: React.ReactNode;
  className?: string;
}

export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  closeLabel = 'Close',
  above,
  titleSize = 'md',
  children,
  className,
}: SheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 min-h-dvh bg-scrim opacity-[calc(1-var(--drawer-swipe-progress))] transition-opacity duration-300 ease-sheet data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:transition-none" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex flex-col items-center justify-end sm:justify-center sm:p-6">
          {above && (
            <div aria-hidden="true" className="pointer-events-none flex flex-1 items-center justify-center sm:flex-none sm:pb-6">
              {above}
            </div>
          )}
          <Drawer.Popup
            className={cn(
              'relative flex max-h-[85dvh] w-full flex-col gap-4 overflow-y-auto overscroll-contain rounded-t-sheet bg-surface px-5 pt-3.5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] text-ink shadow-lift outline-none',
              'transform-[translateY(var(--drawer-swipe-movement-y))] transition-transform duration-300 ease-sheet data-swiping:select-none data-ending-style:transform-[translateY(100%)] data-starting-style:transform-[translateY(100%)]',
              'sm:max-w-[26rem] sm:rounded-sheet sm:pt-5 sm:data-ending-style:transform-none sm:data-starting-style:transform-none sm:transition-opacity sm:data-ending-style:opacity-0 sm:data-starting-style:opacity-0',
              'motion-reduce:transition-none',
              className
            )}
          >
            <span aria-hidden="true" className="h-1 w-10 shrink-0 self-center rounded-full bg-line-strong sm:hidden" />
            <Drawer.Content className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-1 flex-col gap-1.5">
                  <Drawer.Title
                    className={cn(
                      'font-display font-bold leading-tight',
                      titleSize === 'lg' ? 'text-3xl' : 'text-2xl'
                    )}
                  >
                    {title}
                  </Drawer.Title>
                  {description && (
                    <Drawer.Description className="text-sm leading-normal text-ink-muted">
                      {description}
                    </Drawer.Description>
                  )}
                </div>
                <Drawer.Close
                  aria-label={closeLabel}
                  className="-mt-2.5 -mr-2.5 flex size-touch shrink-0 items-center justify-center rounded-lg text-ink-muted outline-none hover:text-ink focus-visible:outline-2 focus-visible:outline-moss"
                >
                  <XIcon aria-hidden="true" className="size-4.5" />
                </Drawer.Close>
              </div>
              {children}
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
