/**
 * Simple dependency injection container.
 * Supports singleton and transient service lifetimes.
 */

type Constructor<T> = new (...args: any[]) => T;
type Factory<T> = (container: ServiceContainer) => T;

interface ServiceRegistration<T> {
  factory: Factory<T>;
  lifetime: 'singleton' | 'transient';
  instance?: T;
}

export class ServiceContainer {
  private services = new Map<string, ServiceRegistration<any>>();
  private resolving = new Set<string>();

  /**
   * Register a service with a factory function
   * @param token - Service identifier
   * @param factory - Factory function that creates the service
   * @param lifetime - 'singleton' (default) or 'transient'
   */
  register<T>(
    token: string,
    factory: Factory<T>,
    lifetime: 'singleton' | 'transient' = 'singleton'
  ): this {
    this.services.set(token, { factory, lifetime });
    return this;
  }

  /**
   * Register a class as a service (auto-creates factory)
   * @param token - Service identifier
   * @param constructor - Class constructor
   * @param lifetime - 'singleton' (default) or 'transient'
   */
  registerClass<T>(
    token: string,
    constructor: Constructor<T>,
    lifetime: 'singleton' | 'transient' = 'singleton'
  ): this {
    return this.register(token, () => new constructor(), lifetime);
  }

  /**
   * Register an existing instance as a singleton
   * @param token - Service identifier
   * @param instance - The service instance
   */
  registerInstance<T>(token: string, instance: T): this {
    this.services.set(token, {
      factory: () => instance,
      lifetime: 'singleton',
      instance
    });
    return this;
  }

  /**
   * Resolve a service by token
   * @param token - Service identifier
   * @returns The service instance
   * @throws Error if service not found or circular dependency detected
   */
  resolve<T>(token: string): T {
    const registration = this.services.get(token);
    
    if (!registration) {
      throw new Error(`Service '${token}' is not registered`);
    }

    // Check for circular dependencies
    if (this.resolving.has(token)) {
      throw new Error(`Circular dependency detected for service '${token}'`);
    }

    // Return existing singleton instance if available
    if (registration.lifetime === 'singleton' && registration.instance) {
      return registration.instance;
    }

    // Create new instance
    this.resolving.add(token);
    try {
      const instance = registration.factory(this);
      
      // Cache singleton instances
      if (registration.lifetime === 'singleton') {
        registration.instance = instance;
      }
      
      return instance;
    } finally {
      this.resolving.delete(token);
    }
  }

  /**
   * Check if a service is registered
   * @param token - Service identifier
   */
  has(token: string): boolean {
    return this.services.has(token);
  }

  /**
   * Get all registered service tokens
   */
  getRegisteredServices(): string[] {
    return Array.from(this.services.keys());
  }

  /**
   * Clear all registrations and cached instances
   */
  clear(): void {
    this.services.clear();
    this.resolving.clear();
  }

  /**
   * Create a child container that inherits from this one
   */
  createChild(): ServiceContainer {
    const child = new ServiceContainer();
    // Copy parent registrations (not instances)
    for (const [token, reg] of this.services) {
      child.services.set(token, { ...reg, instance: undefined });
    }
    return child;
  }
}

// Global container instance
let globalContainer: ServiceContainer | null = null;

/**
 * Get the global service container
 */
export function getContainer(): ServiceContainer {
  if (!globalContainer) {
    globalContainer = new ServiceContainer();
  }
  return globalContainer;
}

/**
 * Set the global service container
 */
export function setContainer(container: ServiceContainer): void {
  globalContainer = container;
}

/**
 * Create a new service container
 */
export function createContainer(): ServiceContainer {
  return new ServiceContainer();
}
