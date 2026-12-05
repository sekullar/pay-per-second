import { useEffect, useRef, useState } from 'react'

// Tek paylaşımlı IntersectionObserver: ekran dışındaki sürekli animasyonları durdurur
let sharedObserver = null
const observerCallbacks = new Map()

function getSharedObserver() {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return null
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const cb = observerCallbacks.get(entry.target)
          if (cb) cb(entry.isIntersecting)
        }
      },
      { rootMargin: '80px 0px', threshold: 0.01 }
    )
  }
  return sharedObserver
}

/**
 * Element viewport dışındayken `anim-paused` sınıfı ekleyerek
 * sürekli CSS animasyonlarını GPU/CPU yormadan durdurur.
 */
export function usePauseOffscreen() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    const io = getSharedObserver()
    if (!el || !io) return

    const onIntersect = (visible) => {
      el.classList.toggle('anim-paused', !visible)
    }
    observerCallbacks.set(el, onIntersect)
    io.observe(el)

    return () => {
      observerCallbacks.delete(el)
      io.unobserve(el)
      el.classList.remove('anim-paused')
    }
  }, [])

  return ref
}

/**
 * Tarayıcı sekmesi gizlendiğinde tüm sürekli arka plan/kart animasyonlarını duraklatır.
 */
export function useDocumentVisibilityPause() {
  useEffect(() => {
    if (typeof document === 'undefined') return
    const sync = () => {
      document.documentElement.classList.toggle('anim-paused', document.hidden)
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      document.documentElement.classList.remove('anim-paused')
    }
  }, [])
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e) => setReduced(e.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  return reduced
}

export function useCountUp(target, duration = 760) {
  const reduced = useReducedMotion()
  const isBig = typeof target === 'bigint'
  const [val, setVal] = useState(() => (reduced ? target : isBig ? 0n : 0))

  useEffect(() => {
    if (reduced) return
    let raf = 0
    const start = performance.now()
    const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = easeOutExpo(p)
      if (isBig) {
        const scaled = BigInt(Math.round(eased * 10000))
        setVal((target * scaled) / 10000n)
      } else {
        setVal(target * eased)
      }
      if (p < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        setVal(target)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, reduced, isBig])

  return reduced ? target : val
}

export function padDecimals(str, decimals = 7) {
  if (!str) return `0.${'0'.repeat(decimals)}`
  const [intPart, decPart = ''] = String(str).split('.')
  if (decimals <= 0) return intPart
  return `${intPart}.${decPart.slice(0, decimals).padEnd(decimals, '0')}`
}

export function getMeterTheme(pct, depleted) {
  if (depleted || pct >= 85) {
    return {
      level: 'critical',
      barBg: 'bg-crimson',
      tipBg: 'bg-[#f0938c]',
      remainingText: 'text-[#f0938c]',
      remainingBg: 'bg-crimson/10',
      panelClass: 'ring-1 ring-crimson/45',
      badgeColor: 'bg-crimson',
      dotColor: '#d95b52',
      label: 'Kritik seviye',
    }
  }
  if (pct >= 60) {
    return {
      level: 'warning',
      barBg: 'bg-[#d99b43]',
      tipBg: 'bg-[#f0c888]',
      remainingText: 'text-[#e8c282]',
      remainingBg: 'bg-[#d99b43]/10',
      panelClass: 'ring-1 ring-[#d99b43]/35',
      badgeColor: 'bg-[#d99b43]',
      dotColor: '#d99b43',
      label: 'Depozito azalıyor',
    }
  }
  return {
    level: 'healthy',
    barBg: 'bg-accent',
    tipBg: 'bg-paper',
    remainingText: 'text-paper',
    remainingBg: 'bg-white/[0.04]',
    panelClass: 'ring-1 ring-accent/25',
    badgeColor: 'bg-accent',
    dotColor: '#B8E05A',
    label: 'Aktif akış',
  }
}
