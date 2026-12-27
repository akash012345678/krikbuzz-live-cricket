const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
const API_BASE_URL = rawBaseUrl.endsWith('/api') ? rawBaseUrl : `${rawBaseUrl}/api`;

export const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Request failed with status ${response.status}`);
  }

  return response.json();
};

export const checkHealth = () => apiRequest('/health');

export const signupUser = (payload) =>
  apiRequest('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const loginUser = (payload) =>
  apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const fetchCurrentUser = (token) =>
  apiRequest('/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const fetchMatch = (matchId) => apiRequest(`/matches/${matchId}`);

export const fetchMatchBalls = (matchId, since = 0) =>
  apiRequest(`/matches/${matchId}/balls?since=${since}`);

export const submitPrediction = (matchId, payload, token) =>
  apiRequest(`/matches/${matchId}/predictions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

export const fetchMyPredictions = (matchId, token) =>
  apiRequest(`/matches/${matchId}/predictions/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const fetchLeaderboard = (matchId) =>
  apiRequest(`/matches/${matchId}/leaderboard`);

export const fetchChatMessages = (matchId) =>
  apiRequest(`/matches/${matchId}/chat`);

export const sendChatMessage = (matchId, text, token) =>
  apiRequest(`/matches/${matchId}/chat`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ text }),
  });

export const askMatchQuestion = (matchId, question, token) =>
  apiRequest(`/matches/${matchId}/ask`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ question }),
  });

export default API_BASE_URL;
