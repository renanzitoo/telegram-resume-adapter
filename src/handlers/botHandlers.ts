import { Context } from 'telegraf';
import * as fs from 'fs';
import { UserSession } from '../types.js';
import { queryAdapterAI } from '../services/ai.js';
import { generatePDF } from '../services/pdf.js';

let baseResume: any;
try {
  baseResume = JSON.parse(fs.readFileSync('./myResume.json', 'utf-8'));
} catch (e) {
  baseResume = JSON.parse(fs.readFileSync('./baseResume.json', 'utf-8'));
}
const userSessions = new Map<number, UserSession>();

export function registerBotHandlers(bot: any) {
  bot.start((ctx: Context) => {
    ctx.reply('Hello! To generate an adapted resume, please use the command:\n\n/adapt [paste job description here]');
  });

  bot.help((ctx: Context) => {
    ctx.reply('Available commands:\n/start - Start the bot\n/adapt [job] - Adapt resume for a specific job description\n/help - Show this message');
  });

  bot.command('adapt', async (ctx: Context) => {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const messageText = (ctx.message as any)?.text || '';
    const text = messageText.split(/\s+/).slice(1).join(' ').trim();

    if (!text) {
      return ctx.reply('Please provide the job description after the command. Example:\n/adapt Fullstack Developer with 3 years of experience...');
    }

    userSessions.set(chatId, { jobDescription: text });
    
    return ctx.reply('Excellent! I received the job description.\nNow, select the desired language for the resume:', {
      reply_markup: {
        inline_keyboard: [
          [{ text: 'English 🇺🇸', callback_data: 'lang_en' }],
          [{ text: 'Portuguese 🇧🇷', callback_data: 'lang_pt' }]
        ]
      }
    });
  });

  bot.on('text', async (ctx: Context) => {
    const messageText = (ctx.message as any)?.text || '';
    if (messageText.startsWith('/')) return;

    ctx.reply('To adapt your resume for a specific job, use the command:\n/adapt [job description]\n\nOr use /help to see more options.');
  });

  bot.on('callback_query', async (ctx: Context) => {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const session = userSessions.get(chatId);
    const data = (ctx.callbackQuery as any).data;

    if (!session || !session.jobDescription) {
      return ctx.reply('Please send the job description first.');
    }

    const language = data === 'lang_pt' ? 'Portuguese' : 'English';
    await ctx.answerCbQuery();

    const statusMessage = await ctx.reply(`Analyzing job requirements in ${language}...`);

    const updateStatus = async (text: string) => {
      try {
        await ctx.telegram.editMessageText(chatId, statusMessage.message_id, undefined, text);
      } catch (error) {
        console.error('Error updating bot status:', error);
      }
    };

    try {
      await updateStatus(`Querying Artificial Intelligence to customize your resume...`);

      const parsedResponse = await queryAdapterAI(baseResume, session.jobDescription, language);

      await updateStatus(`Grouping skills and structuring layout...`);

      const labels = language === 'English' ? {
        summary: 'Professional Summary',
        experience: 'Professional Experience',
        projects: 'Projects',
        skills: 'Technical Skills',
        education: 'Education'
      } : {
        summary: 'Resumo Profissional',
        experience: 'Experiência Profissional',
        projects: 'Projetos',
        skills: 'Habilidades Técnicas',
        education: 'Educação'
      };

      const finalResume = {
        ...baseResume,
        ...parsedResponse,
        labels,
        personalInfo: {
          ...baseResume.personalInfo,
          ...(parsedResponse.personalInfo || {})
        }
      };

      const pdfPath = `./adapted_resume_${chatId}.pdf`;

      try {
        await updateStatus(`Generating PDF file with Puppeteer...`);
        await generatePDF(finalResume, pdfPath, language);
        
        const candidateName = baseResume.personalInfo.name || 'Resume';
        const jobTitle = parsedResponse.personalInfo?.role || 'Job';
        
        const suggestedFilename = `${candidateName} - ${jobTitle}.pdf`
          .replace(/[\\/:"*?<>|]/g, '_');

        await updateStatus(`Sending final resume to you...`);
        await ctx.replyWithDocument({ source: pdfPath, filename: suggestedFilename });
        await updateStatus(`Resume successfully adapted for "${jobTitle}".`);
      } finally {
        if (fs.existsSync(pdfPath)) fs.unlinkSync(pdfPath);
      }

      userSessions.delete(chatId);

    } catch (error: any) {
      console.error('Error during resume processing:', error);
      let errorMessage = `An error occurred while processing your request. Please verify if the job description is valid.`;
      if (error.name === 'APIConnectionTimeoutError' || error.message?.toLowerCase().includes('timeout') || error.code === 'ETIMEDOUT') {
        errorMessage = `The AI API took too long to respond (timeout). Please try again in a few moments.`;
      }
      await updateStatus(errorMessage);
      userSessions.delete(chatId);
    }
  });
}
