import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, UserPlus, Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '../components/layout/AuthLayout.jsx';
import { Button, Input, InlineError } from '../components/ui/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const INITIAL = { name: '', email: '', password: '', confirm: '' };

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setServerError('');
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Your name is required';
    else if (form.name.trim().length < 2) next.name = 'Name is too short';
    if (!form.email.trim()) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email';
    if (!form.password) next.password = 'Password is required';
    else if (form.password.length < 8) next.password = 'Use at least 8 characters';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success('Your SplitEasy account is ready. Time to plan a party!', {
        title: `Welcome, ${user.name.split(' ')[0]}!`,
      });
      navigate('/app', { replace: true });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Plan birthday parties and split expenses in seconds."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {serverError && <InlineError message={serverError} />}

        <Input
          name="name"
          label="Full name"
          placeholder="Aarav Verma"
          icon={User}
          autoComplete="name"
          value={form.name}
          onChange={update('name')}
          error={errors.name}
        />

        <Input
          name="email"
          type="email"
          label="Email address"
          placeholder="you@example.com"
          icon={Mail}
          autoComplete="email"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
        />

        <Input
          name="password"
          type={showPassword ? 'text' : 'password'}
          label="Password"
          placeholder="At least 8 characters"
          icon={Lock}
          autoComplete="new-password"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-brand-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />

        <Input
          name="confirm"
          type={showPassword ? 'text' : 'password'}
          label="Confirm password"
          placeholder="Re-enter your password"
          icon={Lock}
          autoComplete="new-password"
          value={form.confirm}
          onChange={update('confirm')}
          error={errors.confirm}
        />

        <Button type="submit" className="w-full" size="lg" loading={submitting} leftIcon={UserPlus}>
          Create account
        </Button>

        <p className="text-center text-xs text-ink-400">
          By creating an account you agree to keep the party fun and the maths fair.
        </p>
      </form>
    </AuthLayout>
  );
}
