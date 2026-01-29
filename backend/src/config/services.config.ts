import { ServiceContainer } from '../infrastructure/container/ServiceContainer.js';
import { getConfig } from './index.js';

// Import service tokens
import { LLM_PROVIDER_TOKEN } from '../domain/interfaces/ILLMProvider.js';
import { STORAGE_PROVIDER_TOKEN } from '../domain/interfaces/IStorageProvider.js';
import { CONVERSATION_SERVICE_TOKEN } from '../domain/interfaces/IConversationService.js';
import { EXPORT_SERVICE_TOKEN } from '../domain/interfaces/IExportService.js';

// Import implementations
import { OpenAIProvider } from '../infrastructure/llm/OpenAIProvider.js';
import { AnthropicProvider } from '../infrastructure/llm/AnthropicProvider.js';
import { FileStorageProvider } from '../infrastructure/storage/FileStorageProvider.js';
import { InMemoryStorageProvider } from '../infrastructure/storage/InMemoryStorageProvider.js';
import { ConversationService } from '../application/services/ConversationService.js';
import { ExportService } from '../application/services/ExportService.js';

/**
 * Configure all services in the container based on environment configuration
 */
export function configureServices(container: ServiceContainer): void {
  const config = getConfig();

  // Register LLM Provider based on config
  if (config.llmProvider === 'openai') {
    container.register(LLM_PROVIDER_TOKEN, () => new OpenAIProvider(
      config.openaiApiKey!,
      config.openaiModel
    ));
  } else if (config.llmProvider === 'anthropic') {
    container.register(LLM_PROVIDER_TOKEN, () => new AnthropicProvider(
      config.anthropicApiKey!,
      config.anthropicModel
    ));
  }

  // Register Storage Provider based on config
  if (config.storageProvider === 'file') {
    container.register(STORAGE_PROVIDER_TOKEN, () => new FileStorageProvider(
      config.storagePath
    ));
  } else if (config.storageProvider === 'memory') {
    container.register(STORAGE_PROVIDER_TOKEN, () => new InMemoryStorageProvider());
  }

  // Register Application Services
  container.register(CONVERSATION_SERVICE_TOKEN, (c) => new ConversationService(
    c.resolve(LLM_PROVIDER_TOKEN),
    c.resolve(STORAGE_PROVIDER_TOKEN)
  ));

  container.register(EXPORT_SERVICE_TOKEN, () => new ExportService());
}

/**
 * Get a pre-configured container with all services registered
 */
export function createConfiguredContainer(): ServiceContainer {
  const container = new ServiceContainer();
  configureServices(container);
  return container;
}
