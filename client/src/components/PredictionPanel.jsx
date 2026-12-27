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
    <section className="rounded-2xl card-3d p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-[#B89A7C]/30 pb-3.5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#9B7052]">Forecast</p>
          <h2 className="font-editorial text-xl font-bold text-[#30231D]">Over Prediction</h2>
        </div>
        {match && (
          <span className="text-xs uppercase tracking-wider font-semibold px-3 py-1 rounded-md glass-lavender text-[#6F4E37]">
            Over {targetOver + 1}
          </span>
        )}
      </div>

      {!isAuthenticated ? (
        <p className="text-sm text-[#6E625B]">
          <Link to="/login" className="text-[#6F4E37] hover:underline font-semibold">
            Sign in
          </Link>{' '}
          as a fan to predict runs per over and climb the leaderboard.
        </p>
      ) : user?.role !== 'fan' ? (
        <p className="text-sm text-[#6E625B]">Predictions are available for fan accounts.</p>
      ) : existingForTarget ? (
        <div className="rounded-xl glass-lavender p-4 text-sm">
          <p className="text-[#6F4E37] font-semibold">
            Locked for Over {targetOver + 1}: <span className="font-bold">{existingForTarget.bucket}</span> runs
          </p>
          <p className="text-xs text-[#6E625B] mt-1">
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
                    ? 'glass-lavender text-[#6F4E37] border-[#6F4E37]/40 -translate-y-0.5'
                    : 'bg-[#FFFDF9] text-[#30231D] border-[#B89A7C]/35 shadow-xs hover:border-[#6F4E37]/50 hover:-translate-y-0.5'
                }`}
              >
                {b} runs
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={submitting || !match || match.status === 'completed'}
            className="w-full py-3 rounded-xl btn-3d disabled:opacity-50 text-[#FFFDF9] uppercase tracking-wider font-semibold text-xs cursor-pointer"
          >
            {submitting ? 'Locking Prediction...' : `Lock Prediction for Over ${targetOver + 1}`}
          </button>
        </form>
      )}

      {feedback && (
        <div
          className={`rounded-lg px-3.5 py-2 text-xs border ${
            feedback.type === 'success'
              ? 'glass-lavender text-[#6F4E37] font-medium'
              : 'bg-rose-50 border-rose-300 text-rose-800'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {predictions.length > 0 && (
        <div className="pt-2 space-y-2">
          <p className="text-[11px] font-semibold text-[#9B7052] uppercase tracking-wider">Your History</p>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {[...predictions].reverse().map((p) => (
              <div
                key={p._id}
                className="flex items-center justify-between text-xs rounded-lg bg-[#FFFDF9] border border-[#B89A7C]/25 px-3.5 py-2 shadow-2xs"
              >
                <span className="text-[#30231D] font-medium">
                  Inn {p.innings} &bull; Over {p.over + 1} ({p.bucket})
                </span>
                <span
                  className={`font-semibold ${
                    p.status === 'scored' ? 'text-[#6F4E37]' : 'text-[#6E625B]'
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
