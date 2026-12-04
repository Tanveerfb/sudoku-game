'use client';

import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { useMounted } from '@/hooks/use-mounted';
import { Button } from '@/components/ui/button';

/** The light/dark switch: a sun in dark, a moon in light; icon only, named for screen readers. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // The theme is unknown until mounted; render the dark default's icon first so markup matches.
  const mounted = useMounted();
  const isDark = !mounted || resolvedTheme === 'dark';

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun aria-hidden="true" className="size-4.5" /> : <Moon aria-hidden="true" className="size-4.5" />}
    </Button>
  );
}
