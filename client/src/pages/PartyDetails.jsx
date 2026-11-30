import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CalendarDays,
  Users,
  Receipt,
  HandCoins,
  Wallet,
  ArrowRight,
  Crown,
  Pencil,
  Trash2,
  CheckCircle2,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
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
  Textarea,
  Select,
  Field,
  StatCard,
  ErrorState,
  PageLoader,
  InlineError,
} from '../components/ui/index.js';
import { useParty } from '../hooks/useParty.js';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  coverGradient,
  PARTY_STATUS_META,
  categoryMeta,
  COVER_GRADIENTS,
  SUPPORTED_CURRENCIES,
  CURRENCIES,
} from '../lib/constants.js';
import { formatMinor, formatDate, relativeDay, toDateInputValue } from '../lib/format.js';

const PARTY_STATUSES = ['planning', 'active', 'settled', 'archived'];

export default function PartyDetails() {
  const { partyId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const { party, participants, expenses, balances, transfers, totalSpentMinor, settlements, loading, error, reload } =
    useParty(partyId);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState(null);

  const isHost = Boolean(party && user && String(party.createdBy) === String(user._id));

  const participantById = useMemo(
    () => new Map(participants.map((p) => [String(p._id), p])),
    [participants]
  );

  const rankedBalances = useMemo(
    () => [...balances].sort((a, b) => b.netMinor - a.netMinor),
    [balances]
  );

  const recentExpenses = useMemo(() => expenses.slice(0, 5), [expenses]);

  const openEdit = () => {
    setForm({
      title: party.title,
      theme: party.theme || '',
      date: toDateInputValue(party.date),
      currency: party.currency,
      status: party.status,
      description: party.description || '',
      coverColor: party.coverColor || 'violet',
    });
    setFormError('');
    setEditOpen(true);
  };

  const onSaveEdit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || form.title.trim().length < 2) {
      setFormError('Please give your party a name (at least 2 characters).');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      await api.patch(`/parties/${partyId}`, {
        title: form.title.trim(),
        theme: form.theme.trim(),
        date: new Date(form.date).toISOString(),
        currency: form.currency,
        status: form.status,
        description: form.description.trim(),
        coverColor: form.coverColor,
      });
      await reload();
      setEditOpen(false);
      toast.success('Party details updated.');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/parties/${partyId}`);
      toast.success('Party deleted.');
      navigate('/app');
    } catch (err) {
      toast.error(err.message);
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  if (loading) return <PageLoader label="Loading party…" />;

  if (error) {
    return (
      <div className="animate-fade-in">
        <PageHeader backTo="/app" backLabel="Back to dashboard" title="Party" />
        <ErrorState
          title="Could not load this party"
          message={error.message}
          onRetry={reload}
        />
      </div>
    );
  }

  if (!party) return null;

  const status = PARTY_STATUS_META[party.status] || PARTY_STATUS_META.planning;
  const totalOwed = rankedBalances.filter((b) => b.netMinor > 0).reduce((s, b) => s + b.netMinor, 0);

  return (
    <div className="animate-fade-in">
      <PageHeader
        backTo="/app"
        backLabel="Back to dashboard"
        title={party.title}
        subtitle={party.description || party.theme}
        actions={
          isHost && (
            <>
              <Button variant="secondary" leftIcon={Pencil} onClick={openEdit}>
                Edit
              </Button>
              <Button variant="ghost" leftIcon={Trash2} onClick={() => setDeleteOpen(true)}>
                Delete
              </Button>
            </>
          )
        }
      />

      {/* Cover banner */}
      <div className={`relative mb-6 h-32 overflow-hidden rounded-3xl bg-gradient-to-br ${coverGradient(party.coverColor)} shadow-card sm:h-40`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(255,255,255,0.4),transparent_45%)]" />
        {/* Festive decorative balloons */}
        <span className="absolute right-[12%] top-3 h-5 w-5 rounded-full bg-white/50 animate-float-slow" />
        <span className="absolute right-[20%] top-6 h-3 w-3 rounded-full bg-white/40 animate-float" style={{ animationDelay: '1s' }} />
        <span className="absolute right-[28%] top-2 h-2 w-2 rounded-full bg-white/60 animate-sparkle" />
        <span className="absolute left-[40%] top-4 h-1.5 w-1.5 rounded-full bg-white/70 animate-sparkle" style={{ animationDelay: '0.7s' }} />
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/95 text-2xl shadow-card">
              🎉
            </span>
            <div className="text-white">
              <p className="font-display text-lg font-extrabold drop-shadow-sm">{party.title}</p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-white/90">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {formatDate(party.date)} · {relativeDay(party.date)}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isHost && (
              <Badge tone="white">
                <Crown className="h-3 w-3" />
                Host
              </Badge>
            )}
            <Badge tone="white" className={status.tone}>
              {status.label}
            </Badge>
          </div>
        </div>
      </div>

      <PartyTabs partyId={partyId} />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Wallet}
          label="Total spent"
          value={formatMinor(totalSpentMinor, party.currency)}
          hint={`${expenses.length} expenses`}
          tone="festive"
        />
        <StatCard
          icon={Users}
          label="Participants"
          value={participants.length}
          hint="Including the host"
          tone="gold"
        />
        <StatCard
          icon={Receipt}
          label="Expenses"
          value={expenses.length}
          hint={formatMinor(totalSpentMinor / (expenses.length || 1), party.currency) + ' avg'}
          tone="coral"
        />
        <StatCard
          icon={HandCoins}
          label="Settlements"
          value={settlements.length}
          hint={`${totalOwed > 0 ? formatMinor(totalOwed, party.currency) + ' to clear' : 'All settled'}`}
          tone="emerald"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        {/* Who owes whom */}
        <div className="surface p-6 lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <HandCoins className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
              <h2 className="font-display text-base font-bold text-ink-900">Who owes whom</h2>
            </div>
            <Link
              to={`/app/parties/${partyId}/settlements`}
              className="text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Settle up
            </Link>
          </div>

          {transfers.length === 0 ? (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-4 py-5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <p className="text-sm text-emerald-800">
                Everyone is settled up. Nothing to pay right now.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {transfers.map((transfer, index) => {
                const from = participantById.get(String(transfer.from));
                const to = participantById.get(String(transfer.to));
                return (
                  <li
                    key={`${transfer.from}-${transfer.to}-${index}`}
                    className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-white/70 px-4 py-3"
                  >
                    <Avatar name={from?.name} color={from?.avatarColor} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-ink-800">
                        <span className="truncate">{from?.name}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-300" />
                        <span className="truncate">{to?.name}</span>
                      </p>
                      <p className="text-xs text-ink-400">Suggested settlement</p>
                    </div>
                    <span className="font-display text-sm font-extrabold text-ink-900">
                      {formatMinor(transfer.amountMinor, party.currency)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Recent expenses */}
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-brand-50 pt-5">
            <h3 className="font-display text-sm font-bold text-ink-900">Recent expenses</h3>
            <Link
              to={`/app/parties/${partyId}/expenses`}
              className="text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              View all
            </Link>
          </div>

          {recentExpenses.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-brand-200 px-4 py-8 text-center">
              <p className="text-sm text-ink-400">No expenses yet.</p>
              <Link to={`/app/parties/${partyId}/expenses`} className="btn-secondary btn-sm mt-3 inline-flex">
                <Plus className="h-4 w-4" />
                Add the first expense
              </Link>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-brand-50">
              {recentExpenses.map((expense) => {
                const meta = categoryMeta(expense.category);
                const payer = participantById.get(String(expense.paidBy));
                return (
                  <li key={expense._id} className="flex items-center gap-3 py-3">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-lg"
                      style={{ backgroundColor: `${meta.color}1a` }}
                    >
                      {meta.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink-800">{expense.title}</p>
                      <p className="text-xs text-ink-400">
                        {payer?.name || 'Someone'} paid · {formatDate(expense.date)}
                      </p>
                    </div>
                    <span className="font-display text-sm font-bold text-ink-900">
                      {formatMinor(expense.amountMinor, party.currency)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Balances */}
        <div className="surface p-6 lg:col-span-2">
          <div className="flex items-center gap-2">
            <Wallet className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
            <h2 className="font-display text-base font-bold text-ink-900">Balances</h2>
          </div>
          <p className="mt-1 text-xs text-ink-400">
            Positive means they are owed; negative means they owe.
          </p>

          <ul className="mt-4 space-y-2.5">
            {rankedBalances.map(({ participant, netMinor }) => (
              <li key={participant._id} className="flex items-center gap-3">
                <Avatar name={participant.name} color={participant.avatarColor} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-800">{participant.name}</p>
                  <p className="flex items-center gap-1 text-xs text-ink-400">
                    {netMinor > 0 ? (
                      <>
                        <ArrowDownLeft className="h-3 w-3 text-emerald-500" /> gets back
                      </>
                    ) : netMinor < 0 ? (
                      <>
                        <ArrowUpRight className="h-3 w-3 text-rose-500" /> owes
                      </>
                    ) : (
                      'settled up'
                    )}
                  </p>
                </div>
                <span
                  className={clsx(
                    'font-display text-sm font-extrabold',
                    netMinor > 0 ? 'text-emerald-600' : netMinor < 0 ? 'text-rose-600' : 'text-ink-400'
                  )}
                >
                  {netMinor === 0 ? '—' : formatMinor(Math.abs(netMinor), party.currency)}
                </span>
              </li>
            ))}
            {balances.length === 0 && (
              <li className="py-6 text-center text-sm text-ink-400">No participants yet.</li>
            )}
          </ul>
        </div>
      </div>

      {/* Edit modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit party"
        description="Update the party details."
        size="lg"
      >
        {form && (
          <form id="edit-party-form" onSubmit={onSaveEdit} noValidate>
            {formError && <InlineError message={formError} className="mb-4" />}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  name="title"
                  label="Party name"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>
              <Input
                name="theme"
                label="Theme"
                value={form.theme}
                onChange={(e) => setForm((p) => ({ ...p, theme: e.target.value }))}
              />
              <Input
                name="date"
                type="date"
                label="Party date"
                icon={CalendarDays}
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                required
              />
              <Select
                name="currency"
                label="Currency"
                value={form.currency}
                onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
              >
                {SUPPORTED_CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code} ({CURRENCIES[code].symbol})
                  </option>
                ))}
              </Select>
              <Select
                name="status"
                label="Status"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              >
                {PARTY_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {PARTY_STATUS_META[value].label}
                  </option>
                ))}
              </Select>
              <div className="sm:col-span-2">
                <Textarea
                  name="description"
                  label="Description"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>
              <div className="sm:col-span-2">
                <Field label="Cover colour">
                  <div className="flex flex-wrap gap-3">
                    {Object.keys(COVER_GRADIENTS).map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, coverColor: color }))}
                        className={clsx(
                          'h-11 w-11 rounded-2xl bg-gradient-to-br ring-offset-2 transition-transform hover:scale-105',
                          coverGradient(color),
                          form.coverColor === color && 'ring-2 ring-brand-500'
                        )}
                        aria-label={`Select ${color} cover`}
                      />
                    ))}
                  </div>
                </Field>
              </div>
            </div>
          </form>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setEditOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="edit-party-form" loading={saving}>
            Save changes
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={onDelete}
        loading={deleting}
        title="Delete this party?"
        description="This permanently removes the party, its participants, expenses and settlements. This cannot be undone."
        confirmLabel="Delete party"
      />
    </div>
  );
}
