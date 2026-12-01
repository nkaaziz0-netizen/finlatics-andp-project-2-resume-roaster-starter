import 'dotenv/config';
import express from 'express';
import Groq from 'groq-sdk';

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(express.json({ limit: '1mb' }));

console.log('[API] Groq API key loaded:', Boolean(process.env.GROQ_API_KEY));

app.post('/api/roast', async (request, response) => {
  try {
    const { resumeText } = request.body || {};

    if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length < 200) {
      return response.status(400).json({
        error: 'Please provide a resume with at least 200 characters.',
      });
    }

    if (!process.env.GROQ_API_KEY) {
      return response.status(500).json({
        error: 'Groq API key is missing. Add GROQ_API_KEY to your .env file.',
      });
    }

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

    const result = await groq.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: `You are an entertaining but helpful AI Resume Roaster.

Analyze the resume and give the candidate humorous, specific, practical feedback.
Be witty and honest, but never cruel or discriminatory.

Point out weak or vague bullet points, missing measurable achievements,
overused buzzwords, formatting issues, and opportunities to present skills better.
Refer only to content in the resume and never invent experience.
Do not return JSON or Markdown code fences. Return plain text only.`,
        },
        {
          role: 'user',
          content: `Roast and analyze this resume:\n\n${resumeText.trim()}`,
        },
      ],
      temperature: 0.7,
      max_completion_tokens: 2000,
    });

    const roast = result.choices[0]?.message?.content?.trim();

    if (!roast) {
      throw new Error('Groq returned an empty response.');
    }

    return response.status(200).json({
      success: true,
      roast,
      model,
    });
  } catch (error) {
    console.error('[API] Groq error:', error);

    const status = Number(error?.status || error?.statusCode);

    if (status === 401) {
      return response.status(401).json({
        error: 'Groq API key is invalid. Please check your API key.',
      });
    }

    if (status === 429) {
      return response.status(429).json({
        error: 'Groq rate limit reached. Please try again later.',
      });
    }

    if (status === 503 || status === 502) {
      return response.status(503).json({
        error: 'Groq is temporarily unavailable. Please try again in a few minutes.',
      });
    }

    return response.status(500).json({
      error: 'Something went wrong while analyzing your resume.',
    });
  }
});

app.listen(port, () => {
  console.log(`[API] Groq API server listening on http://localhost:${port}`);
});
