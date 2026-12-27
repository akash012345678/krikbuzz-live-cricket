import { useEffect, useRef, useState } from 'react';
import { fetchMatch, fetchMatchBalls } from '../services/api';
import { createMatchSocket } from '../services/wsClient';

const formatOvers = (legalBalls) => {
  const completed = Math.floor(legalBalls / 6);
  const rem = legalBalls % 6;
  return `${completed}.${rem}`;
};

const calcRunRate = (runs, legalBalls) => {
  if (!legalBalls || legalBalls <= 0) return 0;
  return Number((runs / (legalBalls / 6)).toFixed(2));
};

export const useLiveMatch = (matchId = 'demo') => {
  const [match, setMatch] = useState(null);
  const [balls, setBalls] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('Disconnected');
  const [error, setError] = useState(null);
  const [liveLeaderboard, setLiveLeaderboard] = useState(null);
  const [lastScoredEvent, setLastScoredEvent] = useState(null);
  const [latestChatMessage, setLatestChatMessage] = useState(null);

  const lastSeqRef = useRef(0);
  const reconnectAttemptRef = useRef(0);
  const reconnectTimerRef = useRef(null);
  const wsRef = useRef(null);
  const unmountedRef = useRef(false);

  useEffect(() => {
    unmountedRef.current = false;

    const connectWebSocket = () => {
      if (unmountedRef.current) return;

      const ws = createMatchSocket({
        matchId,
        since: lastSeqRef.current,
        onOpen: () => {
          if (unmountedRef.current) return;
          reconnectAttemptRef.current = 0;
          setConnectionStatus('Live');
        },
        onMessage: (data) => {
          if (unmountedRef.current) return;
          if (data?.type === 'leaderboard_update') {
            setLiveLeaderboard(data.leaderboard || []);
            return;
          }
          if (data?.type === 'prediction_scored') {
            setLastScoredEvent(data);
            return;
          }
          if (data?.type === 'chat_message' && data.message) {
            setLatestChatMessage(data.message);
            return;
          }
          if (data?.type === 'ai_commentary' && typeof data.seq === 'number') {
            setBalls((prev) =>
              prev.map((b) =>
                b.seq === data.seq && !b.commentary
                  ? { ...b, commentary: data.commentary }
                  : b
              )
            );
            return;
          }
          if (data?.type !== 'ball') return;
          if (typeof data.seq !== 'number' || data.seq <= lastSeqRef.current) {
            return; // Ignore duplicates or out-of-order stale events
          }

          lastSeqRef.current = data.seq;

          setBalls((prev) => [{ seq: data.seq, ...data.ball }, ...prev]);
          setMatch((prev) => {
            if (!prev) return prev;
            const nextRuns = prev.runs + (data.ball.totalRuns || 0);
            const nextWickets = Math.min(10, prev.wickets + (data.ball.wicket ? 1 : 0));
            const nextLegalBalls = prev.legalBalls + (data.ball.isLegal ? 1 : 0);
            return {
              ...prev,
              runs: nextRuns,
              wickets: nextWickets,
              legalBalls: nextLegalBalls,
              overs: formatOvers(nextLegalBalls),
              runRate: calcRunRate(nextRuns, nextLegalBalls),
              lastSeq: data.seq,
            };
          });
        },
        onClose: () => {
          if (unmountedRef.current) return;
          setConnectionStatus('Reconnecting');
          const delay = Math.min(10000, 1000 * Math.pow(2, reconnectAttemptRef.current));
          reconnectAttemptRef.current += 1;
          reconnectTimerRef.current = setTimeout(connectWebSocket, delay);
        },
        onError: () => {
          ws.close();
        },
      });

      wsRef.current = ws;
    };

    const init = async () => {
      try {
        const [matchRes, ballsRes] = await Promise.all([
          fetchMatch(matchId),
          fetchMatchBalls(matchId, 0),
        ]);

        if (unmountedRef.current) return;

        setMatch(matchRes.match);
        const initialBalls = ballsRes.balls || [];
        if (initialBalls.length > 0) {
          lastSeqRef.current = initialBalls[initialBalls.length - 1].seq;
          setBalls([...initialBalls].reverse());
        } else {
          lastSeqRef.current = matchRes.match?.lastSeq || 0;
        }

        connectWebSocket();
      } catch (err) {
        if (!unmountedRef.current) {
          setError(err.message || 'Failed to load match');
          setConnectionStatus('Disconnected');
        }
      }
    };

    init();

    return () => {
      unmountedRef.current = true;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [matchId]);

  return { match, balls, connectionStatus, error, liveLeaderboard, lastScoredEvent, latestChatMessage };
};
