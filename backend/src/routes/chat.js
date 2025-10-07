import express from 'express';
import {
  createChatSession,
  sendMessage,
  getChatHistory,
  getChatSessions,
  deleteChatSession,
  updateChatSession,
  getChatAnalytics
} from '../controllers/chatController.js';
import { verifyToken, subscriptionRateLimit } from '../middleware/index.js';

const router = express.Router();

// Apply authentication to all routes
router.use(verifyToken);

// Rate limiting based on subscription
const chatRateLimits = {
  free: { chats: 50, messages: 500 },
  pro: { chats: 500, messages: 5000 },
  premium: { chats: -1, messages: -1 }
};

// Chat session routes
router.post('/sessions', subscriptionRateLimit(chatRateLimits), createChatSession);
router.get('/sessions', getChatSessions);
router.get('/sessions/:sessionId', getChatHistory);
router.put('/sessions/:sessionId', updateChatSession);
router.delete('/sessions/:sessionId', deleteChatSession);

// Message routes
router.post('/sessions/:sessionId/messages', subscriptionRateLimit(chatRateLimits), sendMessage);

// Analytics routes
router.get('/analytics', getChatAnalytics);

export default router;