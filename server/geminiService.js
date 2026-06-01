import { GoogleGenAI, Type } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error('GEMINI_API_KEY must be defined for the backend service.');
}

const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const retryWithBackoff = async (fn, attempt = 1) => {
  try {
    return await fn();
  } catch (error) {
    const message = String(error?.message || error);
    const isRetryable = error?.status === 503 || error?.code === 503 || error?.code === 'UNAVAILABLE' || /high demand|Unavailable|503/i.test(message);
    if (isRetryable && attempt < 3) {
      const delay = 1000 * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delay));
      return retryWithBackoff(fn, attempt + 1);
    }
    throw error;
  }
};

export const geminiService = {
  async generateSummary(text) {
    const response = await retryWithBackoff(() =>
      ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Analyze this educational content and provide a structured summary including: Key Points, Important Concepts, Easy Explanation, and Exam Prep Notes. Output in Markdown format. \n\n Content: ${text}`,
      })
    );
    return response.text;
  },

  async generateSummaryFromMultimodal(fileData) {
    const isPdf = fileData.mimeType === 'application/pdf' || fileData.mimeType.includes('pdf');
    const response = await retryWithBackoff(() =>
      ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          {
            inlineData: {
              mimeType: fileData.mimeType,
              data: fileData.data,
            },
          },
          {
            text: `You are an expert AI learning assistant. Analyze the uploaded ${isPdf ? 'document' : 'image'} (containing textbook pages, handwritten notes, educational material, or study guide).\nExtract all the key content and produce a beautifully formatted structured study page with:\n1. **Overview & Context** (1-2 sentences introduction)\n2. **Key Concepts Explained** (Explain 3-4 major definitions, terms, or processes with neat formatting)\n3. **Important Summary Points** / **Exam Prep Notes** (Actionable, scannable study bullets)\n4. **Simple Analogy** (An intuitive real-life analogy explaining the core lesson concept)\n\nEnsure the output is written in standard, clear Markdown with cohesive headings. If there are code blocks, equations, or diagrams described, represent them cleanly.`,
          },
        ],
      })
    );
    return response.text;
  },

  async generateQuiz(text, count = 5) {
    const response = await retryWithBackoff(() =>
      ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Generate a quiz with ${count} multiple-choice questions based on this content. Include the correct answer and a brief explanation for each. \n\n Content: ${text}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: ['question', 'options', 'correctAnswer', 'explanation'],
            },
          },
        },
      })
    );
    return JSON.parse(response.text || '[]');
  },

  async generateFlashcards(text) {
    const response = await retryWithBackoff(() =>
      ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Generate 5 flashcards for this content. Each flashcard should have a 'front' (question/term) and a 'back' (answer/definition). \n\n Content: ${text}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING },
                back: { type: Type.STRING },
              },
              required: ['front', 'back'],
            },
          },
        },
      })
    );
    return JSON.parse(response.text || '[]');
  },

  async generateTopics(text) {
    const response = await retryWithBackoff(() =>
      ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Extract a list of the most important topics and learning objectives from this educational content. Provide a bulleted list with brief descriptions for each. Output in Markdown format. \n\n Content: ${text}`,
      })
    );
    return response.text;
  },

  async generateExplanation(text) {
    const response = await retryWithBackoff(() =>
      ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Explain this content in very simple terms, as if you were explaining it to a young student. Use analogies and avoid complex jargon. Output in Markdown format. \n\n Content: ${text}`,
      })
    );
    return response.text;
  },

  async chatWithTutor(history, message) {
    const response = await retryWithBackoff(() =>
      ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          ...history.map((h) => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.content }] })),
          { role: 'user', parts: [{ text: message }] },
        ],
      })
    );
    return response.text;
  },
};
