import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  UserPlus,
  Pencil,
  Trash2,
  Crown,
  Mail,
  Link2,
  Users,
  Search,
} from 'lucide-react';
import clsx from 'clsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { PartyTabs } from '../components/PartyTabs.jsx';
import {
  Button,
  Badge,
  Avatar,
  Modal,
  ConfirmDialog,
  Input,
  Select,
  Field,
  EmptyState,
  ErrorState,
  PageLoader,
  InlineError,
} from '../components/ui/index.js';
import { useParty } from '../hooks/useParty.js';
import { api, unwrap } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { AVATAR_COLORS, PARTICIPANT_STATUS_META } from '../lib/constants.js';

const STATUS_OPTIONS = ['invited', 'confirmed', 'declined'];
const EMPTY_FORM = { name: '', email: '', status: 'invited', avatarColor: 'lavender' };

export default function Participants() {
  const { partyId } = useParams();
  const toast = useToast();
  const { user } = useAuth();
  const { party, participants, loading, error, reload } = useParty(partyId);

  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const isHost = Boolean(party && user && String(party.createdBy) === String(user._id));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return participants;
    return participants.filter(
      (p) => p.name.toLowerCase().includes(q) || (p.email || '').toLowerCase().includes(q)
    );
  }, [participants, query]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (participant) => {
    setEditing(participant);
    setForm({
      name: participant.name,
      email: participant.email || '',
      status: participant.status,
      avatarColor: participant.avatarColor || 'lavender',
    });
    setFormError('');
    setModalOpen(true);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setFormError('A name is required.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        status: form.status,
        avatarColor: form.avatarColor,
      };
      if (editing) {
        await api.patch(`/parties/${partyId}/participants/${editing._id}`, payload);
        toast.success(`${payload.name} was updated.`);
      } else {
        unwrap(await api.post(`/parties/${partyId}/participants`, payload));
        toast.success(`${payload.name} was added to the party.`);
      }
      await reload();
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onRemove = async () => {
    if (!removing) return;
    setDeleting(true);
    try {
      await api.delete(`/parties/${partyId}/participants/${removing._id}`);
      toast.success('Participant removed.');
      await reload();
      setRemoving(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader label="Loading participants…" />;
  if (error) {
    return (
      <div className="animate-fade-in">
        <PageHeader backTo="/app" backLabel="Back to dashboard" title="Participants" />
        <ErrorState title="Could not load participants" message={error.message} onRetry={reload} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        backTo="/app"
        backLabel="Back to dashboard"
        title="Participants"
        subtitle={party?.title}
        actions={
          <Button leftIcon={UserPlus} onClick={openCreate}>
            Add participant
          </Button>
        }
      />

      <PartyTabs partyId={partyId} />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            className="input pl-10"
            placeholder="Search participants…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <p className="text-sm text-ink-400">
          {participants.length} {participants.length === 1 ? 'person' : 'people'} in this party
        </p>
      </div>

      {participants.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No participants yet"
          description="Add the friends and family splitting this birthday party with you."
          action={
            <Button leftIcon={UserPlus} onClick={openCreate}>
              Add participant
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matches"
          description={`No participant matches “${query}”.`}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((participant) => {
            const status = PARTICIPANT_STATUS_META[participant.status] || PARTICIPANT_STATUS_META.invited;
            const isParticipantHost = participant.role === 'host';
            return (
              <div key={participant._id} className="surface group p-5">
                <div className="flex items-start gap-3">
                  <Avatar name={participant.name} color={participant.avatarColor} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate font-semibold text-ink-900">{participant.name}</h3>
                      {isParticipantHost && <Crown className="h-3.5 w-3.5 shrink-0 text-amber-500" />}
                    </div>
                    {participant.email ? (
                      <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-ink-400">
                        <Mail className="h-3 w-3 shrink-0" />
                        <span className="truncate">{participant.email}</span>
                      </p>
                    ) : (
                      <p className="mt-0.5 text-xs text-ink-300">No email added</p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <Badge tone={isParticipantHost ? 'amber' : 'ink'}>
                        {isParticipantHost ? 'Host' : 'Guest'}
                      </Badge>
                      <span className={clsx('chip', status.tone)}>{status.label}</span>
                      {participant.user && (
                        <span className="chip bg-brand-50 text-brand-600">
                          <Link2 className="h-3 w-3" />
                          Account
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-brand-50 pt-3">
                  <Button variant="ghost" size="sm" leftIcon={Pencil} onClick={() => openEdit(participant)}>
                    Edit
                  </Button>
                  {isHost && !isParticipantHost && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-danger-600 hover:bg-danger-50 hover:text-danger-700"
                      leftIcon={Trash2}
                      onClick={() => setRemoving(participant)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit participant' : 'Add a participant'}
        description={
          editing ? 'Update this participant’s details.' : 'Invite someone to share this party’s expenses.'
        }
      >
        <form id="participant-form" onSubmit={onSubmit} noValidate>
          {formError && <InlineError message={formError} className="mb-4" />}
          <div className="space-y-5">
            <Input
              name="name"
              label="Name"
              placeholder="e.g. Aarav Verma"
              value={form.name}
              onChange={(event) => setForm((p) => ({ ...p, name: event.target.value }))}
              required
              autoFocus
            />
            <Input
              name="email"
              type="email"
              label="Email (optional)"
              placeholder="friend@example.com"
              icon={Mail}
              hint="If they already use SplitEasy, their account will be linked automatically."
              value={form.email}
              onChange={(event) => setForm((p) => ({ ...p, email: event.target.value }))}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <Select
                name="status"
                label="Status"
                value={form.status}
                onChange={(event) => setForm((p) => ({ ...p, status: event.target.value }))}
              >
                {STATUS_OPTIONS.map((value) => (
                  <option key={value} value={value}>
                    {PARTICIPANT_STATUS_META[value].label}
                  </option>
                ))}
              </Select>
              <Field label="Avatar colour">
                <div className="flex flex-wrap gap-2 pt-1">
                  {AVATAR_COLORS.map((color) => (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, avatarColor: color.name }))}
                      className={clsx(
                        'h-8 w-8 rounded-full ring-offset-2 transition-transform hover:scale-110',
                        form.avatarColor === color.name && 'ring-2 ring-brand-500'
                      )}
                      style={{ backgroundColor: color.hex }}
                      aria-label={color.name}
                    />
                  ))}
                </div>
              </Field>
            </div>
          </div>
        </form>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="participant-form" loading={saving}>
            {editing ? 'Save changes' : 'Add participant'}
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={onRemove}
        loading={deleting}
        title={`Remove ${removing?.name}?`}
        description="They will no longer be part of this party. Participants linked to existing expenses cannot be removed."
        confirmLabel="Remove"
      />
    </div>
  );
}
