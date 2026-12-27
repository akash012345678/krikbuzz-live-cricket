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
    <section className="rounded-2xl card-3d p-6 space-y-5 flex flex-col">
      <div className="border-b border-[#B89A7C]/30 pb-3.5">
        <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#9B7052]">Community</p>
        <h2 className="font-editorial text-xl font-bold text-[#30231D]">Fan Chat</h2>
      </div>

      <div className="space-y-2.5 max-h-72 flex-1 overflow-y-auto pr-1">
        {loading ? (
          <p className="text-sm text-[#6E625B]">Loading chat...</p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-[#6E625B]">No messages yet. Start the conversation!</p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg._id}
              className="rounded-xl bg-[#FFFDF9] border border-[#B89A7C]/30 px-4 py-3 text-sm shadow-[0_2px_8px_-2px_rgba(48,35,29,0.05)]"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[#6E625B]">
                <span className="font-semibold text-[#6F4E37]">{msg.senderName}</span>
                <span>
                  {msg.createdAt
                    ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : ''}
                </span>
              </div>
              <p className="text-[#30231D] mt-1 break-words leading-relaxed">{msg.text}</p>
            </div>
          ))
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs text-rose-800"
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
            className="flex-1 rounded-xl border border-[#B89A7C]/45 bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#30231D] placeholder-[#A89A8D] shadow-inner focus:border-[#6F4E37] focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="px-5 py-2.5 rounded-xl btn-3d disabled:opacity-50 text-[#FFFDF9] uppercase tracking-wider font-semibold text-xs cursor-pointer"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </form>
      ) : (
        <p className="text-xs text-[#6E625B]">
          <Link to="/login" className="text-[#6F4E37] hover:underline font-semibold">
            Sign in
          </Link>{' '}
          to join the live fan chat.
        </p>
      )}
    </section>
  );
};

export default ChatPanel;
