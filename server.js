
import 'dotenv/config';
import express from 'express';
import Groq from 'groq-sdk';

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(express.json({ limit: '1mb' }));

console.log('[API] Groq API key loaded:', Boolean(process.env.GROQ_API_KEY));

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

app.post('/api/roast', async (request, response) => {
  try {
    console.log('[API] CHECKPOINT 1: Endpoint called');

    const { resumeText } = request.body;

    console.log('[API] CHECKPOINT 2: Resume received');
    console.log('[API] Resume length:', resumeText?.length);

    // Validate resume
    if (!resumeText || resumeText.trim().length < 200) {
      return response.status(400).json({
        error: 'Please provide a resume with at least 200 characters.',
      });
    }

    if (!process.env.GROQ_API_KEY) {
      return response.status(500).json({
        error: 'Groq API key is missing. Check your .env file.',
      });
    }

    console.log('[API] CHECKPOINT 3: Resume validation passed');
    console.log('[API] Sending resume to Groq...');

    const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

    const result = await groq.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: `You are an entertaining but helpful AI Resume Roaster.

Analyze the resume and give the candidate a humorous, witty roast.
Be playful, clever, and sarcastic, but never cruel or discriminatory.

Point out:
1. Weak or vague resume bullet points.
2. Missing measurable achievements.
3. Overused buzzwords and generic phrases.
4. Formatting or organization issues you can identify from the text.
5. Skills or experience that could be presented better.

After the roast, give practical suggestions to improve the resume.
Be specific and refer to actual content in the resume.
Do not invent experience, qualifications, or achievements.`,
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

    console.log('[API] CHECKPOINT 4: Groq response received');

    return response.json({
      success: true,
      roast: roast,
      model: model,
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
