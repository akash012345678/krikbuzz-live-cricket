export const isLegalDelivery = (extraType = 'none') => {
  return extraType !== 'wide' && extraType !== 'no-ball';
};

export const calculateBallPosition = (currentLegalBalls) => {
  const over = Math.floor(currentLegalBalls / 6);
  const ball = (currentLegalBalls % 6) + 1;
  return { over, ball };
};

export const formatOvers = (legalBalls) => {
  const completedOvers = Math.floor(legalBalls / 6);
  const remainingBalls = legalBalls % 6;
  return `${completedOvers}.${remainingBalls}`;
};

export const calculateRunRate = (runs, legalBalls) => {
  if (!legalBalls || legalBalls <= 0) {
    return 0;
  }
  return Number((runs / (legalBalls / 6)).toFixed(2));
};

export const calculateDeliveryOutcome = ({
  runs = 0,
  extras = 0,
  extraType = 'none',
  wicket = false,
}) => {
  const isLegal = isLegalDelivery(extraType);
  const totalRuns = runs + extras;
  return {
    runs,
    extras,
    totalRuns,
    extraType,
    isLegal,
    wicket: Boolean(wicket),
    legalBallIncrement: isLegal ? 1 : 0,
    wicketIncrement: wicket ? 1 : 0,
  };
};

export const buildScoreboard = (match) => ({
  matchId: match.matchId,
  teamA: match.teamA,
  teamB: match.teamB,
  battingTeam: match.battingTeam,
  bowlingTeam: match.bowlingTeam,
  innings: match.innings,
  runs: match.runs,
  wickets: match.wickets,
  overs: formatOvers(match.legalBalls),
  legalBalls: match.legalBalls,
  runRate: calculateRunRate(match.runs, match.legalBalls),
  status: match.status,
  lastSeq: match.lastSeq,
});
