import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { askMatchQuestion } from '../services/api';

const EXAMPLE_QUESTIONS = [
  'What is the current score and run rate?',
  'Who has taken wickets so far?',
  'What happened in the last few balls?',
];

const AskMatchPanel = ({ matchId }) => {
  const { isAuthenticated, token } = useAuth();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAsk = async (qText) => {
    const trimmed = (qText ?? question).trim();
    if (!trimmed || !token) return;

    setLoading(true);
    setError('');
    setAnswer('');
    try {
      const res = await askMatchQuestion(matchId, trimmed, token);
      setAnswer(res.answer || '');
    } catch (err) {
      setError(err.message || 'Failed to get an answer');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleAsk();
  };

  return (
    <section className="rounded-2xl kb-card p-6 space-y-5 flex flex-col">
      <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3.5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[var(--accent-primary)]">
            AI Assistant
          </p>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Ask the Match</h2>
        </div>
        <span className="text-[11px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-md kb-badge-accent">
          Grounded
        </span>
      </div>

      {!isAuthenticated ? (
        <p className="text-sm text-[var(--text-secondary)]">
          <Link to="/login" className="text-[var(--accent-primary)] hover:underline font-semibold">
            Sign in
          </Link>{' '}
          to ask questions about live match stats and events.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  setQuestion(q);
                  handleAsk(q);
                }}
                className="text-xs px-3 py-1.5 rounded-lg kb-card-sub hover:border-[var(--accent-primary)] text-[var(--text-primary)] font-medium transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              maxLength={300}
              placeholder="Ask about score, overs, wickets..."
              aria-label="Ask the match question"
              className="flex-1 rounded-xl kb-input px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="px-5 py-2.5 rounded-xl kb-btn-primary disabled:opacity-50 uppercase tracking-wider font-bold text-xs cursor-pointer"
            >
              {loading ? 'Asking...' : 'Ask'}
            </button>
          </form>

          {loading && <p className="text-xs text-[var(--text-secondary)] italic">Analyzing live match records...</p>}

          {error && (
            <div
              role="alert"
              style={{
                backgroundColor: 'var(--status-error-soft)',
                borderColor: 'var(--status-error)',
                color: 'var(--status-error)',
              }}
              className="rounded-lg border px-3.5 py-2 text-xs font-medium"
            >
              {error}
            </div>
          )}

          {answer && (
            <div className="rounded-xl kb-card-sub border-l-4 border-l-[var(--accent-primary)] p-4 text-sm text-[var(--text-primary)] leading-relaxed">
              {answer}
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default AskMatchPanel;
