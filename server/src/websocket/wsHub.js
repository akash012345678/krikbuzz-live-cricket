import { WebSocketServer, WebSocket } from 'ws';
import jwt from 'jsonwebtoken';
import Match from '../models/Match.js';
import Ball from '../models/Ball.js';

const HEARTBEAT_INTERVAL_MS = 30000;
const MAX_BUFFER_SIZE = 1000;
const MAX_BACKPRESSURE_BYTES = 1024 * 1024; // 1 MB

const rooms = new Map();
let wssInstance = null;
let heartbeatTimer = null;

export const formatBallEvent = (ballDoc) => ({
  type: 'ball',
  seq: ballDoc.seq,
  matchId: ballDoc.matchId,
  ball: {
    innings: ballDoc.innings,
    over: ballDoc.over,
    ball: ballDoc.ball,
    batter: ballDoc.batter,
    bowler: ballDoc.bowler,
    runs: ballDoc.runs,
    extras: ballDoc.extras,
    totalRuns: ballDoc.totalRuns,
    extraType: ballDoc.extraType,
    isLegal: ballDoc.isLegal,
    wicket: ballDoc.wicket,
    wicketType: ballDoc.wicketType ?? null,
  },
});

const safeSend = (clientState, payloadString) => {
  const { ws } = clientState;
  if (clientState.closed || ws.readyState !== WebSocket.OPEN) {
    return false;
  }
  if (ws.bufferedAmount > MAX_BACKPRESSURE_BYTES) {
    // Drop or close slow client to protect other clients
    ws.terminate();
    clientState.closed = true;
    return false;
  }
  ws.send(payloadString);
  return true;
};

const removeClient = (clientState) => {
  clientState.closed = true;
  const room = rooms.get(clientState.matchId);
  if (room) {
    room.delete(clientState);
    if (room.size === 0) {
      rooms.delete(clientState.matchId);
    }
  }
};

export const broadcastBall = (matchId, ballDoc) => {
  const room = rooms.get(matchId);
  if (!room || room.size === 0) {
    return;
  }

  const event = formatBallEvent(ballDoc);
  const payload = JSON.stringify(event);

  for (const clientState of room) {
    if (clientState.closed || clientState.ws.readyState !== WebSocket.OPEN) {
      removeClient(clientState);
      continue;
    }

    if (clientState.isBuffering) {
      if (clientState.buffer.length < MAX_BUFFER_SIZE) {
        clientState.buffer.push({ seq: event.seq, payload });
      }
      continue;
    }

    if (event.seq > clientState.lastSentSeq) {
      if (safeSend(clientState, payload)) {
        clientState.lastSentSeq = event.seq;
      }
    }
  }
};

export const broadcastMatchEvent = (matchId, eventObj) => {
  const room = rooms.get(matchId);
  if (!room || room.size === 0) {
    return;
  }

  const payload = JSON.stringify(eventObj);
  for (const clientState of room) {
    if (clientState.closed || clientState.ws.readyState !== WebSocket.OPEN) {
      removeClient(clientState);
      continue;
    }
    safeSend(clientState, payload);
  }
};

export const initWebSocketHub = (httpServer) => {
  if (wssInstance) {
    return wssInstance;
  }

  wssInstance = new WebSocketServer({ server: httpServer, path: '/ws' });

  wssInstance.on('connection', async (ws, req) => {
    let matchId = '';
    let since = 0;

    try {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      matchId = (url.searchParams.get('matchId') || '').trim();
      const sinceParam = url.searchParams.get('since');
      since = sinceParam === null ? 0 : Number(sinceParam);

      if (!matchId || Number.isNaN(since) || since < 0 || !Number.isInteger(since)) {
        ws.close(1008, 'Invalid matchId or since parameter');
        return;
      }

      const tokenParam = url.searchParams.get('token');
      const authHeader = req.headers.authorization;
      const token = tokenParam || (authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : null);

      if (token) {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
          ws.close(1011, 'Server auth configuration error');
          return;
        }
        try {
          ws.user = jwt.verify(token, secret);
        } catch {
          ws.close(1008, 'Invalid or expired token');
          return;
        }
      }
    } catch {
      ws.close(1008, 'Malformed connection URL');
      return;
    }

    ws.isAlive = true;
    ws.on('pong', () => {
      ws.isAlive = true;
    });

    const clientState = {
      ws,
      matchId,
      isBuffering: true,
      buffer: [],
      lastSentSeq: since,
      closed: false,
    };

    if (!rooms.has(matchId)) {
      rooms.set(matchId, new Set());
    }
    rooms.get(matchId).add(clientState);

    ws.on('close', () => removeClient(clientState));
    ws.on('error', () => removeClient(clientState));

    try {
      const match = await Match.findOne({ matchId }).select('lastSeq').lean();
      const replayCeiling = match ? match.lastSeq : 0;

      if (replayCeiling > since && !clientState.closed) {
        const missedBalls = await Ball.find({
          matchId,
          seq: { $gt: since, $lte: replayCeiling },
        })
          .sort({ seq: 1 })
          .lean();

        for (const ballDoc of missedBalls) {
          if (clientState.closed || ws.readyState !== WebSocket.OPEN) {
            break;
          }
          if (ballDoc.seq > clientState.lastSentSeq) {
            const payload = JSON.stringify(formatBallEvent(ballDoc));
            if (safeSend(clientState, payload)) {
              clientState.lastSentSeq = ballDoc.seq;
            }
          }
        }
      }

      if (!clientState.closed && ws.readyState === WebSocket.OPEN) {
        clientState.buffer.sort((a, b) => a.seq - b.seq);
        for (const item of clientState.buffer) {
          if (item.seq > clientState.lastSentSeq) {
            if (safeSend(clientState, item.payload)) {
              clientState.lastSentSeq = item.seq;
            }
          }
        }
      }

      clientState.buffer = [];
      clientState.isBuffering = false;
    } catch (error) {
      console.error(`WebSocket replay error for ${matchId}: ${error.message}`);
      removeClient(clientState);
      if (ws.readyState === WebSocket.OPEN) {
        ws.close(1011, 'Replay failed');
      }
    }
  });

  heartbeatTimer = setInterval(() => {
    if (!wssInstance) return;
    for (const ws of wssInstance.clients) {
      if (ws.isAlive === false) {
        ws.terminate();
        continue;
      }
      ws.isAlive = false;
      ws.ping();
    }
  }, HEARTBEAT_INTERVAL_MS);

  wssInstance.on('close', () => {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  });

  console.log('WebSocket hub initialized at /ws');
  return wssInstance;
};

export const closeWebSocketHub = () => {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
  if (wssInstance) {
    wssInstance.close();
    wssInstance = null;
  }
  rooms.clear();
};
