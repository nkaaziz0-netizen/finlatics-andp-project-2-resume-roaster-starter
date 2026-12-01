
import Groq from 'groq-sdk';

export default async function handler(req, res) {
  // Only allow POST requests.
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method not allowed. Use POST.',
    });
  }

  try {
    // Check whether the API key exists.
    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        error: 'Groq API key is missing.',
      });
    }

    // Get the resume text sent by the frontend.
    const { resumeText } = req.body || {};

    // Validate the resume.
    if (!resumeText || typeof resumeText !== 'string') {
      return res.status(400).json({
        error: 'Please provide your resume text.',
      });
    }

    if (resumeText.trim().length < 200) {
      return res.status(400).json({
        error: 'Your resume must contain at least 200 characters.',
      });
    }

    console.log('[API] Resume received:', resumeText.length, 'characters');

    // Initialize Groq.
    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

    // Send the resume to Groq.
    const result = await groq.chat.completions.create({
      model,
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
4. Formatting or organization issues.
5. Skills or experience that could be presented better.

After the roast, give practical suggestions to improve the resume.

Be specific. Refer to actual content in the resume.
Do not invent experience, qualifications, or achievements.

Return your response as plain text, not JSON.`,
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

    console.log('[API] Roast generated successfully');

    return res.status(200).json({
      success: true,
      roast,
      model,
    });

  } catch (error) {
    console.error('[API] Resume roasting failed:', error);

    const status = Number(error?.status || error?.statusCode);

    if (status === 401) {
      return res.status(401).json({
        error: 'Groq API key is invalid.',
      });
    }

    if (status === 429) {
      return res.status(429).json({
        error: 'Groq rate limit reached. Please try again later.',
      });
    }

    return res.status(500).json({
      error: 'Something went wrong while analyzing your resume.',
    });
  }
}
