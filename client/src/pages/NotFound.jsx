import { Link } from 'react-router-dom';
import { PartyPopper, Home, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function NotFound() {
  const { isAuthenticated } = useAuth();
  const homeTo = isAuthenticated ? '/app' : '/';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-lavender-50 bg-birthday-mesh px-6 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-festive-gradient text-white shadow-festive animate-float">
        <PartyPopper className="h-9 w-9" />
      </span>

      <p className="mt-6 font-display text-5xl font-extrabold text-festive-600">404</p>
      <h1 className="mt-2 font-display text-2xl font-extrabold text-ink-900">
        This page went to the wrong party
      </h1>
      <p className="mt-2 max-w-md text-sm text-ink-500">
        The page you are looking for doesn&apos;t exist or may have been moved. Let&apos;s get you back to
        the celebration.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link to={homeTo} className="btn-festive">
          <Home className="h-4 w-4" />
          {isAuthenticated ? 'Back to dashboard' : 'Back home'}
        </Link>
        <Link to="/" className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Go to landing page
        </Link>
      </div>
    </div>
  );
}
