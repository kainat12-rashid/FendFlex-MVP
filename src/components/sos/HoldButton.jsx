import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Press-and-hold SOS button. Calls onComplete after `seconds` of continuous holding.
 * Works with mouse, touch and keyboard (hold Space or Enter).
 */
export default function HoldButton({
  seconds = 2,
  onComplete,
  disabled = false,
  label = 'SOS',
  sublabel = 'Hold to trigger',
  tone = 'alert',
  size = 224,
}) {
  const [progress, setProgress] = useState(0)
  const [holding, setHolding] = useState(false)
  const frame = useRef(null)
  const startedAt = useRef(0)
  const done = useRef(false)

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current)
    setHolding(false)
    setProgress(0)
    done.current = false
  }, [])

  const tick = useCallback(() => {
    const elapsed = (performance.now() - startedAt.current) / 1000
    const p = Math.min(1, elapsed / seconds)
    setProgress(p)
    if (p >= 1) {
      if (!done.current) {
        done.current = true
        if (navigator.vibrate) navigator.vibrate(200)
        onComplete()
      }
      setHolding(false)
      setProgress(0)
      return
    }
    frame.current = requestAnimationFrame(tick)
  }, [seconds, onComplete])

  const start = useCallback(() => {
    if (disabled || holding) return
    done.current = false
    startedAt.current = performance.now()
    setHolding(true)
    frame.current = requestAnimationFrame(tick)
  }, [disabled, holding, tick])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const R = 92
  const C = 2 * Math.PI * R
  const color = tone === 'neon' ? '#22d3ee' : '#ff4d6d'

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        disabled={disabled}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId)
          start()
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onPointerLeave={stop}
        onKeyDown={(e) => {
          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
            e.preventDefault()
            start()
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ' || e.key === 'Enter') stop()
        }}
        onContextMenu={(e) => e.preventDefault()}
        aria-label={`${label}. ${sublabel}. Hold for ${seconds} seconds.`}
        style={{ width: size, height: size }}
        className="relative grid select-none place-items-center rounded-full outline-offset-4 touch-none disabled:cursor-not-allowed disabled:opacity-40"
      >
        {holding && (
          <span
            className="pulse-ring absolute inset-4 rounded-full"
            style={{ backgroundColor: `${color}33` }}
          />
        )}
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(154,165,181,0.18)" strokeWidth="6" />
          <circle
            cx="100"
            cy="100"
            r={R}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
          />
        </svg>
        <span
          className={`relative grid place-items-center rounded-full border-2 transition-transform ${
            holding ? 'scale-95' : ''
          }`}
          style={{
            width: size * 0.714,
            height: size * 0.714,
            borderColor: color,
            background: `radial-gradient(circle at 35% 30%, ${color}55, #0b1426 70%)`,
            boxShadow: `0 0 30px ${color}40`,
          }}
        >
          <span className="text-center">
            <span
              className="block font-bold tracking-widest text-silver-100"
              style={{ fontSize: Math.round(size * 0.18) }}
            >
              {label}
            </span>
            <span className="mt-1 block text-[10px] uppercase tracking-[0.14em] text-silver-300">
              {holding ? `${Math.max(0, seconds - progress * seconds).toFixed(1)} s` : sublabel}
            </span>
          </span>
        </span>
      </button>
    </div>
  )
}
