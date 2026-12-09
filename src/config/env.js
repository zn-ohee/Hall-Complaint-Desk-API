require('dotenv').config();

const env = {
  port: parseInt(process.env.PORT || '3000', 10),
  databaseUrl: process.env.DATABASE_URL,
  dbSsl: process.env.DB_SSL === 'true',
  llmApiKey: (process.env.LLM_API_KEY || '').trim(),
  llmModel: (process.env.LLM_MODEL || 'gemini-3.5-flash-lite').trim(),
  llmTimeoutMs: parseInt(process.env.LLM_TIMEOUT_MS || '6000', 10),
};

if (!env.databaseUrl) {
  throw new Error('DATABASE_URL is required in .env');
}

module.exports = env;