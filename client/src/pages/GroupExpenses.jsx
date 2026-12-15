import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Receipt, Pencil, Trash2, CalendarDays, Users } from 'lucide-react';
import { PageHeader } from '../components/PageHeader.jsx';
import {
  Button,
  Avatar,
  Modal,
  ConfirmDialog,
  Input,
  Select,
  EmptyState,
  ErrorState,
  PageLoader,
  InlineError,
} from '../components/ui/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { api, unwrap } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { CURRENCIES } from '../lib/constants.js';
import { formatDate } from '../lib/format.js';

const INR = CURRENCIES.INR;

/** Format a plain rupee amount nicely, e.g. 1250 -> "\u20B91,250". */
function formatAmount(amount) {
  const value = Number(amount) || 0;
  try {
    return new Intl.NumberFormat(INR.locale, {
      style: 'currency',
      currency: INR.code,
      minimumFractionDigits: 0,
      maximumFractionDigits: INR.exponent,
    }).format(value);
  } catch {
    return `${INR.symbol}${value}`;
  }
}

export default function GroupExpenses() {
  const { groupId } = useParams();
  const toast = useToast();

  const expensesReq = useAsync(() => unwrap(api.get(`/groups/${groupId}/expenses`)), [groupId]);
  const groupsReq = useAsync(() => unwrap(api.get('/groups')), []);

  const group = groupsReq.data?.groups?.find((g) => String(g._id) === String(groupId)) || null;
  const members = group?.members || [];
  const expenses = expensesReq.data?.expenses || [];

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ description: '', amount: '', paidBy: '' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({ description: '', amount: '', paidBy: members[0] || '' });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (expense) => {
    setEditing(expense);
    setForm({
      description: expense.description,
      amount: String(expense.amount),
      paidBy: expense.paidBy,
    });
    setFormError('');
    setModalOpen(true);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.description.trim()) return setFormError('What was this expense for?');
    if (!(Number(form.amount) > 0)) return setFormError('Enter an amount greater than zero.');
    if (!form.paidBy) return setFormError('Choose who paid for this expense.');

    const payload = {
      description: form.description.trim(),
      amount: Number(form.amount),
      paidBy: form.paidBy,
    };

    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        unwrap(await api.put(`/groups/${groupId}/expenses/${editing._id}`, payload));
        toast.success('Expense updated.');
      } else {
        unwrap(await api.post(`/groups/${groupId}/expenses`, payload));
        toast.success('Expense added.');
      }
      await expensesReq.reload();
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
      await api.delete(`/groups/${groupId}/expenses/${removing._id}`);
      toast.success('Expense deleted.');
      await expensesReq.reload();
      setRemoving(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const backTo = '/app/groups';
  const loading = expensesReq.loading || groupsReq.loading;
  const error = expensesReq.error || groupsReq.error;

  if (loading) return <PageLoader label="Loading expenses…" />;
  if (error) {
    return (
      <div className="animate-fade-in">
        <PageHeader backTo={backTo} backLabel="Back to groups" title={group?.name || 'Group'} />
        <ErrorState
          title="Could not load expenses"
          message={error.message}
          onRetry={() => {
            expensesReq.reload();
            groupsReq.reload();
          }}
        />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        backTo={backTo}
        backLabel="Back to groups"
        title={group?.name || 'Group'}
        subtitle="Group expenses"
        actions={
          <Button leftIcon={Plus} onClick={openCreate} disabled={members.length === 0}>
            Add expense
          </Button>
        }
      />

      <div className="mb-5 flex items-center gap-2 text-sm text-ink-500">
        <Users className="h-4 w-4 text-festive-400" />
        {members.length} {members.length === 1 ? 'member' : 'members'}
        <span className="text-ink-300">&middot;</span>
        {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
      </div>

      {expenses.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No expenses yet"
          description="Log the first shared expense and SplitEasy will keep track of who paid what."
          action={
            <Button leftIcon={Plus} onClick={openCreate} disabled={members.length === 0}>
              Add expense
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {expenses.map((expense) => (
            <div
              key={expense._id}
              className="surface flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-festive-50 text-2xl">
                {'\uD83E\uDDFE'}
              </span>

              <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold text-ink-900">{expense.description}</h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-400">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {formatDate(expense.date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Avatar name={expense.paidBy} size="xs" className="h-4 w-4 text-[8px]" />
                    {expense.paidBy} paid
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <span className="font-display text-base font-extrabold text-ink-900">
                  {formatAmount(expense.amount)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => openEdit(expense)}
                    aria-label={`Edit ${expense.description}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    className="btn-icon hover:bg-danger-50 hover:text-danger-600"
                    onClick={() => setRemoving(expense)}
                    aria-label={`Delete ${expense.description}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit expense' : 'Add an expense'}
        description={editing ? 'Update the details of this expense.' : 'Log a shared expense for this group.'}
      >
        <form id="group-expense-form" onSubmit={onSubmit} noValidate>
          {formError && <InlineError message={formError} className="mb-4" />}

          <div className="space-y-5">
            <Input
              name="description"
              label="Description"
              placeholder="e.g. Dinner at the beach shack"
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              required
              autoFocus
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                name="amount"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                label={`Amount (${INR.symbol})`}
                placeholder="0.00"
                value={form.amount}
                onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
                required
              />
              <Select
                name="paidBy"
                label="Paid by"
                value={form.paidBy}
                onChange={(event) => setForm((prev) => ({ ...prev, paidBy: event.target.value }))}
              >
                <option value="">Select who paid…</option>
                {members.map((member) => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </form>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="group-expense-form" loading={saving}>
            {editing ? 'Save changes' : 'Add expense'}
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={onDelete}
        loading={deleting}
        title={`Delete “${removing?.description}”?`}
        description="This removes the expense from the group and cannot be undone."
        confirmLabel="Delete expense"
      />
    </div>
  );
}
