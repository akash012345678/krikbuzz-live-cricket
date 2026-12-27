import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchChatMessages, sendChatMessage } from '../services/api';

const ChatPanel = ({ matchId, latestChatMessage }) => {
  const { isAuthenticated, token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!matchId) return;
    setLoading(true);
    fetchChatMessages(matchId)
      .then((res) => setMessages(res.messages || []))
      .catch((err) => setError(err.message || 'Failed to load chat'))
      .finally(() => setLoading(false));
  }, [matchId]);

  useEffect(() => {
    if (!latestChatMessage || latestChatMessage.matchId !== matchId) return;
    setMessages((prev) => {
      if (prev.some((m) => m._id === latestChatMessage._id)) {
        return prev;
      }
      return [...prev, latestChatMessage];
    });
  }, [latestChatMessage, matchId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !token) return;

    setSending(true);
    setError('');
    try {
      const res = await sendChatMessage(matchId, trimmed, token);
      if (res.message) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === res.message._id)) {
            return prev;
          }
          return [...prev, res.message];
        });
      }
      setText('');
    } catch (err) {
      setError(err.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="rounded-2xl kb-card p-6 space-y-5 flex flex-col">
      <div className="border-b border-[var(--border-color)] pb-3.5">
        <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[var(--accent-primary)]">
          Community
        </p>
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Fan Chat</h2>
      </div>

      <div className="space-y-2.5 max-h-72 flex-1 overflow-y-auto pr-1">
        {loading ? (
          <p className="text-sm text-[var(--text-secondary)]">Loading chat...</p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">No messages yet. Start the conversation!</p>
        ) : (
          messages.map((msg) => (
            <div key={msg._id} className="rounded-xl kb-card-sub px-4 py-3 text-sm">
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--accent-primary)]">{msg.senderName}</span>
                <span>
                  {msg.createdAt
                    ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : ''}
                </span>
              </div>
              <p className="text-[var(--text-primary)] mt-1 break-words leading-relaxed">{msg.text}</p>
            </div>
          ))
        )}
      </div>

      {error && (
        <div
          role="alert"
          style={{
            backgroundColor: 'var(--status-error-soft)',
            borderColor: 'var(--status-error)',
            color: 'var(--status-error)',
          }}
          className="rounded-lg border px-3.5 py-2 text-xs font-medium"
        >
          {error}
        </div>
      )}

      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="flex gap-2 pt-1">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            placeholder="Share your thoughts on the match..."
            aria-label="Chat message"
            className="flex-1 rounded-xl kb-input px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="px-5 py-2.5 rounded-xl kb-btn-primary disabled:opacity-50 uppercase tracking-wider font-bold text-xs cursor-pointer"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </form>
      ) : (
        <p className="text-xs text-[var(--text-secondary)]">
          <Link to="/login" className="text-[var(--accent-primary)] hover:underline font-semibold">
            Sign in
          </Link>{' '}
          to join the live fan chat.
        </p>
      )}
    </section>
  );
};

export default ChatPanel;
