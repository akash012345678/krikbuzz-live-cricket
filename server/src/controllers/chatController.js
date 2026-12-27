import Match from '../models/Match.js';
import User from '../models/User.js';
import ChatMessage from '../models/ChatMessage.js';
import { moderateMessage } from '../services/moderationService.js';
import { broadcastMatchEvent } from '../websocket/wsHub.js';

const MAX_MESSAGE_LENGTH = 500;
const DEFAULT_HISTORY_LIMIT = 50;

export const postChatMessage = async (req, res, next) => {
  try {
    const { id: matchId } = req.params;
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';

    if (!rawText) {
      return res.status(400).json({ message: 'Message text is required' });
    }

    if (rawText.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        message: `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`,
      });
    }

    const matchExists = await Match.exists({ matchId });
    if (!matchExists) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const moderator = req.app?.locals?.moderateMessage || moderateMessage;
    const modResult = await moderator(rawText);

    if (modResult.decision === 'error') {
      return res.status(503).json({
        message: 'Moderation service unavailable; message was not sent',
      });
    }

    if (modResult.decision === 'rejected') {
      return res.status(422).json({
        message: 'Message rejected by moderation',
        reason: modResult.reason || 'Inappropriate content',
      });
    }

    const [saved, sender] = await Promise.all([
      ChatMessage.create({
        userId: req.user.id,
        matchId,
        text: rawText,
        moderationStatus: 'approved',
      }),
      User.findById(req.user.id).select('name').lean(),
    ]);

    const formatted = {
      _id: saved._id.toString(),
      matchId: saved.matchId,
      userId: saved.userId.toString(),
      senderName: sender?.name || 'Fan',
      text: saved.text,
      moderationStatus: saved.moderationStatus,
      createdAt: saved.createdAt,
    };

    broadcastMatchEvent(matchId, {
      type: 'chat_message',
      message: formatted,
    });

    return res.status(201).json({ message: formatted });
  } catch (error) {
    next(error);
  }
};

export const getChatMessages = async (req, res, next) => {
  try {
    const { id: matchId } = req.params;
    const limitParam = req.query.limit ? Number(req.query.limit) : DEFAULT_HISTORY_LIMIT;
    const limit = Number.isInteger(limitParam) && limitParam > 0 ? Math.min(limitParam, 100) : DEFAULT_HISTORY_LIMIT;

    const matchExists = await Match.exists({ matchId });
    if (!matchExists) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const docs = await ChatMessage.find({
      matchId,
      moderationStatus: 'approved',
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('userId', 'name')
      .lean();

    const messages = docs.reverse().map((doc) => ({
      _id: doc._id.toString(),
      matchId: doc.matchId,
      userId: doc.userId?._id?.toString() || doc.userId?.toString(),
      senderName: doc.userId?.name || 'Fan',
      text: doc.text,
      moderationStatus: doc.moderationStatus,
      createdAt: doc.createdAt,
    }));

    return res.status(200).json({ messages });
  } catch (error) {
    next(error);
  }
};
