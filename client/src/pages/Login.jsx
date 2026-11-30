import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, Sparkles } from 'lucide-react';
import { AuthLayout } from '../components/layout/AuthLayout.jsx';
import { Button, Input, InlineError } from '../components/ui/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/app';

  const [form, setForm] = useState({ email: '', password: '' });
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
    if (!form.email.trim()) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email';
    if (!form.password) next.password = 'Password is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');
    try {
      const user = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`, { title: 'Signed in' });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to pick up where your party planning left off."
      footer={
        <>
          New to SplitEasy?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {serverError && <InlineError message={serverError} />}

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
          type="password"
          label="Password"
          placeholder="Enter your password"
          icon={Lock}
          autoComplete="current-password"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
        />

        <Button type="submit" className="w-full" size="lg" loading={submitting} leftIcon={LogIn}>
          Sign in
        </Button>
      </form>

      <div className="mt-6 surface-muted p-4">
        <p className="flex items-center gap-2 text-xs font-semibold text-brand-700">
          <Sparkles className="h-3.5 w-3.5" />
          Demo account (after running the seed script)
        </p>
        <p className="mt-1.5 font-mono text-xs text-ink-500">demo@splitease.app &middot; demo1234</p>
      </div>
    </AuthLayout>
  );
}
