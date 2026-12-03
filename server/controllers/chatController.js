import { generateGroundedChatReply } from '../services/retrieval.js';

export async function handleChat(req, res, next) {
  try {
    const { message, language } = req.body;
    const result = await generateGroundedChatReply(message, language);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
