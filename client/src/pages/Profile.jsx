import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User as UserIcon,
  Mail,
  Coins,
  Bell,
  Lock,
  LogOut,
  Save,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader.jsx';
import {
  Avatar,
  Button,
  Input,
  Select,
  Field,
  InlineError,
} from '../components/ui/index.js';
import { api, unwrap } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { CURRENCIES, SUPPORTED_CURRENCIES } from '../lib/constants.js';
import { formatDate } from '../lib/format.js';

function Toggle({ checked, onChange, label, description }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-brand-100 bg-white px-4 py-3 transition-colors hover:border-brand-200">
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink-800">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-ink-400">{description}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="h-6 w-11 rounded-full bg-brand-100 transition-colors peer-checked:bg-brand-600" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, updateUser, logout } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    avatarUrl: user?.avatarUrl || '',
    defaultCurrency: user?.defaultCurrency || 'INR',
    emailUpdates: user?.notificationPrefs?.emailUpdates ?? true,
    pushUpdates: user?.notificationPrefs?.pushUpdates ?? true,
  });
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const updateProfile = (field) => (event) =>
    setProfile((prev) => ({ ...prev, [field]: event.target.value }));

  const onSaveProfile = async (event) => {
    event.preventDefault();
    setProfileError('');
    if (!profile.name.trim() || profile.name.trim().length < 2) {
      setProfileError('Please enter your name (at least 2 characters).');
      return;
    }
    setSavingProfile(true);
    try {
      const { user: updated } = unwrap(
        await api.patch('/users/me', {
          name: profile.name.trim(),
          avatarUrl: profile.avatarUrl.trim(),
          defaultCurrency: profile.defaultCurrency,
          notificationPrefs: {
            emailUpdates: profile.emailUpdates,
            pushUpdates: profile.pushUpdates,
          },
        })
      );
      updateUser(updated);
      toast.success('Your profile has been updated.');
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (event) => {
    event.preventDefault();
    setPasswordError('');
    if (passwords.newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (passwords.newPassword !== passwords.confirm) {
      setPasswordError('The new passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await api.patch('/users/me/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
      toast.success('Your password has been changed.');
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setSavingPassword(false);
    }
  };

  const onLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="animate-fade-in">
      <PageHeader title="Profile & settings" subtitle="Manage your account, currency and notifications." />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Identity card */}
        <div className="surface p-6 lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <Avatar name={profile.name || user?.name} size="xl" className="ring-4 ring-brand-100" />
            <h2 className="mt-4 font-display text-lg font-extrabold text-ink-900">
              {profile.name || user?.name}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-500">
              <Mail className="h-3.5 w-3.5" />
              {user?.email}
            </p>
            {user?.createdAt && (
              <p className="mt-2 text-xs text-ink-400">Member since {formatDate(user.createdAt)}</p>
            )}
          </div>

          <div className="divider my-6" />

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-ink-500">Default currency</span>
              <span className="font-semibold text-ink-800">
                {profile.defaultCurrency} ({CURRENCIES[profile.defaultCurrency]?.symbol})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-500">Email updates</span>
              <span className="font-semibold text-ink-800">{profile.emailUpdates ? 'On' : 'Off'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-500">Push updates</span>
              <span className="font-semibold text-ink-800">{profile.pushUpdates ? 'On' : 'Off'}</span>
            </div>
          </div>

          <Button variant="secondary" className="mt-6 w-full" leftIcon={LogOut} onClick={onLogout}>
            Sign out
          </Button>
        </div>

        {/* Forms */}
        <div className="space-y-6 lg:col-span-2">
          <form onSubmit={onSaveProfile} className="surface p-6" noValidate>
            <div className="flex items-center gap-2">
              <UserIcon className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
              <h2 className="font-display text-base font-bold text-ink-900">Personal details</h2>
            </div>

            {profileError && <InlineError message={profileError} className="mt-4" />}

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Input
                name="name"
                label="Full name"
                icon={UserIcon}
                value={profile.name}
                onChange={updateProfile('name')}
                required
              />
              <Input
                name="email"
                label="Email address"
                icon={Mail}
                value={user?.email || ''}
                disabled
                hint="Your email can't be changed."
              />
              <Input
                name="avatarUrl"
                label="Avatar image URL (optional)"
                placeholder="https://…"
                value={profile.avatarUrl}
                onChange={updateProfile('avatarUrl')}
              />
              <Select
                name="defaultCurrency"
                label="Default currency"
                value={profile.defaultCurrency}
                onChange={updateProfile('defaultCurrency')}
              >
                {SUPPORTED_CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code} ({CURRENCIES[code].symbol})
                  </option>
                ))}
              </Select>
            </div>

            <div className="mt-5">
              <Field label="Notifications" hint="Choose how SplitEasy keeps you in the loop.">
                <div className="mt-1 space-y-3">
                  <Toggle
                    label="Email updates"
                    description="Party invites, new expenses and settlement reminders."
                    checked={profile.emailUpdates}
                    onChange={(value) => setProfile((prev) => ({ ...prev, emailUpdates: value }))}
                  />
                  <Toggle
                    label="Push updates"
                    description="Real-time alerts when balances change."
                    checked={profile.pushUpdates}
                    onChange={(value) => setProfile((prev) => ({ ...prev, pushUpdates: value }))}
                  />
                </div>
              </Field>
            </div>

            <div className="mt-6 flex justify-end">
              <Button type="submit" loading={savingProfile} leftIcon={Save}>
                Save changes
              </Button>
            </div>
          </form>

          <form onSubmit={onChangePassword} className="surface p-6" noValidate>
            <div className="flex items-center gap-2">
              <Lock className="h-9 w-9 rounded-xl bg-festive-gradient p-2 text-white shadow-festive" />
              <h2 className="font-display text-base font-bold text-ink-900">Change password</h2>
            </div>

            {passwordError && <InlineError message={passwordError} className="mt-4" />}

            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <Input
                name="currentPassword"
                type="password"
                label="Current password"
                value={passwords.currentPassword}
                onChange={(event) =>
                  setPasswords((prev) => ({ ...prev, currentPassword: event.target.value }))
                }
                autoComplete="current-password"
                required
              />
              <Input
                name="newPassword"
                type="password"
                label="New password"
                value={passwords.newPassword}
                onChange={(event) =>
                  setPasswords((prev) => ({ ...prev, newPassword: event.target.value }))
                }
                hint="At least 8 characters."
                autoComplete="new-password"
                required
              />
              <Input
                name="confirm"
                type="password"
                label="Confirm new password"
                value={passwords.confirm}
                onChange={(event) => setPasswords((prev) => ({ ...prev, confirm: event.target.value }))}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="mt-6 flex justify-end">
              <Button type="submit" loading={savingPassword} leftIcon={CheckCircle2}>
                Update password
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
