const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '';

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.error || response.statusText || 'Request failed');
  }

  return payload.data as T;
}

export const geminiService = {
  async generateSummary(text: string) {
    return await post<string>('/api/summary', { text });
  },

  async generateSummaryFromMultimodal(fileData: { mimeType: string; data: string }) {
    return await post<string>('/api/multimodal-summary', { fileData });
  },

  async generateQuiz(text: string, count: number = 5) {
    return await post<any[]>('/api/quiz', { text, count });
  },

  async generateFlashcards(text: string) {
    return await post<any[]>('/api/flashcards', { text });
  },

  async generateTopics(text: string) {
    return await post<string>('/api/topics', { text });
  },

  async generateExplanation(text: string) {
    return await post<string>('/api/explanation', { text });
  },

  async chatWithTutor(history: { role: string; content: string }[], message: string) {
    return await post<string>('/api/chat', { history, message });
  },
};
