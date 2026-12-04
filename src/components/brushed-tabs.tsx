'use client';

import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { BrushStroke } from '@/components/brush-stroke';
import { cn } from '@/lib/cn';

/**
 * Difficulty and tabs — C · Brushed tabs (design-system.md → Component kit): plain words, the
 * chosen one underlined with a brushed moss stroke. One choice of a few, as a radio group, so
 * the arrow keys move between them (Base UI). The game's difficulty and the leaderboard's
 * tables both use it; each place decides what a change does.
 */
interface BrushedTabsProps<T extends string> {
  label: string;
  items: readonly { value: T; label: string }[];
  value: T;
  onValueChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
}

export function BrushedTabs<T extends string>({
  label,
  items,
  value,
  onValueChange,
  disabled,
  className,
}: BrushedTabsProps<T>) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        const item = items.find((i) => i.value === next);
        if (item) onValueChange(item.value);
      }}
      disabled={disabled}
      className={cn('flex gap-1 data-disabled:opacity-40', className)}
    >
      {items.map((item) => (
        <Radio.Root
          key={item.value}
          value={item.value}
          className="group relative flex h-touch cursor-pointer items-center rounded-lg px-3 text-base font-medium text-ink-muted outline-none select-none hover:bg-cell-peer data-checked:font-semibold data-checked:text-ink data-disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
        >
          {item.label}
          <BrushStroke
            variant="underline"
            width={3.2}
            className="absolute inset-x-2 bottom-1 hidden h-1.5 text-moss group-data-checked:block"
          />
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
