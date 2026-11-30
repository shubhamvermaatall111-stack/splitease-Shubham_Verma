import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  HandCoins,
  ArrowRight,
  CheckCircle2,
  Clock,
  Trash2,
  Plus,
  PartyPopper,
  Zap,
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
  Textarea,
  EmptyState,
  ErrorState,
  PageLoader,
  InlineError,
} from '../components/ui/index.js';
import { useParty } from '../hooks/useParty.js';
import { api, unwrap } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { SETTLEMENT_METHODS, CURRENCIES } from '../lib/constants.js';
import { formatMinor, formatDateTime, fromMinorUnits } from '../lib/format.js';

const emptyForm = () => ({
  fromParticipant: '',
  toParticipant: '',
  amount: '',
  method: 'upi',
  status: 'completed',
  note: '',
});

export default function Settlements() {
  const { partyId } = useParams();
  const toast = useToast();
  const { party, participants, settlements, transfers, loading, error, reload } = useParty(partyId);
  const currency = party?.currency || 'INR';

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const participantById = useMemo(
    () => new Map(participants.map((p) => [String(p._id), p])),
    [participants]
  );

  const nameOf = (id) => participantById.get(String(id))?.name || 'Unknown';

  const openRecord = (prefill) => {
    setForm({ ...emptyForm(), ...prefill });
    setFormError('');
    setModalOpen(true);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.fromParticipant) return setFormError('Choose who is paying.');
    if (!form.toParticipant) return setFormError('Choose who receives the payment.');
    if (form.fromParticipant === form.toParticipant) {
      return setFormError('A participant cannot settle with themselves.');
    }
    if (!(Number(form.amount) > 0)) return setFormError('Enter an amount greater than zero.');

    setSaving(true);
    setFormError('');
    try {
      unwrap(
        await api.post(`/parties/${partyId}/settlements`, {
          fromParticipant: form.fromParticipant,
          toParticipant: form.toParticipant,
          amountMinor: Math.round(Number(form.amount) * 10 ** (CURRENCIES[currency]?.exponent ?? 2)),
          method: form.method,
          status: form.status,
          note: form.note.trim(),
        })
      );
      toast.success('Settlement recorded.');
      await reload();
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const markComplete = async (settlement) => {
    setBusyId(settlement._id);
    try {
      await api.patch(`/parties/${partyId}/settlements/${settlement._id}`, { status: 'completed' });
      toast.success('Marked as completed.');
      await reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const onDelete = async () => {
    if (!removing) return;
    setDeleting(true);
    try {
      await api.delete(`/parties/${partyId}/settlements/${removing._id}`);
      toast.success('Settlement deleted.');
      await reload();
      setRemoving(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader label="Loading settlements…" />;
  if (error) {
    return (
      <div className="animate-fade-in">
        <PageHeader backTo="/app" backLabel="Back to dashboard" title="Settlements" />
        <ErrorState title="Could not load settlements" message={error.message} onRetry={reload} />
      </div>
    );
  }

  const currencyMeta = CURRENCIES[currency] || CURRENCIES.INR;

  return (
    <div className="animate-fade-in">
      <PageHeader
        backTo="/app"
        backLabel="Back to dashboard"
        title="Settlements"
        subtitle={party?.title}
        actions={
          <Button
            leftIcon={Plus}
            onClick={() => openRecord()}
            disabled={participants.length < 2}
          >
            Record settlement
          </Button>
        }
      />

      <PartyTabs partyId={partyId} />

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Suggested */}
        <div className="surface p-6 lg:col-span-2">
          <div className="flex items-center gap-2">
            <Zap className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
            <h2 className="font-display text-base font-bold text-ink-900">Suggested plan</h2>
          </div>
          <p className="mt-1 text-xs text-ink-400">
            The fewest transfers needed to settle everyone up.
          </p>

          {transfers.length === 0 ? (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-4 py-5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <p className="text-sm text-emerald-800">All settled up — nothing to do.</p>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {transfers.map((transfer, index) => (
                <li
                  key={`${transfer.from}-${transfer.to}-${index}`}
                  className="rounded-2xl border border-brand-100 bg-white/70 p-3"
                >
                  <div className="flex items-center gap-2">
                    <Avatar
                      name={nameOf(transfer.from)}
                      color={participantById.get(String(transfer.from))?.avatarColor}
                      size="sm"
                    />
                    <p className="flex min-w-0 flex-1 items-center gap-1.5 text-sm font-semibold text-ink-800">
                      <span className="truncate">{nameOf(transfer.from)}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-300" />
                      <span className="truncate">{nameOf(transfer.to)}</span>
                    </p>
                    <span className="font-display text-sm font-extrabold text-ink-900">
                      {formatMinor(transfer.amountMinor, currency)}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-end">
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={HandCoins}
                      onClick={() =>
                        openRecord({
                          fromParticipant: String(transfer.from),
                          toParticipant: String(transfer.to),
                          amount: String(fromMinorUnits(transfer.amountMinor, currency)),
                        })
                      }
                    >
                      Record this
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* History */}
        <div className="surface p-6 lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <HandCoins className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
              <h2 className="font-display text-base font-bold text-ink-900">Settlement history</h2>
            </div>
            <Badge tone="lavender">{settlements.length} recorded</Badge>
          </div>

          {settlements.length === 0 ? (
            <EmptyState
              icon={HandCoins}
              title="No settlements recorded"
              description={
                transfers.length
                  ? 'Use the suggested plan on the left to settle up, or record a payment manually.'
                  : 'Once balances exist, settle up with your friends and log it here.'
              }
              className="mt-4"
            />
          ) : (
            <ul className="mt-4 divide-y divide-brand-50">
              {settlements.map((settlement) => {
                const completed = settlement.status === 'completed';
                const method =
                  SETTLEMENT_METHODS.find((m) => m.value === settlement.method)?.label || settlement.method;
                return (
                  <li key={settlement._id} className="flex flex-wrap items-center gap-3 py-3.5">
                    <span
                      className={clsx(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                        completed ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                      )}
                    >
                      {completed ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-ink-800">
                        <span className="truncate">{nameOf(settlement.fromParticipant)}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-300" />
                        <span className="truncate">{nameOf(settlement.toParticipant)}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-ink-400">
                        {method} · {formatDateTime(settlement.completedAt || settlement.createdAt)}
                      </p>
                      {settlement.note && (
                        <p className="mt-0.5 truncate text-xs text-ink-400">{settlement.note}</p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="font-display text-sm font-extrabold text-ink-900">
                        {formatMinor(settlement.amountMinor, currency)}
                      </p>
                      <span
                        className={clsx(
                          'chip mt-0.5',
                          completed
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        )}
                      >
                        {completed ? 'Completed' : 'Pending'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {!completed && (
                        <Button
                          variant="ghost"
                          size="sm"
                          loading={busyId === settlement._id}
                          onClick={() => markComplete(settlement)}
                        >
                          Mark done
                        </Button>
                      )}
                      <button
                        type="button"
                        className="btn-icon hover:bg-danger-50 hover:text-danger-600"
                        onClick={() => setRemoving(settlement)}
                        aria-label="Delete settlement"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record a settlement"
        description="Log a payment between two participants."
      >
        <form id="settlement-form" onSubmit={onSubmit} noValidate>
          {formError && <InlineError message={formError} className="mb-4" />}
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Select
                name="fromParticipant"
                label="Paid by"
                value={form.fromParticipant}
                onChange={(event) =>
                  setForm((p) => ({ ...p, fromParticipant: event.target.value }))
                }
              >
                <option value="">Select…</option>
                {participants.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </Select>
              <Select
                name="toParticipant"
                label="Paid to"
                value={form.toParticipant}
                onChange={(event) => setForm((p) => ({ ...p, toParticipant: event.target.value }))}
              >
                <option value="">Select…</option>
                {participants.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </Select>
              <Input
                name="amount"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                label={`Amount (${currencyMeta.symbol})`}
                placeholder="0.00"
                value={form.amount}
                onChange={(event) => setForm((p) => ({ ...p, amount: event.target.value }))}
                required
              />
              <Select
                name="method"
                label="Method"
                value={form.method}
                onChange={(event) => setForm((p) => ({ ...p, method: event.target.value }))}
              >
                {SETTLEMENT_METHODS.map((method) => (
                  <option key={method.value} value={method.value}>
                    {method.label}
                  </option>
                ))}
              </Select>
            </div>

            <Select
              name="status"
              label="Status"
              value={form.status}
              onChange={(event) => setForm((p) => ({ ...p, status: event.target.value }))}
            >
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </Select>

            <Textarea
              name="note"
              label="Note (optional)"
              rows={2}
              placeholder="e.g. Paid via UPI on 12 May"
              value={form.note}
              onChange={(event) => setForm((p) => ({ ...p, note: event.target.value }))}
            />
          </div>
        </form>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="settlement-form" loading={saving} leftIcon={PartyPopper}>
            Save settlement
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={onDelete}
        loading={deleting}
        title="Delete this settlement?"
        description="This will reverse the payment and update everyone's balances."
        confirmLabel="Delete settlement"
      />
    </div>
  );
}
