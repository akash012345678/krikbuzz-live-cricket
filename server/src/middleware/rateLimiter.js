const WINDOW_MS = 10000;
const MAX_MESSAGES = 5;

const userTimestamps = new Map();

export const chatRateLimiter = (req, res, next) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const now = Date.now();
  const timestamps = userTimestamps.get(userId) || [];
  const recent = timestamps.filter((ts) => now - ts < WINDOW_MS);

  if (recent.length >= MAX_MESSAGES) {
    userTimestamps.set(userId, recent);
    return res.status(429).json({
      message: 'Rate limit exceeded. Maximum 5 messages per 10 seconds.',
    });
  }

  recent.push(now);
  userTimestamps.set(userId, recent);
  next();
};
