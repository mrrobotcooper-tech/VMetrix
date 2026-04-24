import * as dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export const env = {
  ui: {
    baseUrl: required('UI_BASE_URL', 'https://www.saucedemo.com'),
    users: {
      standard: required('UI_USER_STANDARD', 'standard_user'),
      locked: required('UI_USER_LOCKED', 'locked_out_user'),
      problem: required('UI_USER_PROBLEM', 'problem_user'),
      performanceGlitch: required('UI_USER_PERF_GLITCH', 'performance_glitch_user'),
      error: required('UI_USER_ERROR', 'error_user'),
      visual: required('UI_USER_VISUAL', 'visual_user'),
    },
    password: required('UI_PASSWORD', 'secret_sauce'),
  },
  api: {
    baseUrl: required('API_BASE_URL', 'https://dummyjson.com'),
    validUsername: required('API_VALID_USERNAME', 'emilys'),
    validPassword: required('API_VALID_PASSWORD', 'emilyspass'),
  },
  isCI: process.env.CI === 'true' || process.env.CI === '1',
} as const;

export type AppEnv = typeof env;
