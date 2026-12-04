'use client';

import { Enso } from '@/components/enso';
import { Button } from '@/components/ui/button';

/**
 * The route-level fallback (rules/web.md §FORMS): what happened and what to do, without an
 * apology or a raw error. A saved game is on the device, so reloading loses nothing.
 */
export default function RouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-5 py-12 text-center">
      <Enso />
      <h1 className="font-display text-2xl font-bold">Something went wrong here</h1>
      <p className="text-sm leading-normal text-ink-muted">
        Your game is saved on this device. Try again, or reload the page.
      </p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
