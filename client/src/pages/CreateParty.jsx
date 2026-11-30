import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PartyPopper, CalendarDays, Check } from 'lucide-react';
import clsx from 'clsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { Button, Input, Textarea, Select, InlineError, Field } from '../components/ui/index.js';
import { api, unwrap } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  COVER_GRADIENTS,
  SUPPORTED_CURRENCIES,
  CURRENCIES,
  coverGradient,
} from '../lib/constants.js';
import { toDateInputValue } from '../lib/format.js';

const THEME_PRESETS = [
  'Birthday Party',
  'Kids Birthday',
  'Surprise Party',
  'Milestone Birthday',
  'Sweet Sixteen',
  'House Party',
];

export default function CreateParty() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();

  const [form, setForm] = useState({
    title: '',
    theme: 'Birthday Party',
    date: toDateInputValue(),
    description: '',
    currency: user?.defaultCurrency || 'INR',
    coverColor: 'violet',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setServerError('');
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Give your party a name';
    else if (form.title.trim().length < 2) next.title = 'Title is too short';
    if (!form.date) next.date = 'Pick a date';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');
    try {
      const { party } = unwrap(
        await api.post('/parties', {
          title: form.title.trim(),
          theme: form.theme.trim() || 'Birthday Party',
          date: new Date(form.date).toISOString(),
          description: form.description.trim(),
          currency: form.currency,
          coverColor: form.coverColor,
        })
      );
      toast.success('Party created. Now add participants and expenses!', { title: 'All set 🎉' });
      navigate(`/app/parties/${party._id}`);
    } catch (error) {
      setServerError(error.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        backTo="/app"
        backLabel="Back to dashboard"
        title="Create a birthday party"
        subtitle="Set the basics — you can add friends and expenses right after."
      />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <form onSubmit={onSubmit} className="surface p-6 sm:p-8" noValidate>
          {serverError && <InlineError message={serverError} className="mb-5" />}

          <div className="space-y-5">
            <Input
              name="title"
              label="Party name"
              placeholder="e.g. Aarav's 10th Birthday Bash"
              value={form.title}
              onChange={update('title')}
              error={errors.title}
              required
              autoFocus
            />

            <div>
              <Input
                name="theme"
                label="Theme"
                placeholder="Birthday Party"
                value={form.theme}
                onChange={update('theme')}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, theme: preset }))}
                    className={clsx(
                      'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                      form.theme === preset
                        ? 'bg-brand-600 text-white'
                        : 'bg-brand-50 text-brand-600 hover:bg-brand-100'
                    )}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                name="date"
                type="date"
                label="Party date"
                icon={CalendarDays}
                value={form.date}
                onChange={update('date')}
                error={errors.date}
                required
              />
              <Select name="currency" label="Currency" value={form.currency} onChange={update('currency')}>
                {SUPPORTED_CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code} ({CURRENCIES[code].symbol})
                  </option>
                ))}
              </Select>
            </div>

            <Textarea
              name="description"
              label="Description (optional)"
              placeholder="A fun space-themed party — let's split everything fairly!"
              value={form.description}
              onChange={update('description')}
              rows={3}
            />

            <Field label="Cover colour">
              <div className="flex flex-wrap gap-3">
                {Object.keys(COVER_GRADIENTS).map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, coverColor: color }))}
                    className={clsx(
                      'relative h-12 w-12 rounded-2xl bg-gradient-to-br ring-offset-2 transition-transform hover:scale-105',
                      coverGradient(color),
                      form.coverColor === color && 'ring-2 ring-brand-500'
                    )}
                    aria-label={`Select ${color} cover`}
                  >
                    {form.coverColor === color && (
                      <Check className="absolute inset-0 m-auto h-5 w-5 text-white" />
                    )}
                  </button>
                ))}
              </div>
            </Field>
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => navigate('/app')} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting} leftIcon={PartyPopper}>
              Create party
            </Button>
          </div>
        </form>

        {/* Live preview */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="surface overflow-hidden">
            <div className={`relative h-28 bg-gradient-to-br ${coverGradient(form.coverColor)}`}>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.35),transparent_45%)]" />
              <div className="absolute -bottom-6 left-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-card">
                🎉
              </div>
            </div>
            <div className="p-5 pt-8">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Live preview</p>
              <h3 className="mt-1 truncate font-display text-base font-bold text-ink-900">
                {form.title || 'Your party name'}
              </h3>
              <p className="mt-0.5 truncate text-xs text-ink-400">{form.theme || 'Theme'}</p>
              <p className="mt-4 text-sm text-ink-500">
                {form.date ? new Date(form.date).toDateString() : 'Pick a date'}
              </p>
              <div className="mt-4 border-t border-brand-50 pt-4 text-sm text-ink-500">
                You&apos;ll be added as the host automatically.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
