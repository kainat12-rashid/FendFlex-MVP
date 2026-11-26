import Modal from '../ui/Modal'
import Button from '../ui/Button'

export default function SosConfirmModal({ pending, busy, onConfirm, onCancel }) {
  return (
    <Modal open={Boolean(pending)} onClose={onCancel} title="Confirm demo SOS">
      {pending && (
        <div>
          <p className="text-sm text-silver-300">
            Create a demo alert from <span className="font-semibold text-silver-100">{pending.deviceName}</span> (
            {pending.source === 'voice_code' ? 'voice code' : 'SOS button'})?
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-silver-400">
            <li>Your browser may ask for location permission. If you allow it, your real coordinates are saved in this browser only.</li>
            <li>If location is blocked or unavailable, a clearly labelled demo location is used instead.</li>
            <li>No SMS is sent. Police and emergency services are not notified.</li>
          </ul>
          {busy && (
            <p role="status" className="mt-4 text-sm text-neon">
              Requesting location. Answer the browser prompt if one appears.
            </p>
          )}
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="ghost" onClick={onCancel} disabled={busy}>
              Cancel
            </Button>
            <Button variant="danger" onClick={onConfirm} disabled={busy} autoFocus>
              {busy ? 'Creating...' : 'Create demo alert'}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
