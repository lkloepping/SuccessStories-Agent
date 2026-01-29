/**
 * Represents a success metric or indicator from the story
 */
export interface SuccessMetric {
  /** Type of metric (e.g., 'time_saved', 'cost_reduction', 'performance', 'quality') */
  type: MetricType;
  
  /** Description of the metric */
  description: string;
  
  /** Quantitative value if available */
  value?: string;
  
  /** Unit of measurement if applicable */
  unit?: string;
  
  /** Before/after comparison if applicable */
  comparison?: {
    before: string;
    after: string;
  };
}

export enum MetricType {
  TIME_SAVED = 'time_saved',
  COST_REDUCTION = 'cost_reduction',
  PERFORMANCE = 'performance',
  QUALITY = 'quality',
  USER_SATISFACTION = 'user_satisfaction',
  EFFICIENCY = 'efficiency',
  RELIABILITY = 'reliability',
  SCALABILITY = 'scalability',
  OTHER = 'other'
}

/**
 * Creates a new success metric
 */
export function createSuccessMetric(
  type: MetricType,
  description: string,
  options?: {
    value?: string;
    unit?: string;
    comparison?: { before: string; after: string };
  }
): SuccessMetric {
  return {
    type,
    description,
    ...options
  };
}
