import * as dotenv from 'dotenv';
import OpenAI from 'openai';
import { Telegraf } from 'telegraf';

dotenv.config();

export const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN!;
export const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
export const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'deepseek/deepseek-v4-flash';

if (!TELEGRAM_TOKEN) {
  console.error('CRITICAL ERROR: TELEGRAM_TOKEN environment variable is not defined.');
  process.exit(1);
}

export const bot = new Telegraf(TELEGRAM_TOKEN, {
  handlerTimeout: 900000
});

export const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: OPENROUTER_API_KEY,
  defaultHeaders: {
    'HTTP-Referer': 'https://github.com/renan/bot-telegram-curriculo',
    'X-Title': 'Resume Adapter Bot',
  }
});
