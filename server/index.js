import express from 'express';
import cors from 'cors';
import { geminiService } from './geminiService.js';

const app = express();
const port = process.env.PORT || 3001;
const allowedOrigin = process.env.ALLOWED_ORIGIN || true;

app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json({ limit: '20mb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const handleRequest = (handler) => async (req, res) => {
  try {
    const data = await handler(req.body);
    res.json({ success: true, data });
  } catch (error) {
    console.error('Backend API error:', error);
    res.status(500).json({ success: false, error: error?.message || 'Internal server error' });
  }
};

app.post('/api/summary', handleRequest(async ({ text }) => geminiService.generateSummary(text)));
app.post('/api/multimodal-summary', handleRequest(async ({ fileData }) => geminiService.generateSummaryFromMultimodal(fileData)));
app.post('/api/quiz', handleRequest(async ({ text, count }) => geminiService.generateQuiz(text, count)));
app.post('/api/flashcards', handleRequest(async ({ text }) => geminiService.generateFlashcards(text)));
app.post('/api/topics', handleRequest(async ({ text }) => geminiService.generateTopics(text)));
app.post('/api/explanation', handleRequest(async ({ text }) => geminiService.generateExplanation(text)));
app.post('/api/chat', handleRequest(async ({ history, message }) => geminiService.chatWithTutor(history, message)));

app.listen(port, () => {
  console.log(`SmartStudy AI backend listening on port ${port}`);
});
