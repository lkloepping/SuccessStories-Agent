import { Router, Request, Response } from 'express';
import { ServiceContainer } from '../../infrastructure/container/ServiceContainer.js';
import { ILLMProvider, LLM_PROVIDER_TOKEN } from '../../domain/interfaces/ILLMProvider.js';
import { IStorageProvider, STORAGE_PROVIDER_TOKEN } from '../../domain/interfaces/IStorageProvider.js';

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  services: {
    llm: ServiceStatus;
    storage: ServiceStatus;
  };
}

interface ServiceStatus {
  status: 'up' | 'down';
  name: string;
  latency?: number;
  error?: string;
}

/**
 * Create health check routes
 */
export function createHealthRoutes(container: ServiceContainer): Router {
  const router = Router();

  /**
   * GET /health
   * Basic health check
   */
  router.get('/', (req: Request, res: Response) => {
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString()
    });
  });

  /**
   * GET /health/detailed
   * Detailed health check with service status
   */
  router.get('/detailed', async (req: Request, res: Response) => {
    const llmProvider = container.resolve<ILLMProvider>(LLM_PROVIDER_TOKEN);
    const storageProvider = container.resolve<IStorageProvider>(STORAGE_PROVIDER_TOKEN);

    // Check LLM provider
    const llmStatus = await checkService('llm', llmProvider.name, async () => {
      return await llmProvider.isReady();
    });

    // Check storage provider
    const storageStatus = await checkService('storage', storageProvider.name, async () => {
      return await storageProvider.isReady();
    });

    // Determine overall status
    const allUp = llmStatus.status === 'up' && storageStatus.status === 'up';
    const allDown = llmStatus.status === 'down' && storageStatus.status === 'down';

    const health: HealthStatus = {
      status: allUp ? 'healthy' : allDown ? 'unhealthy' : 'degraded',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      services: {
        llm: llmStatus,
        storage: storageStatus
      }
    };

    const statusCode = health.status === 'healthy' ? 200 : 
                       health.status === 'degraded' ? 200 : 503;

    res.status(statusCode).json(health);
  });

  /**
   * GET /health/ready
   * Readiness probe for container orchestration
   */
  router.get('/ready', async (req: Request, res: Response) => {
    try {
      const storageProvider = container.resolve<IStorageProvider>(STORAGE_PROVIDER_TOKEN);
      const isReady = await storageProvider.isReady();

      if (isReady) {
        res.json({ ready: true });
      } else {
        res.status(503).json({ ready: false, reason: 'Storage not ready' });
      }
    } catch (error) {
      res.status(503).json({ ready: false, reason: 'Service check failed' });
    }
  });

  /**
   * GET /health/live
   * Liveness probe for container orchestration
   */
  router.get('/live', (req: Request, res: Response) => {
    res.json({ alive: true });
  });

  return router;
}

async function checkService(
  type: string,
  name: string,
  check: () => Promise<boolean>
): Promise<ServiceStatus> {
  const start = Date.now();
  try {
    const isUp = await check();
    return {
      status: isUp ? 'up' : 'down',
      name,
      latency: Date.now() - start
    };
  } catch (error) {
    return {
      status: 'down',
      name,
      latency: Date.now() - start,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}
