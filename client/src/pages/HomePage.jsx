import { useLiveMatch } from '../hooks/useLiveMatch';
import PredictionPanel from '../components/PredictionPanel';
import LeaderboardPanel from '../components/LeaderboardPanel';
import ChatPanel from '../components/ChatPanel';
import AskMatchPanel from '../components/AskMatchPanel';

const getTeamCode = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 3)
    .toUpperCase() ||
  name.slice(0, 3).toUpperCase();

const getStatusConfig = (connectionStatus) => {
  if (connectionStatus === 'Live') {
    return {
      label: 'LIVE',
      badgeStyle: {
        backgroundColor: 'var(--status-success-soft)',
        color: 'var(--status-success)',
        borderColor: 'var(--status-success)',
      },
      dotColor: 'var(--status-success)',
      pulse: true,
    };
  }
  if (connectionStatus === 'Reconnecting') {
    return {
      label: 'Reconnecting',
      badgeStyle: {
        backgroundColor: 'var(--status-warning-soft)',
        color: 'var(--status-warning)',
        borderColor: 'var(--status-warning)',
      },
      dotColor: 'var(--status-warning)',
      pulse: true,
    };
  }
  return {
    label: 'Disconnected',
    badgeStyle: {
      backgroundColor: 'var(--status-error-soft)',
      color: 'var(--status-error)',
      borderColor: 'var(--status-error)',
    },
    dotColor: 'var(--status-error)',
    pulse: false,
  };
};

