'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Tooltip } from '@base-ui/react/tooltip';
import { BrushStroke } from '@/components/brush-stroke';
import { ThemeToggle } from '@/components/theme-toggle';
import { ActivitySheet } from '@/games/sudoku/components/activity-log';
import { cn } from '@/lib/cn';

const NAV_ITEM =
  'relative flex h-touch min-w-touch items-center justify-center gap-1.5 rounded-lg px-0 text-sm font-medium text-ink-muted outline-none hover:bg-cell-peer hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-moss sm:px-2.5';

/** A header link or button: an icon on a phone, with a tooltip; icon and word from `sm`. */
function NavItem({
  label,
  icon,
  current = false,
  render,
}: {
  label: string;
  icon: React.ReactNode;
  current?: boolean;
  render: React.ReactElement<Record<string, unknown>>;
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        render={render}
        aria-label={label}
        className={cn(NAV_ITEM, current && 'font-semibold text-ink')}
      >
        {icon}
        <span aria-hidden="true" className="hidden sm:inline">
          {label}
        </span>
        {current && (
          <BrushStroke variant="underline" width={3.2} className="absolute inset-x-2 bottom-1 h-1.5 text-moss" />
        )}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner sideOffset={6} className="sm:hidden">
          <Tooltip.Popup className="rounded-lg bg-surface px-2.5 py-1.5 text-xs text-ink shadow-lift">{label}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

/**
 * Header — B · Brushed mark (design-system.md → Component kit): no bar or line, the raked
 * ground runs under it; the title carries a brush stroke; the current page gets the brushed
 * moss stroke.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [activityOpen, setActivityOpen] = useState(false);
  const onLeaderboard = pathname?.startsWith('/leaderboard') ?? false;

  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-3 py-1.5 sm:px-5">
      <Link
        href="/"
        className="relative flex h-touch items-center pb-1.5 font-display text-2xl font-bold tracking-wide text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
      >
        Sudoku
        <BrushStroke variant="title" width={3} className="absolute -right-1 bottom-1.5 left-0 h-1.5 text-brush" />
      </Link>
      <Tooltip.Provider delay={300}>
        <nav aria-label="Main" className="flex items-center gap-0.5">
          <NavItem
            label="Activity"
            render={<button type="button" onClick={() => setActivityOpen(true)} />}
            icon={
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-4.5">
                <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />
              </svg>
            }
          />
          <NavItem
            label="Leaderboard"
            current={onLeaderboard}
            render={<Link href="/leaderboard" aria-current={onLeaderboard ? 'page' : undefined} />}
            icon={
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-4.5">
                <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
              </svg>
            }
          />
          <ThemeToggle />
        </nav>
      </Tooltip.Provider>
      <ActivitySheet open={activityOpen} onOpenChange={setActivityOpen} />
    </header>
  );
}
