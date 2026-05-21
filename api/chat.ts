import OpenAI from 'openai';
import { SYSTEM_PROMPT } from './prompt';

// Vercel Serverless Function handler
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { messages } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Invalid or missing messages array' });
    }

    // Initialize OpenAI client using the environment variable
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    const reply = completion.choices[0].message;

    return res.status(200).json({ reply });
  } catch (error: any) {
    console.error('Error with OpenAI API:', error);
    return res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
}
