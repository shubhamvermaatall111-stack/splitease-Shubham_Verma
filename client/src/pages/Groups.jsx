import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, Trash2, X } from 'lucide-react';
import { PageHeader } from '../components/PageHeader.jsx';
import {
  Button,
  Input,
  Field,
  Modal,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  PageLoader,
  InlineError,
  Avatar,
} from '../components/ui/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { api, unwrap } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

const MIN_MEMBERS = 2;
const MAX_MEMBERS = 6;

const emptyForm = () => ({ name: '', members: [] });

export default function Groups() {
  const navigate = useNavigate();
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => unwrap(api.get('/groups')), []);
  const groups = data?.groups || [];

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [memberDraft, setMemberDraft] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setForm(emptyForm());
    setMemberDraft('');
    setFormError('');
    setModalOpen(true);
  };

  const addMember = () => {
    const name = memberDraft.trim();
    if (!name) return;
    if (form.members.length >= MAX_MEMBERS) {
      setFormError(`A group can have at most ${MAX_MEMBERS} members.`);
      return;
    }
    if (form.members.some((member) => member.toLowerCase() === name.toLowerCase())) {
      setFormError('That member has already been added.');
      return;
    }
    setForm((prev) => ({ ...prev, members: [...prev.members, name] }));
    setMemberDraft('');
    setFormError('');
  };

  const removeMember = (name) => {
    setForm((prev) => ({ ...prev, members: prev.members.filter((member) => member !== name) }));
  };

  const onMemberKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addMember();
    }
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return setFormError('Give your group a name.');
    if (form.members.length < MIN_MEMBERS) return setFormError('Add at least 2 members.');
    if (form.members.length > MAX_MEMBERS) {
      return setFormError(`A group can have at most ${MAX_MEMBERS} members.`);
    }

    setSaving(true);
    setFormError('');
    try {
      unwrap(await api.post('/groups', { name: form.name.trim(), members: form.members }));
      toast.success('Group created.');
      await reload();
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!removing) return;
    setDeleting(true);
    try {
      await api.delete(`/groups/${removing._id}`);
      toast.success('Group deleted.');
      await reload();
      setRemoving(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader label="Loading groups…" />;
  if (error) {
    return (
      <div className="animate-fade-in">
        <PageHeader title="Groups" />
        <ErrorState title="Could not load groups" message={error.message} onRetry={reload} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Groups"
        subtitle="Organise friends into groups and track their shared expenses."
        actions={
          <Button leftIcon={Plus} onClick={openCreate}>
            Create group
          </Button>
        }
      />

      {groups.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No groups yet"
          description="Create a group of 2–6 friends to start tracking shared expenses."
          action={
            <Button leftIcon={Plus} onClick={openCreate}>
              Create group
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {groups.map((group) => (
            <div
              key={group._id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/app/groups/${group._id}/expenses`)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  navigate(`/app/groups/${group._id}/expenses`);
                }
              }}
              className="surface group/card flex cursor-pointer flex-col p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-festive-50 text-festive-500">
                    <Users className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-base font-bold text-ink-900">
                      {group.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-ink-400">
                      {group.members.length}{' '}
                      {group.members.length === 1 ? 'member' : 'members'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-icon -mr-1 -mt-1 shrink-0 hover:bg-danger-50 hover:text-danger-600"
                  onClick={(event) => {
                    event.stopPropagation();
                    setRemoving(group);
                  }}
                  onKeyDown={(event) => event.stopPropagation()}
                  aria-label={`Delete ${group.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-brand-50 pt-4">
                {group.members.map((member) => (
                  <span key={member} className="chip bg-brand-50 text-brand-600">
                    <Avatar name={member} size="xs" className="h-4 w-4 text-[8px]" />
                    {member}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create a group"
        description="Name your group and add between 2 and 6 members."
      >
        <form id="group-form" onSubmit={onSubmit} noValidate>
          {formError && <InlineError message={formError} className="mb-4" />}

          <div className="space-y-5">
            <Input
              name="name"
              label="Group name"
              placeholder="e.g. Goa Trip"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              required
              autoFocus
            />

            <Field
              label={`Members (${form.members.length}/${MAX_MEMBERS})`}
              hint="Add the people who will share this group's expenses."
            >
              <div className="mt-1 flex gap-2">
                <input
                  className="input"
                  placeholder="e.g. Aarav Verma"
                  value={memberDraft}
                  onChange={(event) => setMemberDraft(event.target.value)}
                  onKeyDown={onMemberKeyDown}
                />
                <Button
                  variant="secondary"
                  onClick={addMember}
                  disabled={!memberDraft.trim() || form.members.length >= MAX_MEMBERS}
                >
                  Add member
                </Button>
              </div>

              {form.members.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {form.members.map((member) => (
                    <span key={member} className="chip bg-brand-100 text-brand-700">
                      <Avatar name={member} size="xs" className="h-4 w-4 text-[8px]" />
                      {member}
                      <button
                        type="button"
                        onClick={() => removeMember(member)}
                        className="rounded-full text-brand-500 transition-colors hover:text-danger-600"
                        aria-label={`Remove ${member}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </Field>
          </div>
        </form>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="group-form" loading={saving}>
            Create group
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={onDelete}
        loading={deleting}
        title={`Delete “${removing?.name}”?`}
        description="This removes the group and all of its expenses. This cannot be undone."
        confirmLabel="Delete group"
      />
    </div>
  );
}
