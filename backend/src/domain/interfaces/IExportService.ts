import { Story } from '../entities/Story.js';

/**
 * Slack Block Kit block type (simplified)
 */
export interface SlackBlock {
  type: string;
  text?: {
    type: string;
    text: string;
    emoji?: boolean;
  };
  elements?: Array<{
    type: string;
    text?: string | { type: string; text: string };
    url?: string;
  }>;
  fields?: Array<{
    type: string;
    text: string;
  }>;
}

/**
 * Export format options
 */
export type ExportFormat = 'markdown' | 'json' | 'html' | 'slack';

/**
 * Export options
 */
export interface ExportOptions {
  /** Include full conversation history */
  includeHistory?: boolean;
  
  /** Include metadata (timestamps, IDs) */
  includeMetadata?: boolean;
  
  /** Custom template name */
  template?: string;
}

/**
 * Interface for the export service.
 * Handles converting stories to various formats.
 */
export interface IExportService {
  /**
   * Export a story to Markdown format
   * @param story - The story to export
   * @param options - Export options
   * @returns Markdown string
   */
  toMarkdown(story: Story, options?: ExportOptions): string;
  
  /**
   * Export a story to JSON format
   * @param story - The story to export
   * @param options - Export options
   * @returns JSON string
   */
  toJSON(story: Story, options?: ExportOptions): string;
  
  /**
   * Export a story to HTML format
   * @param story - The story to export
   * @param options - Export options
   * @returns HTML string
   */
  toHTML(story: Story, options?: ExportOptions): string;
  
  /**
   * Export a story to Slack Block Kit format
   * @param story - The story to export
   * @param options - Export options
   * @returns Array of Slack blocks
   */
  toSlack(story: Story, options?: ExportOptions): SlackBlock[];
  
  /**
   * Export a story in the specified format
   * @param story - The story to export
   * @param format - The export format
   * @param options - Export options
   * @returns Formatted string or object
   */
  export(story: Story, format: ExportFormat, options?: ExportOptions): string | SlackBlock[];
}

/**
 * Service token for dependency injection
 */
export const EXPORT_SERVICE_TOKEN = 'IExportService';
