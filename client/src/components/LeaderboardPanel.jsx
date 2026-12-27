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
    <section className="rounded-2xl card-3d p-6 space-y-5">
      <div className="border-b border-[#B89A7C]/30 pb-3.5">
        <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#9B7052]">Standings</p>
        <h2 className="font-editorial text-xl font-bold text-[#30231D]">Live Leaderboard</h2>
      </div>

      {loading ? (
        <p className="text-sm text-[#6E625B]">Loading leaderboard...</p>
      ) : error ? (
        <p className="text-sm text-rose-700">{error}</p>
      ) : leaderboard.length === 0 ? (
        <p className="text-sm text-[#6E625B]">No predictions yet. Be the first to predict!</p>
      ) : (
        <div className="space-y-2.5">
          {leaderboard.map((entry) => {
            const isTopThree = entry.rank <= 3;
            const rankBadge =
              entry.rank === 1
                ? 'bg-gradient-to-br from-[#D4AF37] to-[#B89A7C] text-[#FFFDF9] shadow-sm'
                : entry.rank === 2
                ? 'bg-gradient-to-br from-[#E5E4E2] to-[#B8B6B4] text-[#30231D] shadow-xs'
                : entry.rank === 3
                ? 'bg-gradient-to-br from-[#CD7F32] to-[#9B7052] text-[#FFFDF9] shadow-xs'
                : 'bg-[#F3EDE5] text-[#30231D]';

            return (
              <div
                key={entry.userId}
                className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm border transition-all ${
                  isTopThree
                    ? 'bg-gradient-to-r from-[#FFFDF9] to-[#F3EDE5] border-[#B89A7C]/45 shadow-[0_4px_12px_-3px_rgba(111,78,55,0.1)]'
                    : 'bg-[#FFFDF9] border-[#B89A7C]/25'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className={`w-7 h-7 flex items-center justify-center rounded-lg font-bold text-xs ${rankBadge}`}>
                    #{entry.rank}
                  </span>
                  <div>
                    <p className="font-semibold text-[#30231D]">{entry.name}</p>
                    <p className="text-xs text-[#6E625B]">
                      {entry.correctPredictions}/{entry.totalPredictions} exact
                    </p>
                  </div>
                </div>
                <span className="font-editorial text-lg font-bold text-[#6F4E37] tabular-nums">
                  {entry.totalPoints} <span className="font-sans text-xs font-medium text-[#6E625B]">pts</span>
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
