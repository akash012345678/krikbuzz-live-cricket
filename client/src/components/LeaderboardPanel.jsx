import { useEffect, useState } from 'react';
import { fetchLeaderboard } from '../services/api';

const LeaderboardPanel = ({ matchId, liveLeaderboard }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!matchId) return;
    setLoading(true);
    fetchLeaderboard(matchId)
      .then((res) => setLeaderboard(res.leaderboard || []))
      .catch((err) => setError(err.message || 'Failed to load leaderboard'))
      .finally(() => setLoading(false));
  }, [matchId]);

  useEffect(() => {
    if (liveLeaderboard) {
      setLeaderboard(liveLeaderboard);
    }
  }, [liveLeaderboard]);

  return (
    <section className="rounded-2xl kb-card p-6 space-y-5">
      <div className="border-b border-[var(--border-color)] pb-3.5">
        <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[var(--accent-primary)]">
          Standings
        </p>
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Live Leaderboard</h2>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading leaderboard...</p>
      ) : error ? (
        <p style={{ color: 'var(--status-error)' }} className="text-sm font-medium">
          {error}
        </p>
      ) : leaderboard.length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">No predictions yet. Be the first to predict!</p>
      ) : (
        <div className="space-y-2.5">
          {leaderboard.map((entry) => {
            const isTopThree = entry.rank <= 3;
            const rankBadge =
              entry.rank === 1
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                : entry.rank === 2
                ? 'bg-[var(--accent-secondary)] text-[#F5F7EF]'
                : entry.rank === 3
                ? 'kb-badge-accent'
                : 'kb-card-sub text-[var(--text-secondary)]';

            return (
              <div
                key={entry.userId}
                className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm border transition-colors ${
                  isTopThree
                    ? 'kb-card-sub border-[var(--accent-border)]'
                    : 'bg-[var(--bg-secondary)]/50 border-[var(--border-color)]'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className={`w-7 h-7 flex items-center justify-center rounded-lg font-bold text-xs ${rankBadge}`}>
                    #{entry.rank}
                  </span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{entry.name}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {entry.correctPredictions}/{entry.totalPredictions} exact
                    </p>
                  </div>
                </div>
                <span className="font-display text-lg font-bold text-[var(--accent-primary)] tabular-nums">
                  {entry.totalPoints}{' '}
                  <span className="font-sans text-xs font-medium text-[var(--text-secondary)]">pts</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default LeaderboardPanel;
