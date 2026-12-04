"use client"

import { Toaster as Sonner, toast } from "sonner"
import { XIcon } from "lucide-react"
import { BrushStroke } from "@/components/brush-stroke"
import { cn } from "@/lib/cn"

/**
 * Toasts — B · Paper slip (design-system.md → Component kit): a square-cornered slip from
 * under the header edge, an icon and a short brush stroke in the message's colour, the solve
 * message in the serif. `sonner` places, times and announces them.
 */
export type SlipKind = "mistake" | "solved" | "hint"

const SLIP_COLOUR: Record<SlipKind, string> = {
  mistake: "text-wrong",
  solved: "text-moss",
  hint: "text-ink-muted",
}

function SlipIcon({ kind }: { kind: SlipKind }) {
  const common = {
    "aria-hidden": true,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    className: "size-5",
  }
  if (kind === "mistake") {
    return (
      <svg {...common} strokeWidth="1.8">
        <circle cx="12" cy="12" r="9" />
        <path d="M9 9l6 6M15 9l-6 6" />
      </svg>
    )
  }
  if (kind === "solved") {
    return (
      <svg {...common} strokeWidth="1.6">
        <circle cx="12" cy="12" r="9.5" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    )
  }
  return (
    <svg {...common} strokeWidth="1.8">
      <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z" />
    </svg>
  )
}

function PaperSlip({
  id,
  kind,
  message,
  detail,
}: {
  id: string | number
  kind: SlipKind
  message: string
  detail?: string
}) {
  return (
    <div className="flex w-[min(24rem,calc(100vw-2rem))] items-start gap-3 rounded-b-md bg-surface px-4 py-3.5 text-ink shadow-lift">
      <span className={cn("mt-px flex size-5.5 flex-none items-center justify-center", SLIP_COLOUR[kind])}>
        <SlipIcon kind={kind} />
      </span>
      <div className="flex flex-1 flex-col gap-0.5">
        <p className={cn("text-base leading-snug font-medium", kind === "solved" && "font-display")}>
          {message}
        </p>
        {detail && <p className="text-sm text-ink-muted">{detail}</p>}
        <BrushStroke variant="slip" width={2.5} className={cn("mt-1 h-1.5 w-36", SLIP_COLOUR[kind])} />
      </div>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => toast.dismiss(id)}
        className="-m-2.5 flex size-touch flex-none items-center justify-center rounded-lg text-ink-muted outline-none hover:text-ink focus-visible:outline-2 focus-visible:outline-moss"
      >
        <XIcon aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}

/** Shows a paper slip. The Activity log keeps its own copy (activity-store). */
export function showSlip(kind: SlipKind, message: string, detail?: string) {
  toast.custom((id) => <PaperSlip id={id} kind={kind} message={message} detail={detail} />)
}

export function Toaster() {
  return (
    <Sonner
      position="top-center"
      offset={56}
      mobileOffset={56}
      gap={8}
      toastOptions={{ unstyled: true }}
    />
  )
}
