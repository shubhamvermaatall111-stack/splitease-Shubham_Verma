import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Plus,
  Receipt,
  Pencil,
  Trash2,
  CalendarDays,
  Users,
  SplitSquareHorizontal,
  Equal,
  Wand2,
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
  Field,
  SegmentedControl,
  EmptyState,
  ErrorState,
  PageLoader,
  InlineError,
} from '../components/ui/index.js';
import { useParty } from '../hooks/useParty.js';
import { api, unwrap } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { EXPENSE_CATEGORIES, CATEGORY_META, categoryMeta, CURRENCIES } from '../lib/constants.js';
import { formatMinor, toMinorUnits, fromMinorUnits, formatDate, toDateInputValue } from '../lib/format.js';

const emptyForm = (participants, currency) => ({
  title: '',
  category: 'cake',
  amount: '',
  paidBy: participants[0]?._id || '',
  splitType: 'equal',
  included: participants.map((p) => p._id),
  custom: {},
  date: toDateInputValue(),
  notes: '',
});

function equalShares(amountMinor, ids) {
  if (!amountMinor || !ids.length) return {};
  const base = Math.floor(amountMinor / ids.length);
  const remainder = amountMinor - base * ids.length;
  return Object.fromEntries(ids.map((id, index) => [id, base + (index < remainder ? 1 : 0)]));
}

