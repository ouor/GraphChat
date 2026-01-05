import OpenAI from 'openai';
import { app } from 'electron';
import dotenv from 'dotenv';
import path from 'path';
import * as dbService from './dbService';

// Load Environment Variables (dev mode only usually, but good for local setup)
// In production, we should proper config management or safeStorage
dotenv.config({ path: path.join(process.cwd(), '.env') });

const apiKey = process.env.MAIN_VITE_OPENAI_API_KEY;

if (!apiKey) {
  console.warn('⚠️ No OpenAI API Key found in .env file!');
}

let openai: OpenAI | null = null;

if (apiKey) {
  try {
    openai = new OpenAI({
      apiKey: apiKey,
      dangerouslyAllowBrowser: false 
    });
  } catch (e) {
    console.warn('Failed to initialize OpenAI client:', e);
  }
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Generate a streaming response from OpenAI
 */
export async function streamChatCompletion(
  messages: ChatMessage[], 
  onChunk: (chunk: string) => void,
  model = 'gpt-4'
) {
  // 1. Try to ensure we have an OpenAI instance
  if (!openai) {
    const dbKey = dbService.getSetting('OPENAI_API_KEY');
    const finalKey = dbKey || apiKey; // DB Priority > Env

    if (finalKey) {
      try {
        openai = new OpenAI({ apiKey: finalKey, dangerouslyAllowBrowser: false });
      } catch (e) {
        console.warn('Failed to init OpenAI with DB key', e);
      }
    }
  }

  if (!openai) throw new Error('OpenAI API Key is missing. Please set it in Settings or .env.');

  const stream = await openai.chat.completions.create({
    model: model,
    messages: messages,
    stream: true,
  });

  let fullResponse = '';

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    if (content) {
      fullResponse += content;
      onChunk(content);
    }
  }

  return fullResponse;
}

/**
 * Generate a short title/summary for a node
 */
export async function generateSummary(text: string): Promise<string> {
  if (!openai) return text.slice(0, 20);

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'Summarize the following text in 3-5 words for a title.' },
        { role: 'user', content: text }
      ],
      max_tokens: 10,
    });
    return response.choices[0].message.content || text.slice(0, 20);
  } catch (e) {
    console.error('Summary generation failed:', e);
    return text.slice(0, 20);
  }
}
