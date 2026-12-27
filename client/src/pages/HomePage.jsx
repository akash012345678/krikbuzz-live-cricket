import { useLiveMatch } from '../hooks/useLiveMatch';
import PredictionPanel from '../components/PredictionPanel';
import LeaderboardPanel from '../components/LeaderboardPanel';
import ChatPanel from '../components/ChatPanel';
import AskMatchPanel from '../components/AskMatchPanel';

const statusBadgeStyles = {
  Live: 'glass-lavender text-[#6F4E37]',
  Reconnecting: 'bg-amber-100 text-amber-900 border border-amber-300',
  Disconnected: 'bg-rose-100 text-rose-800 border border-rose-300',
};

const HomePage = () => {
  const { match, balls, connectionStatus, error, liveLeaderboard, lastScoredEvent, latestChatMessage } = useLiveMatch('demo');

  return (
    <div className="space-y-10">
      {/* Layered 3D Hero Scoreboard */}
      <section className="rounded-2xl card-3d-hero overflow-hidden">
        <div className="px-6 sm:px-10 py-6 sm:py-8 border-b border-[#B89A7C]/30 flex flex-wrap items-center justify-between gap-4 bg-[#FFFDF9]/50">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#9B7052]">
              International Test &bull; Match Centre
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#30231D] tracking-tight">
              {match ? (
                <>
                  {match.teamA} <span className="italic font-normal text-[#9B7052]">vs</span> {match.teamB}
                </>
              ) : (
                'Loading match...'
              )}
            </h1>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs uppercase tracking-wider font-semibold ${
              statusBadgeStyles[connectionStatus] || statusBadgeStyles.Disconnected
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                connectionStatus === 'Live'
                  ? 'bg-[#6F4E37] animate-pulse'
                  : connectionStatus === 'Reconnecting'
                  ? 'bg-amber-600 animate-pulse'
                  : 'bg-rose-600'
              }`}
            />
            {connectionStatus}
          </div>
        </div>

        {error && (
          <div className="mx-6 sm:mx-10 mt-6 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
            {error}
          </div>
        )}

        {match && (
          <div className="px-6 sm:px-10 py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Dimensional Score */}
            <div className="md:col-span-5 space-y-1.5">
              <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#9B7052]">
                {match.battingTeam} Batting &bull; Innings {match.innings}
              </p>
              <div className="flex items-baseline gap-3">
                <span className="font-editorial text-5xl sm:text-6xl font-bold text-[#30231D] tracking-tight drop-shadow-[0_2px_4px_rgba(111,78,55,0.12)]">
                  {match.runs}/{match.wickets}
                </span>
                <span className="text-sm font-semibold text-[#6E625B]">
                  ({match.overs} ov)
                </span>
              </div>
            </div>

            {/* Elevated 3D Statistic Cards */}
            <div className="md:col-span-7 grid grid-cols-3 gap-3 sm:gap-4">
              <div className="rounded-xl bg-[#FFFDF9] border border-[#B89A7C]/35 p-4 shadow-[0_4px_12px_-2px_rgba(48,35,29,0.06)]">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#9B7052]">Overs</p>
                <p className="text-2xl font-bold text-[#30231D] mt-1 tabular-nums">{match.overs}</p>
              </div>
              <div className="rounded-xl glass-lavender p-4">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#6F4E37]">Run Rate</p>
                <p className="text-2xl font-bold text-[#6F4E37] mt-1 tabular-nums">{match.runRate}</p>
              </div>
              <div className="rounded-xl bg-[#FFFDF9] border border-[#B89A7C]/35 p-4 shadow-[0_4px_12px_-2px_rgba(48,35,29,0.06)]">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#9B7052]">Status</p>
                <p className="text-lg font-semibold text-[#30231D] mt-1.5 capitalize">{match.status}</p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Predictions & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PredictionPanel match={match} lastScoredEvent={lastScoredEvent} />
        <LeaderboardPanel matchId="demo" liveLeaderboard={liveLeaderboard} />
      </div>

      {/* Fan Chat & Ask the Match */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChatPanel matchId="demo" latestChatMessage={latestChatMessage} />
        <AskMatchPanel matchId="demo" />
      </div>

      {/* Dimensional Ball-by-Ball Commentary Timeline */}
      <section className="rounded-2xl card-3d p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-[#B89A7C]/30 pb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#9B7052]">Live Feed</p>
            <h2 className="font-editorial text-2xl font-bold text-[#30231D]">Ball-by-Ball Commentary</h2>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-md bg-[#F3EDE5] text-[#6F4E37] border border-[#B89A7C]/30">
            {balls.length} {balls.length === 1 ? 'delivery' : 'deliveries'}
          </span>
        </div>

        {balls.length === 0 ? (
          <p className="text-sm text-[#6E625B] py-4">Waiting for the opening delivery...</p>
        ) : (
          <div className="space-y-3 max-h-[28rem] overflow-y-auto pr-1">
            {balls.slice(0, 30).map((b) => {
              const isHighlight = b.wicket || b.runs >= 4;
              return (
                <div
                  key={b.seq}
                  className={`animate-delivery flex items-start justify-between gap-4 rounded-xl p-4 border transition-all ${
                    isHighlight
                      ? 'bg-gradient-to-r from-[#FFFDF9] to-[#F3EDE5] border-[#B89A7C]/50 shadow-[0_4px_12px_-3px_rgba(111,78,55,0.12)]'
                      : 'bg-[#FFFDF9] border-[#B89A7C]/25 shadow-[0_2px_6px_-2px_rgba(48,35,29,0.04)]'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="flex flex-col items-center shrink-0">
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md glass-lavender text-[#6F4E37]">
                        {b.over}.{b.ball}
                      </span>
                      <span className="text-[10px] text-[#A89A8D] mt-1">#{b.seq}</span>
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm text-[#30231D]">
                        <span className="font-semibold">{b.bowler}</span>
                        <span className="text-[#6E625B]"> to </span>
                        <span className="font-semibold">{b.batter}</span>
                      </p>
                      <p className="text-xs leading-relaxed text-[#6E625B] italic border-l-2 border-[#DCD0F0] pl-2.5">
                        {b.commentary ? b.commentary : 'Generating AI commentary...'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 font-semibold px-3 py-1 rounded-md text-xs uppercase tracking-wide ${
                      b.wicket
                        ? 'bg-rose-100 text-rose-800 border border-rose-200 shadow-xs'
                        : b.runs >= 4
                        ? 'btn-3d text-[#FFFDF9]'
                        : b.extraType && b.extraType !== 'none'
                        ? 'glass-lavender text-[#6F4E37]'
                        : 'bg-[#F3EDE5] text-[#30231D] border border-[#B89A7C]/25'
                    }`}
                  >
                    {b.wicket
                      ? 'Wicket'
                      : b.extraType && b.extraType !== 'none'
                      ? `${b.totalRuns} ${b.extraType}`
                      : b.totalRuns === 0
                      ? 'Dot'
                      : `${b.totalRuns} run${b.totalRuns === 1 ? '' : 's'}`}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
