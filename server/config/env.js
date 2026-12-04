const dotenv = require('dotenv');
const path = require('path');

// Load environment variables (.env.local takes precedence over .env)
const rootPath = path.resolve(__dirname, '../../');
dotenv.config({ path: path.join(rootPath, '.env.local') });
dotenv.config({ path: path.join(rootPath, '.env') });

const requiredVars = ['SUPABASE_URL', 'SUPABASE_KEY'];

const env = {
  PORT: parseInt(process.env.PORT, 10) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  SUPABASE_URL: process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  SUPABASE_KEY: process.env.SUPABASE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '',
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  LLM_PROVIDER: process.env.LLM_PROVIDER || 'gemini',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE, 10) || 10485760,
  UPLOAD_DIR: process.env.UPLOAD_DIR || './uploads',
  DEMO_STUDENT_EMAIL: process.env.DEMO_STUDENT_EMAIL || '',
  DEMO_STUDENT_PASSWORD: process.env.DEMO_STUDENT_PASSWORD || '',
  DEMO_ADMIN_EMAIL: process.env.DEMO_ADMIN_EMAIL || '',
  DEMO_ADMIN_PASSWORD: process.env.DEMO_ADMIN_PASSWORD || '',
};

function validateEnv() {
  const missing = requiredVars.filter((key) => !env[key]);
  if (missing.length > 0 && env.NODE_ENV === 'production') {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
  if (missing.length > 0) {
    console.warn(`⚠️  Missing environment variables: ${missing.join(', ')}`);
  }
}

validateEnv();

module.exports = env;
