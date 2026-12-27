import Match from '../models/Match.js';
import { answerMatchQuestion } from '../services/askMatchService.js';

const MAX_QUESTION_LENGTH = 300;

export const askMatch = async (req, res) => {
  try {
    const { id: matchId } = req.params;
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';

    if (!question) {
      return res.status(400).json({ message: 'Question is required' });
    }

    if (question.length > MAX_QUESTION_LENGTH) {
      return res.status(400).json({
        message: `Question cannot exceed ${MAX_QUESTION_LENGTH} characters`,
      });
    }

    const matchExists = await Match.exists({ matchId });
    if (!matchExists) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const customAskFn = req.app?.locals?.askMatchFn;
    const result = await answerMatchQuestion(matchId, question, customAskFn);

    return res.status(200).json({ answer: result.answer });
  } catch (error) {
    return res.status(503).json({
      message: 'AI service is currently unavailable. Please try again later.',
    });
  }
};
