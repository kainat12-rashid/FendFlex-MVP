import { useState } from 'react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'
import Badge from '../components/ui/Badge'
import { Field, TextInput } from '../components/ui/Field'
import { useApp } from '../context/AppContext'
import { MAX_CONTACTS } from '../data/constants'
import { isValidEmail, isValidPhone } from '../utils/format'

const EMPTY = { name: '', relationship: '', phone: '', email: '' }

function validateContact(form) {
  const errors = {}
  const name = form.name.trim()
  const relationship = form.relationship.trim()
  if (name.length < 2) errors.name = 'Enter a name of at least 2 characters.'
  else if (name.length > 60) errors.name = 'Name must be 60 characters or fewer.'
  if (relationship.length < 2) errors.relationship = 'Enter the relationship, e.g. Parent or Friend.'
  else if (relationship.length > 40) errors.relationship = 'Relationship must be 40 characters or fewer.'
  if (!form.phone.trim()) errors.phone = 'Phone number is required.'
  else if (!isValidPhone(form.phone)) errors.phone = 'Use 7 to 15 digits. Spaces, dashes, brackets and a leading + are allowed.'
  if (form.email.trim() && !isValidEmail(form.email)) errors.email = 'Enter a valid email or leave it empty.'
  return errors
}

function ContactForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((errs) => ({ ...errs, [key]: undefined }))
  }

  function submit(e) {
    e.preventDefault()
    const next = validateContact(form)
    setErrors(next)
    if (Object.keys(next).length > 0) return
    const res = onSubmit({
      name: form.name.trim(),
      relationship: form.relationship.trim(),
      phone: form.phone.trim().replace(/\s+/g, ' '),
      email: form.email.trim(),
    })
    // Errors from the data layer (e.g. duplicate phone) are shown on the phone field.
    if (res && !res.ok) setErrors({ phone: res.error })
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Full name" error={errors.name}>
        <TextInput value={form.name} onChange={set('name')} placeholder="e.g. Sam Morgan" maxLength={60} autoFocus aria-invalid={Boolean(errors.name)} />
      </Field>
      <Field label="Relationship" error={errors.relationship}>
        <TextInput value={form.relationship} onChange={set('relationship')} placeholder="Parent, friend, roommate" maxLength={40} aria-invalid={Boolean(errors.relationship)} />
      </Field>
      <Field label="Phone" error={errors.phone} hint="Use a fake number for demos. No SMS is ever sent.">
        <TextInput value={form.phone} onChange={set('phone')} placeholder="+1 555 0100" inputMode="tel" maxLength={22} aria-invalid={Boolean(errors.phone)} />
      </Field>
      <Field label="Email (optional)" error={errors.email}>
        <TextInput value={form.email} onChange={set('email')} placeholder="name@example.com" inputMode="email" maxLength={80} aria-invalid={Boolean(errors.email)} />
      </Field>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          Save contact
        </Button>
      </div>
    </form>
  )
}

export default function Contacts() {
  const { contacts, addContact, updateContact, removeContact, moveContact } = useApp()
  const [editing, setEditing] = useState(null) // null | 'new' | contact
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [notice, setNotice] = useState('')

  const sorted = [...contacts].sort((a, b) => a.priority - b.priority)
  const full = contacts.length >= MAX_CONTACTS

  function handleSubmit(data) {
    const res = editing === 'new' ? addContact(data) : updateContact(editing.id, data)
    if (!res.ok) return res // keep the form open and show the error
    setNotice(`${data.name} was ${editing === 'new' ? 'added' : 'updated'}.`)
    setEditing(null)
    return res
  }

  return (
    <div>
      <PageHeader
        title="Emergency Contacts"
        subtitle="People who would receive a simulated message when you raise an alert. Order sets who is notified first."
        actions={
          <Button variant="primary" onClick={() => setEditing('new')} disabled={full}>
            <Icon name="plus" /> Add contact
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Badge tone={full ? 'warn' : 'neon'}>
          {contacts.length} / {MAX_CONTACTS} contacts
        </Badge>
        <span className="text-xs text-silver-500">Messages are simulated. No real SMS is sent to these numbers.</span>
      </div>

      {notice && (
        <div role="status" className="mb-4 rounded-xl border border-ok/40 bg-ok/10 px-4 py-3 text-sm text-ok">
          {notice}
        </div>
      )}

      {sorted.length === 0 ? (
        <EmptyState
          title="No emergency contacts yet"
          message="Add at least one person so the simulated alert has someone to notify."
          action={
            <Button variant="primary" onClick={() => setEditing('new')}>
              <Icon name="plus" /> Add your first contact
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {sorted.map((c, i) => (
            <li key={c.id} className="fade-up">
              <Card className="h-full">
                <div className="flex items-start gap-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-neon/40 bg-ink-900 text-lg font-semibold text-neon">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-semibold text-silver-100">{c.name}</p>
                      <Badge tone="silver">#{c.priority}</Badge>
                    </div>
                    <p className="text-xs text-silver-500">{c.relationship}</p>
                    <div className="mt-3 space-y-1.5 text-sm text-silver-300">
                      <p className="flex items-center gap-2">
                        <Icon name="phone" className="h-4 w-4 text-silver-500" /> {c.phone}
                      </p>
                      {c.email && (
                        <p className="flex items-center gap-2 break-all">
                          <Icon name="mail" className="h-4 w-4 shrink-0 text-silver-500" /> {c.email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-ink-600/70 pt-3">
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => moveContact(c.id, -1)} disabled={i === 0} aria-label={`Move ${c.name} up`}>
                      <Icon name="arrowUp" className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => moveContact(c.id, 1)} disabled={i === sorted.length - 1} aria-label={`Move ${c.name} down`}>
                      <Icon name="arrowDown" className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setEditing(c)}>
                      <Icon name="edit" className="h-4 w-4" /> Edit
                    </Button>
                    <Button variant="ghost" size="sm" className="hover:text-alert" onClick={() => setConfirmDelete(c)}>
                      <Icon name="trash" className="h-4 w-4" /> Remove
                    </Button>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add contact' : 'Edit contact'}>
        {editing && (
          <ContactForm
            initial={editing === 'new' ? EMPTY : { ...EMPTY, ...editing }}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal open={Boolean(confirmDelete)} onClose={() => setConfirmDelete(null)} title="Remove contact?">
        <p className="text-sm text-silver-300">
          {confirmDelete?.name} will no longer receive simulated alert messages.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmDelete(null)}>
            Keep
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              removeContact(confirmDelete.id)
              setNotice(`${confirmDelete.name} was removed.`)
              setConfirmDelete(null)
            }}
          >
            Remove
          </Button>
        </div>
      </Modal>
    </div>
  )
}
