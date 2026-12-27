import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SignupPage = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signup({ name, email, password });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Signup failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8 rounded-2xl kb-card p-8 space-y-6">
      <div className="space-y-2 text-center border-b border-[var(--border-color)] pb-5">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--accent-primary)] font-semibold">
          Fan Membership
        </p>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">Create Account</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Join Krikbuzz Live for over predictions and AI insights
        </p>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            backgroundColor: 'var(--status-error-soft)',
            borderColor: 'var(--status-error)',
            color: 'var(--status-error)',
          }}
          className="rounded-lg border px-4 py-2.5 text-sm font-medium"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="name"
            className="block text-xs uppercase tracking-wider font-semibold text-[var(--text-secondary)]"
          >
            Display Name
          </label>
          <input
            id="name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Test Fan"
            className="w-full rounded-xl kb-input px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs uppercase tracking-wider font-semibold text-[var(--text-secondary)]"
          >
            Email Address
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="fan@example.com"
            className="w-full rounded-xl kb-input px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-xs uppercase tracking-wider font-semibold text-[var(--text-secondary)]"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className="w-full rounded-xl kb-input px-3.5 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl kb-btn-primary disabled:opacity-60 px-4 py-3 text-sm uppercase tracking-wider font-bold cursor-pointer"
        >
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="text-center text-sm text-[var(--text-secondary)]">
        Already a member?{' '}
        <Link to="/login" className="text-[var(--accent-primary)] hover:underline font-semibold">
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default SignupPage;
