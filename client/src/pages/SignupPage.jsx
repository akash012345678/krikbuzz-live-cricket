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
    <div className="max-w-md mx-auto mt-8 rounded-2xl card-3d p-8 space-y-6">
      <div className="space-y-2 text-center border-b border-[#B89A7C]/30 pb-5">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#9B7052] font-semibold">Fan Membership</p>
        <h1 className="font-editorial text-3xl font-bold text-[#6F4E37]">Create Account</h1>
        <p className="text-sm text-[#6E625B]">Join Krikbuzz Live for over predictions and AI insights</p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="name" className="block text-xs uppercase tracking-wider font-semibold text-[#30231D]">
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
            className="w-full rounded-lg border border-[#B89A7C]/50 bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#30231D] placeholder-[#A89A8D] shadow-inner focus:border-[#6F4E37] focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-xs uppercase tracking-wider font-semibold text-[#30231D]">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="fan@example.com"
            className="w-full rounded-lg border border-[#B89A7C]/50 bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#30231D] placeholder-[#A89A8D] shadow-inner focus:border-[#6F4E37] focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-xs uppercase tracking-wider font-semibold text-[#30231D]">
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
            className="w-full rounded-lg border border-[#B89A7C]/50 bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#30231D] placeholder-[#A89A8D] shadow-inner focus:border-[#6F4E37] focus:outline-none transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg btn-3d disabled:opacity-60 px-4 py-3 text-sm uppercase tracking-wider font-semibold text-[#FFFDF9] cursor-pointer"
        >
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="text-center text-sm text-[#6E625B]">
        Already a member?{' '}
        <Link to="/login" className="text-[#6F4E37] hover:underline font-semibold">
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default SignupPage;
