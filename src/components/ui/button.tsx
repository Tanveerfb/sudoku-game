import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/cn"

/**
 * Buttons — A · Moss slab (design-system.md → Component kit). The primary is flat moss with
 * ink text, the one filled thing on a screen; the rest of the family is outline, text, ghost
 * (header icons), hint (dashed moss) and toggle (moss when pressed). Behaviour is Base UI's.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent font-sans whitespace-nowrap transition-[background-color,filter,color,transform] outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-moss active:not-disabled:translate-y-px disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none motion-reduce:active:translate-y-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-moss font-semibold text-on-moss hover:brightness-110 active:brightness-90 focus-visible:outline-ink",
        outline:
          "border-line-strong bg-transparent font-medium text-ink hover:bg-cell-peer",
        text: "bg-transparent px-3 font-medium text-ink underline decoration-line-strong underline-offset-6 hover:decoration-ink",
        ghost:
          "bg-transparent font-medium text-ink-muted hover:bg-cell-peer hover:text-ink",
        hint: "border-dashed border-moss bg-transparent font-medium text-moss hover:bg-cell-peer",
        toggle:
          "border-line-strong bg-transparent font-medium text-ink hover:bg-cell-peer aria-pressed:border-transparent aria-pressed:bg-moss aria-pressed:font-semibold aria-pressed:text-on-moss aria-pressed:hover:bg-moss aria-pressed:hover:brightness-110",
      },
      size: {
        default: "h-touch px-4 text-sm",
        lg: "h-12 px-5 text-base",
        icon: "size-touch",
      },
      width: {
        auto: "",
        full: "w-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      width: "auto",
    },
  }
)

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** Shows a quiet arc before the label and blocks presses while the action runs. */
    loading?: boolean
  }

function Button({
  className,
  variant = "default",
  size = "default",
  width = "auto",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size, width, className }))}
      {...props}
    >
      {loading && (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M12 3a9 9 0 1 1-9 9" />
        </svg>
      )}
      {children}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
