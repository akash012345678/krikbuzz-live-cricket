const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const getWebSocketUrl = (matchId, since = 0) => {
  const wsBase = (
    import.meta.env.VITE_WS_BASE_URL ||
    API_BASE_URL.replace(/^http/, 'ws').replace(/\/api\/?$/, '')
  ).replace(/\/+$/, '');
  return `${wsBase}/ws?matchId=${encodeURIComponent(matchId)}&since=${encodeURIComponent(since)}`;
};

export const createMatchSocket = ({ matchId, since = 0, onOpen, onMessage, onClose, onError }) => {
  const url = getWebSocketUrl(matchId, since);
  const ws = new WebSocket(url);

  ws.onopen = () => onOpen?.(ws);
  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage?.(data);
    } catch {
      // Ignore malformed JSON frames
    }
  };
  ws.onclose = (event) => onClose?.(event);
  ws.onerror = (event) => onError?.(event);

  return ws;
};
