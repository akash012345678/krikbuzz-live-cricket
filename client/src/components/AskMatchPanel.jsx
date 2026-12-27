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
    <section className="rounded-2xl card-3d p-6 space-y-5 flex flex-col">
      <div className="flex items-center justify-between border-b border-[#B89A7C]/30 pb-3.5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#9B7052]">AI Assistant</p>
          <h2 className="font-editorial text-xl font-bold text-[#30231D]">Ask the Match</h2>
        </div>
        <span className="text-[11px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-md glass-lavender text-[#6F4E37]">
          Grounded
        </span>
      </div>

      {!isAuthenticated ? (
        <p className="text-sm text-[#6E625B]">
          <Link to="/login" className="text-[#6F4E37] hover:underline font-semibold">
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
                className="text-xs px-3 py-1.5 rounded-lg glass-lavender hover:-translate-y-0.5 text-[#6F4E37] font-medium transition-all cursor-pointer"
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
              className="flex-1 rounded-xl border border-[#B89A7C]/45 bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#30231D] placeholder-[#A89A8D] shadow-inner focus:border-[#6F4E37] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="px-5 py-2.5 rounded-xl btn-3d disabled:opacity-50 text-[#FFFDF9] uppercase tracking-wider font-semibold text-xs cursor-pointer"
            >
              {loading ? 'Asking...' : 'Ask'}
            </button>
          </form>

          {loading && <p className="text-xs text-[#6E625B] italic">Analyzing live match records...</p>}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs text-rose-800"
            >
              {error}
            </div>
          )}

          {answer && (
            <div className="rounded-xl bg-[#FFFDF9] border-l-4 border-l-[#6F4E37] border border-[#B89A7C]/35 p-4 text-sm text-[#30231D] leading-relaxed shadow-sm">
              {answer}
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default AskMatchPanel;
