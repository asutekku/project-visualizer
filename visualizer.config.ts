import { SmartClusterConfig } from './src/clustering-strategies.js';

/**
 * Project Visualizer Configuration
 * 
 * This file defines the default settings for the project visualizer.
 * CLI arguments will override these defaults.
 */

export interface VisualizerConfig {
  /**
   * Color scheme for the visualization
   * - 'default': Generic color scheme for all projects
   * - 'nextjs': Optimized colors for Next.js projects
   */
  colorScheme: 'default' | 'nextjs';
  
  /**
   * Whether to ignore common build directories
   * (dist, build, .next, out, node_modules, etc.)
   */
  ignoreBuildDirs: boolean;
  
  /**
   * Smart clustering configuration
   */
  clustering: SmartClusterConfig;
  
  /**
   * Output file name (relative to current working directory)
   */
  outputFile: string;
}

/**
 * Default configuration
 */
export const defaultConfig: VisualizerConfig = {
  colorScheme: 'default',
  ignoreBuildDirs: false,
  clustering: {
    enableFrameworkDetection: true,
    enableDensityClustering: true,
    enableModuleDetection: false,
    enableArchitecturalLayers: false,
    densityThreshold: 15,
    clusteringPriority: ['framework', 'density', 'directory']
  },
  outputFile: 'project-visualization.html'
};

/**
 * Load user configuration from visualizer.config.ts in the project root
 * Falls back to default config if not found
 */
export async function loadConfig(projectRoot: string): Promise<VisualizerConfig> {
  try {
    const configPath = `${projectRoot}/visualizer.config.ts`;
    const userConfig = await import(configPath);
    
    // Merge user config with defaults
    return {
      ...defaultConfig,
      ...userConfig.default,
      clustering: {
        ...defaultConfig.clustering,
        ...(userConfig.default?.clustering || {})
      }
    };
  } catch (error) {
    // Config file not found or error loading - use defaults
    return defaultConfig;
  }
}