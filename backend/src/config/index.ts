import { config as loadEnv } from 'dotenv';
import { z } from 'zod';

// Load environment variables
loadEnv();

/**
 * Configuration schema with validation
 */
const ConfigSchema = z.object({
  // Server
  port: z.number().default(3001),
  nodeEnv: z.enum(['development', 'production', 'test']).default('development'),
  
  // CORS
  corsOrigin: z.string().default('http://localhost:3000'),
  
  // LLM Provider
  llmProvider: z.enum(['openai', 'anthropic']).default('openai'),
  
  // OpenAI
  openaiApiKey: z.string().optional(),
  openaiModel: z.string().default('gpt-4-turbo-preview'),
  
  // Anthropic
  anthropicApiKey: z.string().optional(),
  anthropicModel: z.string().default('claude-3-sonnet-20240229'),
  
  // Storage
  storageProvider: z.enum(['file', 'memory']).default('file'),
  storagePath: z.string().default('./data/stories'),
});

export type AppConfig = z.infer<typeof ConfigSchema>;

/**
 * Parse and validate configuration from environment
 */
function parseConfig(): AppConfig {
  const rawConfig = {
    port: parseInt(process.env.PORT || '3001', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    llmProvider: process.env.LLM_PROVIDER || 'openai',
    openaiApiKey: process.env.OPENAI_API_KEY,
    openaiModel: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-3-sonnet-20240229',
    storageProvider: process.env.STORAGE_PROVIDER || 'file',
    storagePath: process.env.STORAGE_PATH || './data/stories',
  };

  const result = ConfigSchema.safeParse(rawConfig);
  
  if (!result.success) {
    console.error('Configuration validation failed:');
    console.error(result.error.format());
    throw new Error('Invalid configuration');
  }

  return result.data;
}

// Singleton config instance
let configInstance: AppConfig | null = null;

/**
 * Get the application configuration
 */
export function getConfig(): AppConfig {
  if (!configInstance) {
    configInstance = parseConfig();
  }
  return configInstance;
}

/**
 * Validate that required configuration for a provider is present
 */
export function validateProviderConfig(provider: 'openai' | 'anthropic'): void {
  const config = getConfig();
  
  if (provider === 'openai' && !config.openaiApiKey) {
    throw new Error('OPENAI_API_KEY is required when using OpenAI provider');
  }
  
  if (provider === 'anthropic' && !config.anthropicApiKey) {
    throw new Error('ANTHROPIC_API_KEY is required when using Anthropic provider');
  }
}

export default getConfig;
