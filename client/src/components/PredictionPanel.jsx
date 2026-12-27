import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchMyPredictions, submitPrediction } from '../services/api';

const BUCKETS = ['0-5', '6-10', '11+'];

const PredictionPanel = ({ match, lastScoredEvent }) => {
  const { isAuthenticated, token, user } = useAuth();
  const [predictions, setPredictions] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState('6-10');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const targetOver = match
    ? match.legalBalls % 6 === 0
      ? Math.floor(match.legalBalls / 6)
      : Math.floor(match.legalBalls / 6) + 1
    : 0;

  useEffect(() => {
    if (!isAuthenticated || !token || !match?.matchId) {
      setPredictions([]);
      return;
    }
    fetchMyPredictions(match.matchId, token)
      .then((res) => setPredictions(res.predictions || []))
      .catch(() => {});
  }, [isAuthenticated, token, match?.matchId, lastScoredEvent]);

  const existingForTarget = predictions.find(
    (p) => p.innings === (match?.innings || 1) && p.over === targetOver
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!match || !token) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await submitPrediction(
        match.matchId,
        { innings: match.innings, over: targetOver, bucket: selectedBucket },
        token
      );
      setPredictions((prev) => [...prev, res.prediction]);
      setFeedback({ type: 'success', message: `Locked "${selectedBucket}" runs for Over ${targetOver + 1}` });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to submit prediction' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl kb-card p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3.5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[var(--accent-primary)]">
            Forecast
          </p>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Over Prediction</h2>
        </div>
        {match && (
          <span className="text-xs uppercase tracking-wider font-semibold px-3 py-1 rounded-md kb-badge-accent">
            Over {targetOver + 1}
          </span>
        )}
      </div>

      {!isAuthenticated ? (
        <p className="text-sm text-[var(--text-secondary)]">
          <Link to="/login" className="text-[var(--accent-primary)] hover:underline font-semibold">
            Sign in
          </Link>{' '}
          as a fan to predict runs per over and climb the leaderboard.
        </p>
      ) : user?.role !== 'fan' ? (
        <p className="text-sm text-[var(--text-secondary)]">Predictions are available for fan accounts.</p>
      ) : existingForTarget ? (
        <div className="rounded-xl kb-badge-accent p-4 text-sm">
          <p className="font-semibold text-[var(--text-primary)]">
            Locked for Over {targetOver + 1}:{' '}
            <span className="font-bold text-[var(--accent-primary)]">{existingForTarget.bucket}</span> runs
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Status: <span className="capitalize">{existingForTarget.status}</span>
            {existingForTarget.status === 'scored' ? ` • +${existingForTarget.points} pts` : ''}
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-3 gap-2.5">
            {BUCKETS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBucket(b)}
                className={`py-3 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                  selectedBucket === b
                    ? 'kb-badge-accent font-bold'
                    : 'kb-card-sub text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                }`}
              >
                {b} runs
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={submitting || !match || match.status === 'completed'}
            className="w-full py-3 rounded-xl kb-btn-primary disabled:opacity-50 uppercase tracking-wider font-bold text-xs cursor-pointer"
          >
            {submitting ? 'Locking Prediction...' : `Lock Prediction for Over ${targetOver + 1}`}
          </button>
        </form>
      )}

      {feedback && (
        <div
          style={
            feedback.type === 'success'
              ? {
                  backgroundColor: 'var(--status-success-soft)',
                  borderColor: 'var(--status-success)',
                  color: 'var(--status-success)',
                }
              : {
                  backgroundColor: 'var(--status-error-soft)',
                  borderColor: 'var(--status-error)',
                  color: 'var(--status-error)',
                }
          }
          className="rounded-lg px-3.5 py-2 text-xs border font-medium"
        >
          {feedback.message}
        </div>
      )}

      {predictions.length > 0 && (
        <div className="pt-2 space-y-2">
          <p className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
            Your History
          </p>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {[...predictions].reverse().map((p) => (
              <div
                key={p._id}
                className="flex items-center justify-between text-xs rounded-lg kb-card-sub px-3.5 py-2"
              >
                <span className="text-[var(--text-primary)] font-medium">
                  Inn {p.innings} &bull; Over {p.over + 1} ({p.bucket})
                </span>
                <span
                  className={`font-semibold ${
                    p.status === 'scored' ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {p.status === 'scored' ? `${p.points} pts` : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default PredictionPanel;
