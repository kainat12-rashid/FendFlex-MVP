export default function EmptyState({ title, message, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink-500 px-6 py-10 text-center">
      <p className="text-sm font-medium text-silver-300">{title}</p>
      {message && <p className="mx-auto mt-1 max-w-sm text-xs text-silver-500">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
