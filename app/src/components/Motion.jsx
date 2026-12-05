import { memo, useState } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { useCountUp, useDocumentVisibilityPause, usePauseOffscreen, useReducedMotion } from '../lib/motion'

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

export const AmbientBackground = memo(function AmbientBackground() {
  useDocumentVisibilityPause()
  return null
})

export function AnimPauseBox({ as = 'div', className = '', style, children }) {
  const ref = usePauseOffscreen()
  const Tag = as
  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  )
}

export const HeroSecondWord = memo(function HeroSecondWord() {
  return <span className="text-accent">saniye</span>
})

export const RollingNumber = memo(function RollingNumber({ value, suffix = '', className = '' }) {
  const reduced = useReducedMotion()
  const str = String(value ?? '')

  if (reduced) {
    return (
      <span className={`mono inline-flex items-baseline ${className}`}>
        <span>{str}</span>
        {suffix && <span className="ml-1.5 font-sans text-[0.68em] font-normal text-mute">{suffix}</span>}
      </span>
    )
  }

  const chars = str.split('')
  const len = chars.length

  return (
    <span className={`mono inline-flex items-baseline ${className}`} aria-label={`${str}${suffix ? ` ${suffix}` : ''}`}>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {chars.map((ch, idx) => {
          const posKey = `p-${len - 1 - idx}`
          if (ch >= '0' && ch <= '9') {
            const d = Number(ch)
            return (
              <span key={posKey} className="roll-slot">
                <span className="roll-strip" style={{ transform: `translate3d(0, -${d * 1.2}em, 0)` }}>
                  {DIGITS.map((digit) => (
                    <span key={digit} className="roll-digit">
                      {digit}
                    </span>
                  ))}
                </span>
              </span>
            )
          }
          return (
            <span key={posKey} className="inline-block">
              {ch}
            </span>
          )
        })}
      </span>
      {suffix && <span className="ml-1.5 font-sans text-[0.68em] font-normal text-mute">{suffix}</span>}
    </span>
  )
})

export function CountUpText({ target, format, duration = 760 }) {
  const animated = useCountUp(target, duration)
  return <>{format ? format(animated) : String(animated)}</>
}

export function SplitRefundBar({ cost, refund }) {
  const total = cost + refund
  const rawSpentPct = total > 0n ? Number((cost * 10000n) / total) / 100 : 0
  const rawRefundPct = total > 0n ? Math.max(0, 100 - rawSpentPct) : 0
  const spentWidth = cost > 0n ? (refund > 0n ? Math.max(5, Math.min(95, rawSpentPct)) : 100) : 0
  const refundWidth = refund > 0n ? (cost > 0n ? 100 - spentWidth : 100) : 0
  const hasRefund = refund > 0n

  return (
    <div className="relative bg-white/[0.025] px-4 py-3.5 sm:px-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        <div className="flex items-center gap-1.5 text-mute">
          <span className="h-2 w-2 rounded-[2px] bg-white/30" />
          <span>Harcanan</span>
          <span className="mono text-paper">%{rawSpentPct < 0.1 && cost > 0n ? '<0.1' : rawSpentPct.toFixed(1)}</span>
        </div>
        <div className="flex items-center gap-1.5 text-accent">
          <span className="h-2 w-2 rounded-[2px] bg-accent" />
          <span>Cüzdana iade</span>
          <span className="mono font-medium">%{rawRefundPct > 99.9 && cost > 0n ? '>99.9' : rawRefundPct.toFixed(1)}</span>
          {hasRefund && (
            <span className="inline-flex items-center gap-0.5 text-[11px] text-accent/90">
              <ArrowUpRight className="h-3 w-3" />Bakiye
            </span>
          )}
        </div>
      </div>

      <div className="relative flex h-2 w-full items-center">
        {spentWidth > 0 && (
          <div
            className="split-bar-spent h-full rounded-l-[3px] rounded-r-[2px] bg-white/30"
            style={{ width: `${spentWidth}%` }}
          />
        )}
        {spentWidth > 0 && refundWidth > 0 && (
          <div aria-hidden="true" className="split-gap shrink-0" />
        )}
        {refundWidth > 0 && (
          <div
            className="split-bar-refund relative h-full flex-1 overflow-hidden rounded-r-[3px] rounded-l-[2px] bg-accent"
            style={{ width: `${refundWidth}%` }}
          />
        )}
      </div>
    </div>
  )
}

export function RefundUpwardFlare({ active }) {
  if (!active) return null
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-2 right-4 z-20 h-0 w-28 sm:right-10 sm:w-40"
    >
      <span className="refund-flare-beam absolute bottom-0 right-5 h-28 w-12 rounded-full" />
      <span className="refund-spark refund-spark-1 absolute bottom-0 right-8 h-1.5 w-1.5 rounded-full bg-accent" />
      <span className="refund-spark refund-spark-2 absolute bottom-0 right-16 h-1 w-1 rounded-full bg-accent" />
      <span className="refund-spark refund-spark-3 absolute bottom-0 right-3 h-1.5 w-1.5 rounded-full bg-paper" />
    </div>
  )
}

export function CopyHashButton({ hash }) {
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(hash)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard izin reddi */
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label="İşlem özetini kopyala"
      className={`btn-press inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium ${
        copied
          ? 'bg-accent/15 text-accent'
          : 'bg-white/[0.06] text-mute hover:bg-white/[0.1] hover:text-paper'
      }`}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? 'Kopyalandı' : 'Kopyala'}</span>
    </button>
  )
}

export function ShimmerServiceGrid() {
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="shimmer-card enter-up rounded-xl p-4"
          style={{ animationDelay: `${Math.min(i * 60, 600)}ms` }}
        >
          <div className="mb-3 flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 rounded-lg bg-white/[0.05]" />
            <div className="h-4 w-32 rounded bg-white/[0.06]" />
          </div>
          <div className="mb-3 h-4 w-28 rounded bg-accent/15" />
          <div className="aspect-[5/2] rounded-lg bg-white/[0.04]" />
          <div className="mt-3 h-9 w-full rounded-lg bg-white/[0.05]" />
        </div>
      ))}
    </>
  )
}

export function ShimmerStats() {
  return (
    <div className="shimmer-card mt-4 h-4 w-72 max-w-full rounded bg-white/[0.04]" />
  )
}
