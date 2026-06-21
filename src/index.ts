import { bot } from './config.js';
import { cleanUpBrowser } from './services/pdf.js';
import { registerBotHandlers } from './handlers/botHandlers.js';

registerBotHandlers(bot);

const handleShutdown = async () => {
  await cleanUpBrowser();
  process.exit(0);
};

process.on('SIGINT', handleShutdown);
process.on('SIGTERM', handleShutdown);

bot.launch().then(() => {
  console.log('Resume Adapter Bot running with OpenRouter and DeepSeek.');
});