export default function Expenses() {
  const { partyId } = useParams();
  const toast = useToast();
  const { party, participants, expenses, loading, error, reload } = useParty(partyId);
  const currency = party?.currency || 'INR';

  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const participantById = useMemo(
    () => new Map(participants.map((p) => [String(p._id), p])),
    [participants]
  );

  const filtered = useMemo(
    () => (filter === 'all' ? expenses : expenses.filter((e) => e.category === filter)),
    [expenses, filter]
  );

  const amountMinor = form ? toMinorUnits(Number(form.amount) || 0, currency) : 0;
  const includedIds = form?.included || [];
  const customMinor = form
    ? includedIds.reduce((sum, id) => sum + toMinorUnits(Number(form.custom[id]) || 0, currency), 0)
    : 0;
  const customRemaining = amountMinor - customMinor;

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm(participants, currency));
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (expense) => {
    const included = expense.splits.map((s) => String(s.participant));
    const custom = {};
    for (const split of expense.splits) {
      custom[String(split.participant)] = String(fromMinorUnits(split.shareMinor, currency));
    }
    setEditing(expense);
    setForm({
      title: expense.title,
      category: expense.category,
      amount: String(fromMinorUnits(expense.amountMinor, currency)),
      paidBy: String(expense.paidBy),
      splitType: expense.splitType,
      included,
      custom,
      date: toDateInputValue(expense.date),
      notes: expense.notes || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const toggleIncluded = (id) => {
    setForm((prev) => {
      const has = prev.included.includes(id);
      const included = has ? prev.included.filter((x) => x !== id) : [...prev.included, id];
      return { ...prev, included };
    });
  };

  const fillEqualShares = () => {
    const shares = equalShares(amountMinor, includedIds);
    const custom = {};
    for (const [id, minor] of Object.entries(shares)) {
      custom[id] = String(fromMinorUnits(minor, currency));
    }
    setForm((prev) => ({ ...prev, custom }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) return setFormError('Give this expense a name.');
    if (!(Number(form.amount) > 0)) return setFormError('Enter an amount greater than zero.');
    if (!form.paidBy) return setFormError('Choose who paid for this expense.');
    if (includedIds.length === 0) return setFormError('Select at least one person to split with.');

    if (form.splitType === 'custom') {
      if (customRemaining !== 0) {
        return setFormError(
          `Custom shares must add up to ${formatMinor(amountMinor, currency)} (currently ${formatMinor(
            customMinor,
            currency
          )}).`
        );
      }
    }

    const payload = {
      title: form.title.trim(),
      category: form.category,
      amountMinor,
      paidBy: form.paidBy,
      splitType: form.splitType,
      participantIds: includedIds,
      date: new Date(form.date).toISOString(),
      notes: form.notes.trim(),
    };
    if (form.splitType === 'custom') {
      payload.customShares = includedIds.map((id) => ({
        participant: id,
        shareMinor: toMinorUnits(Number(form.custom[id]) || 0, currency),
      }));
    }

    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await api.patch(`/parties/${partyId}/expenses/${editing._id}`, payload);
        toast.success('Expense updated.');
      } else {
        unwrap(await api.post(`/parties/${partyId}/expenses`, payload));
        toast.success('Expense added.');
      }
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
      await api.delete(`/parties/${partyId}/expenses/${removing._id}`);
      toast.success('Expense deleted.');
      await reload();
      setRemoving(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader label="Loading expenses…" />;
  if (error) {
    return (
      <div className="animate-fade-in">
        <PageHeader backTo="/app" backLabel="Back to dashboard" title="Expenses" />
        <ErrorState title="Could not load expenses" message={error.message} onRetry={reload} />
      </div>
    );
  }

  const currencyMeta = CURRENCIES[currency] || CURRENCIES.INR;

  return (
    <div className="animate-fade-in">
      <PageHeader
        backTo="/app"
        backLabel="Back to dashboard"
        title="Expenses"
        subtitle={party?.title}
        actions={
          <Button leftIcon={Plus} onClick={openCreate} disabled={participants.length === 0}>
            Add expense
          </Button>
        }
      />

      <PartyTabs partyId={partyId} />

      {/* Category filter */}
      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={clsx(
            'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
            filter === 'all' ? 'bg-brand-600 text-white' : 'bg-white text-ink-500 hover:text-brand-600'
          )}
        >
          All ({expenses.length})
        </button>
        {EXPENSE_CATEGORIES.map((category) => {
          const meta = CATEGORY_META[category];
          const count = expenses.filter((e) => e.category === category).length;
          if (count === 0) return null;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setFilter(category)}
              className={clsx(
                'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                filter === category ? 'bg-brand-600 text-white' : 'bg-white text-ink-500 hover:text-brand-600'
              )}
            >
              {meta.emoji} {meta.label} ({count})
            </button>
          );
        })}
      </div>

      {expenses.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No expenses yet"
          description={
            participants.length === 0
              ? 'Add participants first, then start logging cake, food and decorations.'
              : 'Log your first expense — cake, food, decorations or gifts — and SplitEasy handles the maths.'
          }
          action={
            <Button leftIcon={Plus} onClick={openCreate} disabled={participants.length === 0}>
              Add expense
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Receipt} title="Nothing in this category" description="Try a different filter." />
      ) : (
        <div className="space-y-3">
          {filtered.map((expense) => {
            const meta = categoryMeta(expense.category);
            const payer = participantById.get(String(expense.paidBy));
            return (
              <div key={expense._id} className="surface flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl"
                  style={{ backgroundColor: `${meta.color}1a` }}
                >
                  {meta.emoji}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-semibold text-ink-900">{expense.title}</h3>
                    <Badge tone="lavender">{meta.label}</Badge>
                    {expense.splitType === 'custom' && <Badge tone="ink">Custom split</Badge>}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-400">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatDate(expense.date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      Split {expense.splits.length} {expense.splits.length === 1 ? 'way' : 'ways'}
                    </span>
                  </div>
                  {expense.notes && <p className="mt-1.5 text-xs text-ink-400">{expense.notes}</p>}
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center gap-2">
                    <Avatar name={payer?.name} color={payer?.avatarColor} size="sm" />
                    <div className="text-right">
                      <p className="text-xs font-semibold text-ink-700">{payer?.name || 'Someone'}</p>
                      <p className="text-[11px] text-ink-400">paid</p>
                    </div>
                  </div>
                  <span className="font-display text-base font-extrabold text-ink-900">
                    {formatMinor(expense.amountMinor, currency)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => openEdit(expense)}
                      aria-label={`Edit ${expense.title}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="btn-icon hover:bg-danger-50 hover:text-danger-600"
                      onClick={() => setRemoving(expense)}
                      aria-label={`Delete ${expense.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit expense' : 'Add an expense'}
        description={editing ? 'Update the details and split.' : 'Log what was spent and split it fairly.'}
        size="lg"
      >
        {form && (
          <form id="expense-form" onSubmit={onSubmit} noValidate>
            {formError && <InlineError message={formError} className="mb-4" />}

            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  name="title"
                  label="What was it for?"
                  placeholder="e.g. Chocolate cake"
                  value={form.title}
                  onChange={(event) => setForm((p) => ({ ...p, title: event.target.value }))}
                  required
                  autoFocus
                />
                <Select
                  name="category"
                  label="Category"
                  value={form.category}
                  onChange={(event) => setForm((p) => ({ ...p, category: event.target.value }))}
                >
                  {EXPENSE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {CATEGORY_META[category].emoji} {CATEGORY_META[category].label}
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
                  name="paidBy"
                  label="Paid by"
                  value={form.paidBy}
                  onChange={(event) => setForm((p) => ({ ...p, paidBy: event.target.value }))}
                >
                  <option value="">Select who paid…</option>
                  {participants.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </Select>
                <Input
                  name="date"
                  type="date"
                  label="Date"
                  icon={CalendarDays}
                  value={form.date}
                  onChange={(event) => setForm((p) => ({ ...p, date: event.target.value }))}
                />
                <div className="flex items-end">
                  <SegmentedControl
                    className="w-full"
                    value={form.splitType}
                    onChange={(value) => setForm((p) => ({ ...p, splitType: value }))}
                    options={[
                      { value: 'equal', label: 'Split equally' },
                      { value: 'custom', label: 'Custom amounts' },
                    ]}
                  />
                </div>
              </div>

              <Textarea
                name="notes"
                label="Notes (optional)"
                rows={2}
                placeholder="Anything worth remembering…"
                value={form.notes}
                onChange={(event) => setForm((p) => ({ ...p, notes: event.target.value }))}
              />

              <Field
                label={`Split between (${includedIds.length})`}
                hint={
                  form.splitType === 'equal'
                    ? 'Everyone selected shares the cost equally.'
                    : 'Tick who is included, then set each person’s share.'
                }
              >
                <div className="mt-1 space-y-2">
                  {participants.map((participant) => {
                    const id = participant._id;
                    const included = includedIds.includes(id);
                    return (
                      <div
                        key={id}
                        className={clsx(
                          'flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors',
                          included ? 'border-brand-200 bg-brand-50/60' : 'border-brand-100 bg-white'
                        )}
                      >
                        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                          <input
                            type="checkbox"
                            className="h-4 w-4 shrink-0 rounded border-brand-300 text-brand-600 focus:ring-brand-400"
                            checked={included}
                            onChange={() => toggleIncluded(id)}
                          />
                          <Avatar name={participant.name} color={participant.avatarColor} size="xs" />
                          <span className="truncate text-sm font-medium text-ink-700">{participant.name}</span>
                        </label>

                        {form.splitType === 'equal' ? (
                          included &&
                          amountMinor > 0 && (
                            <span className="shrink-0 text-sm font-semibold text-brand-600">
                              {formatMinor(
                                equalShares(amountMinor, includedIds)[id] || 0,
                                currency
                              )}
                            </span>
                          )
                        ) : (
                          included && (
                            <div className="flex w-32 shrink-0 items-center gap-1">
                              <span className="text-xs text-ink-400">{currencyMeta.symbol}</span>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                inputMode="decimal"
                                className="input px-2 py-1 text-sm"
                                placeholder="0.00"
                                value={form.custom[id] ?? ''}
                                onChange={(event) =>
                                  setForm((p) => ({
                                    ...p,
                                    custom: { ...p.custom, [id]: event.target.value },
                                  }))
                                }
                              />
                            </div>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              </Field>

              {form.splitType === 'custom' && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand-50 px-4 py-3">
                  <div className="flex items-center gap-2 text-sm">
                    <SplitSquareHorizontal className="h-4 w-4 text-festive-500" />
                    <span className="text-ink-500">
                      Allocated <strong className="text-ink-800">{formatMinor(customMinor, currency)}</strong> of{' '}
                      {formatMinor(amountMinor, currency)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={clsx(
                        'text-sm font-bold',
                        customRemaining === 0 ? 'text-emerald-600' : 'text-rose-600'
                      )}
                    >
                      {customRemaining === 0
                        ? 'Balanced'
                        : `${customRemaining > 0 ? 'Left' : 'Over'} ${formatMinor(
                            Math.abs(customRemaining),
                            currency
                          )}`}
                    </span>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      leftIcon={amountMinor > 0 && includedIds.length ? Wand2 : Equal}
                      onClick={fillEqualShares}
                      disabled={includedIds.length === 0 || amountMinor <= 0}
                    >
                      Split evenly
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </form>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="expense-form" loading={saving}>
            {editing ? 'Save changes' : 'Add expense'}
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={onDelete}
        loading={deleting}
        title={`Delete “${removing?.title}”?`}
        description="This removes the expense and recalculates everyone's balances."
        confirmLabel="Delete expense"
      />
    </div>
  );
}
