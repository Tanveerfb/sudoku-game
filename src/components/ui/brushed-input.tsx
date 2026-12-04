'use client';

import { useId, useState } from 'react';
import { BrushStroke } from '@/components/brush-stroke';
import { cn } from '@/lib/cn';

/**
 * Input — B · Brushed line (design-system.md → Component kit): no box, you write on a brushed
 * line that turns moss and thicker on focus. Label above; help below, or the error in words
 * with an icon (never colour alone); a count once the text nears the limit.
 */
export function BrushedInput({
  label,
  name,
  defaultValue,
  maxLength,
  help,
  error,
  disabled,
  autoComplete = 'off',
}: {
  label: string;
  name: string;
  defaultValue?: string;
  maxLength: number;
  help: string;
  error?: string | null;
  disabled?: boolean;
  autoComplete?: string;
}) {
  const id = useId();
  const [length, setLength] = useState(defaultValue?.length ?? 0);
  const [focused, setFocused] = useState(false);
  const nearLimit = length >= maxLength - 4;

  return (
    <div className={cn('flex flex-col gap-1.5', disabled && 'opacity-45')}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          defaultValue={defaultValue}
          maxLength={maxLength}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-help`}
          onChange={(e) => setLength(e.target.value.length)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="h-12 w-full bg-transparent px-0.5 text-base text-ink outline-none placeholder:text-ink-muted"
        />
        <BrushStroke
          variant="line"
          width={focused || error ? 3.2 : 2}
          className={cn(
            'absolute inset-x-0 -bottom-0.5 h-1.5',
            error ? 'text-wrong' : focused ? 'text-moss' : 'text-brush'
          )}
        />
      </div>
      <div id={`${id}-help`} className="flex justify-between gap-2 text-xs leading-snug">
        {error ? (
          <span role="alert" className="flex items-start gap-1.5 text-wrong">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-px size-3.5 flex-none">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v6M12 16.5v.5" />
            </svg>
            {error}
          </span>
        ) : (
          <span className="text-ink-muted">{help}</span>
        )}
        {nearLimit && (
          <span className="flex-none text-ink-muted tabular-nums">
            {length} / {maxLength}
          </span>
        )}
      </div>
    </div>
  );
}
