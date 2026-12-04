import { Enso } from '@/components/enso';

/**
 * Empty — B · Ensō (design-system.md → Component kit): the brushed circle, what is missing,
 * and what to do next.
 */
export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-4 py-7 text-center">
      <Enso />
      <p className="text-base font-medium text-ink">{title}</p>
      <p className="max-w-xs text-sm leading-normal text-ink-muted">{children}</p>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