const HomePage = () => {
  const { match, balls, connectionStatus, error, liveLeaderboard, lastScoredEvent, latestChatMessage } = useLiveMatch('demo');
  const status = getStatusConfig(connectionStatus);

  return (
    <div className="space-y-8">
      {/* Live Broadcast Hero Scoreboard */}
      <section className="rounded-2xl kb-card-hero overflow-hidden">
        <div className="px-6 sm:px-9 py-5 sm:py-6 border-b border-[var(--border-color)] flex flex-wrap items-center justify-between gap-4 bg-[var(--bg-secondary)]/55">
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[var(--accent-primary)]">
              International Test &bull; Match Centre
            </p>
            {match ? (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded-md text-xs font-bold tracking-wider kb-badge-accent">
                    {getTeamCode(match.teamA)}
                  </span>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                    {match.teamA}
                  </h1>
                </div>
                <span className="text-sm font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
                  vs
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded-md text-xs font-bold tracking-wider kb-card-sub text-[var(--text-secondary)]">
                    {getTeamCode(match.teamB)}
                  </span>
                  <span className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                    {match.teamB}
                  </span>
                </div>
              </div>
            ) : (
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                Loading match...
              </h1>
            )}
          </div>

          <div
            style={status.badgeStyle}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs uppercase tracking-wider font-bold"
          >
            <span className="relative flex h-2.5 w-2.5">
              {status.pulse && (
                <span
                  style={{ backgroundColor: status.dotColor }}
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                />
              )}
              <span
                style={{ backgroundColor: status.dotColor }}
                className="relative inline-flex rounded-full h-2.5 w-2.5"
              />
            </span>
            {status.label}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              backgroundColor: 'var(--status-error-soft)',
              borderColor: 'var(--status-error)',
              color: 'var(--status-error)',
            }}
            className="mx-6 sm:mx-9 mt-5 rounded-xl border px-4 py-2.5 text-sm font-medium"
          >
            {error}
          </div>
        )}

        {match && (
          <div className="px-6 sm:px-9 py-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Primary Score Display */}
            <div className="md:col-span-5 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-semibold text-[var(--text-secondary)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" />
                {match.battingTeam} Batting &bull; Innings {match.innings}
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-display text-5xl sm:text-6xl font-bold text-[var(--accent-primary)] tracking-tight tabular-nums">
                  {match.runs}/{match.wickets}
                </span>
                <span className="text-base font-semibold text-[var(--text-secondary)] tabular-nums">
                  ({match.overs} ov)
                </span>
              </div>
            </div>

            {/* Key Match Telemetry */}
            <div className="md:col-span-7 grid grid-cols-3 gap-3 sm:gap-4">
              <div className="rounded-xl kb-card-sub p-4">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[var(--text-secondary)]">
                  Overs
                </p>
                <p className="font-display text-2xl font-bold text-[var(--text-primary)] mt-1 tabular-nums">
                  {match.overs}
                </p>
              </div>
              <div className="rounded-xl kb-badge-accent p-4">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[var(--accent-primary)]">
                  Run Rate
                </p>
                <p className="font-display text-2xl font-bold text-[var(--accent-primary)] mt-1 tabular-nums">
                  {match.runRate}
                </p>
              </div>
              <div className="rounded-xl kb-card-sub p-4">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[var(--text-secondary)]">
                  Status
                </p>
                <p className="font-display text-lg font-bold text-[var(--text-primary)] mt-1.5 capitalize">
                  {match.status}
                </p>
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

      {/* Ball-by-Ball Commentary Timeline */}
      <section className="rounded-2xl kb-card p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[var(--accent-primary)]">
              Live Feed
            </p>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              Ball-by-Ball Commentary
            </h2>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-md kb-card-sub text-[var(--text-secondary)] tabular-nums">
            {balls.length} {balls.length === 1 ? 'delivery' : 'deliveries'}
          </span>
        </div>

        {balls.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)] py-4">Waiting for the opening delivery...</p>
        ) : (
          <div className="space-y-3 max-h-[28rem] overflow-y-auto pr-1">
            {balls.slice(0, 30).map((b) => {
              const isBoundary = !b.wicket && b.runs >= 4;
              const isHighlight = b.wicket || isBoundary;
              return (
                <div
                  key={b.seq}
                  className={`animate-delivery flex items-start justify-between gap-4 rounded-xl p-4 border transition-colors ${
                    isHighlight
                      ? 'kb-card-sub border-[var(--accent-border)]'
                      : 'bg-[var(--bg-secondary)]/50 border-[var(--border-color)]'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="flex flex-col items-center shrink-0">
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md kb-badge-accent">
                        {b.over}.{b.ball}
                      </span>
                      <span className="text-[10px] text-[var(--text-secondary)] mt-1">#{b.seq}</span>
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <p className="text-sm text-[var(--text-primary)]">
                        <span className="font-semibold">{b.bowler}</span>
                        <span className="text-[var(--text-secondary)]"> to </span>
                        <span className="font-semibold">{b.batter}</span>
                      </p>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)] border-l-2 border-[var(--accent-secondary)] pl-2.5">
                        {b.commentary ? b.commentary : 'Generating AI commentary...'}
                      </p>
                    </div>
                  </div>

                  {b.wicket ? (
                    <span
                      style={{
                        backgroundColor: 'var(--status-error-soft)',
                        color: 'var(--status-error)',
                        borderColor: 'var(--status-error)',
                      }}
                      className="shrink-0 font-bold px-3 py-1 rounded-md border text-xs uppercase tracking-wide"
                    >
                      Wicket
                    </span>
                  ) : isBoundary ? (
                    <span className="shrink-0 font-bold px-3 py-1 rounded-md kb-btn-primary text-xs uppercase tracking-wide">
                      {b.totalRuns} {b.totalRuns === 6 ? 'Six' : b.totalRuns === 4 ? 'Four' : 'runs'}
                    </span>
                  ) : b.extraType && b.extraType !== 'none' ? (
                    <span className="shrink-0 font-semibold px-3 py-1 rounded-md kb-badge-accent text-xs uppercase tracking-wide">
                      {b.totalRuns} {b.extraType}
                    </span>
                  ) : (
                    <span className="shrink-0 font-semibold px-3 py-1 rounded-md kb-card-sub text-[var(--text-primary)] text-xs uppercase tracking-wide">
                      {b.totalRuns === 0 ? 'Dot' : `${b.totalRuns} run${b.totalRuns === 1 ? '' : 's'}`}
                    </span>
                  )}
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
