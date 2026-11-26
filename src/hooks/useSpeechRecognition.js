import { useCallback, useEffect, useRef, useState } from 'react'

const ERRORS = {
  'not-allowed': 'Microphone permission was denied. Use the typed phrase instead.',
  'service-not-allowed': 'Speech recognition is blocked in this browser. Use the typed phrase instead.',
  'no-speech': 'No speech was heard. Try again or type the phrase.',
  'audio-capture': 'No microphone was found. Use the typed phrase instead.',
  network: 'The browser speech service is unavailable. Use the typed phrase instead.',
}

/**
 * Thin wrapper around the browser Web Speech API (mainly Chrome and Edge).
 * Used only for the simulated voice-code concept. One phrase per listen.
 */
export function useSpeechRecognition() {
  const Ctor = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState('')
  const [error, setError] = useState('')
  const recRef = useRef(null)

  useEffect(() => () => recRef.current?.abort(), [])

  const listen = useCallback(
    (onResult) => {
      if (!Ctor || recRef.current) return
      const rec = new Ctor()
      rec.lang = navigator.language || 'en-US'
      rec.interimResults = false
      rec.continuous = false
      rec.maxAlternatives = 3
      rec.onresult = (e) => {
        const alternatives = Array.from(e.results[0] || [], (r) => r.transcript)
        setHeard(alternatives[0] || '')
        onResult(alternatives)
      }
      rec.onerror = (e) => {
        if (e.error === 'aborted') return
        setError(ERRORS[e.error] || `Speech recognition error (${e.error}). Use the typed phrase instead.`)
      }
      rec.onend = () => {
        recRef.current = null
        setListening(false)
      }
      setHeard('')
      setError('')
      recRef.current = rec
      try {
        rec.start()
        setListening(true)
      } catch {
        recRef.current = null
        setError('Could not start speech recognition. Use the typed phrase instead.')
      }
    },
    [Ctor],
  )

  const stop = useCallback(() => recRef.current?.stop(), [])

  return { supported: Boolean(Ctor), listening, heard, error, listen, stop }
}
