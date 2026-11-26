const inputClass =
  'w-full rounded-xl border border-ink-500 bg-ink-900/80 px-3.5 py-2.5 text-sm text-silver-100 placeholder:text-silver-500 focus:border-neon focus:outline-none focus:ring-1 focus:ring-neon/60'

export function Field({ label, hint, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-silver-400">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-silver-500">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-alert">{error}</span>}
    </label>
  )
}

export function TextInput(props) {
  return <input className={inputClass} {...props} />
}

export function Select({ children, ...props }) {
  return (
    <select className={inputClass} {...props}>
      {children}
    </select>
  )
}

export function TextArea(props) {
  return <textarea className={`${inputClass} resize-none`} rows={3} {...props} />
}

export function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-silver-100">{label}</p>
        {description && <p className="text-xs text-silver-500">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${
          checked ? 'border-neon bg-neon/30' : 'border-ink-500 bg-ink-700'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4.5 w-4.5 rounded-full transition-all ${
            checked ? 'left-5.5 bg-neon' : 'left-0.5 bg-silver-400'
          }`}
        />
      </button>
    </div>
  )
}
