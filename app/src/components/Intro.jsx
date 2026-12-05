import { useCallback, useEffect, useRef, useState } from 'react'
import { Timer } from 'lucide-react'

const STORAGE_KEY = 'pps_intro_seen'
const WORD = 'PayPerSecond'
const RING_R = 46
const RING_C = 2 * Math.PI * RING_R

function shouldShowIntro() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
  try {
    if (window.sessionStorage.getItem(STORAGE_KEY) === '1') return false
  } catch {
    // sessionStorage erişimi kapalıysa açılışı bir kez göster
  }
  return true
}

function markIntroSeen() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // sessizce geç
  }
}

export default function Intro() {
  const [visible, setVisible] = useState(shouldShowIntro)
  const [exiting, setExiting] = useState(false)
  const [fastExit, setFastExit] = useState(false)
  const [secStep, setSecStep] = useState(0)
  const dismissedRef = useRef(false)

  const dismiss = useCallback((immediate = false) => {
    if (dismissedRef.current) return
    dismissedRef.current = true
    markIntroSeen()
    if (immediate) setFastExit(true)
    setExiting(true)
  }, [])

  useEffect(() => {
    if (!visible) return

    const markTimer = window.setTimeout(markIntroSeen, 80)
    const t1 = window.setTimeout(() => setSecStep(1), 400)
    const t2 = window.setTimeout(() => setSecStep(2), 820)
    const exitTimer = window.setTimeout(() => dismiss(false), 1260)

    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      dismiss(true)
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.clearTimeout(markTimer)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(exitTimer)
      window.removeEventListener('keydown', onKey)
    }
  }, [visible, dismiss])

  useEffect(() => {
    if (!exiting) return
    const unmountTimer = window.setTimeout(() => setVisible(false), fastExit ? 260 : 420)
    return () => window.clearTimeout(unmountTimer)
  }, [exiting, fastExit])

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="PayPerSecond açılış animasyonu"
      onClick={() => dismiss(true)}
      className={`intro-curtain fixed inset-0 z-[100] flex cursor-pointer select-none flex-col items-center justify-center overflow-hidden bg-ink px-6 overscroll-contain ${
        exiting ? (fastExit ? 'intro-curtain-exit-fast' : 'intro-curtain-exit') : ''
      }`}
    >
      <div aria-hidden="true" className="intro-wash pointer-events-none absolute h-[340px] w-[340px] rounded-full sm:h-[440px] sm:w-[440px]" />

      <div className="relative flex flex-col items-center">
        <div className="intro-logo-in relative grid h-24 w-24 place-items-center sm:h-28 sm:w-28">
          <svg
            viewBox="0 0 104 104"
            className="absolute inset-0 h-full w-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="52"
              cy="52"
              r={RING_R}
              fill="none"
              stroke="rgba(232,234,230,0.08)"
              strokeWidth="2"
            />
            <circle
              cx="52"
              cy="52"
              r={RING_R}
              fill="none"
              stroke="rgba(184,224,90,0.28)"
              strokeWidth="1"
              strokeDasharray="2 7.6"
            />
            <circle
              cx="52"
              cy="52"
              r={RING_R}
              fill="none"
              stroke="#B8E05A"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={RING_C}
              strokeDashoffset={RING_C}
              className="intro-ring-fill"
              style={{ '--ring-c': RING_C }}
            />
          </svg>

          <span aria-hidden="true" className="intro-ring-orbit pointer-events-none absolute inset-0">
            <span className="absolute left-1/2 top-[5.77%] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
          </span>

          <div className="grid h-14 w-14 place-items-center rounded-xl bg-accent text-black sm:h-16 sm:w-16">
            <Timer className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={2.4} />
          </div>
        </div>

        <div
          className="mt-6 flex items-baseline text-3xl font-semibold tracking-[-0.03em] sm:text-5xl"
          aria-label={WORD}
        >
          {WORD.split('').map((ch, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className={`intro-letter inline-block ${idx >= 6 ? 'text-accent' : 'text-paper'}`}
              style={{ animationDelay: `${140 + idx * 30}ms` }}
            >
              {ch}
            </span>
          ))}
        </div>

        <div className="intro-sub mt-2 text-xs text-mute sm:text-sm">
          Abonelik Katili · Monad Testnet
        </div>

        <div className="intro-counter-in mt-6 inline-flex items-center gap-2.5 rounded-lg bg-white/[0.04] px-4 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-accent live-dot" />
          <span className="mono flex items-baseline text-sm font-medium text-paper sm:text-base">
            <span>0</span>
            <span className="intro-digit-slot inline-block h-[1.25em] overflow-hidden align-bottom leading-[1.25em]">
              <span
                className="intro-digit-strip flex flex-col"
                style={{ transform: `translate3d(0, -${secStep * 1.25}em, 0)` }}
              >
                <span className="h-[1.25em] leading-[1.25em] text-accent">0</span>
                <span className="h-[1.25em] leading-[1.25em] text-accent">1</span>
                <span className="h-[1.25em] leading-[1.25em] text-accent">2</span>
              </span>
            </span>
            <span className="ml-1.5 font-sans text-xs font-normal text-mute">sn</span>
          </span>
          <span className="text-[11px] text-mute">· saniye başı</span>
        </div>
      </div>

      <div className="intro-hint pointer-events-none absolute bottom-6 text-[11px] text-mute sm:bottom-8">
        Geçmek için tıkla veya bir tuşa bas
      </div>
    </div>
  )
}
