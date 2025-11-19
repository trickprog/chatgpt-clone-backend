import dotenv from 'dotenv';

dotenv.config();

interface Config {
  port: number;
  nodeEnv: string;
  clientUrl: string;
  supabase: {
    url: string;
    anonKey: string;
    serviceKey: string;
  };
  llmApiUrl: string;
  llmApiKey: string;
}

const config: Config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  supabase: {
    url: process.env.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
    serviceKey: process.env.SUPABASE_SERVICE_KEY || '',
  },
  // LLM API configuration (for future real integration)
  llmApiUrl: process.env.LLM_API_URL || 'https://api.llm-service.com/v1/chat',
  llmApiKey: process.env.LLM_API_KEY || '',
};

// Validate required environment variables
const requiredEnvVars = [
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_KEY',
];

requiredEnvVars.forEach((envVar) => {
  if (!process.env[envVar]) {
    console.warn(`Warning: ${envVar} is not set in environment variables`);
  }
});

// Optional LLM configuration warnings
if (!process.env.LLM_API_URL) {
  console.log('ℹ️  LLM_API_URL not set - using simulated LLM responses');
}

if (!process.env.LLM_API_KEY) {
  console.log('ℹ️  LLM_API_KEY not set - LLM integration is in simulation mode');
}

export default config;
