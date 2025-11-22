#!/usr/bin/env node

import { analyzeProject, FileInfo } from './analyzer.js';
import { buildGraph } from './graph-builder.js';
import { generateHTML } from './html-generator.js';
import { promises as fs } from 'node:fs';
import * as path from 'node:path';

/**
 * Main CLI function
 */
async function main() {
  try {
    // Parse command line arguments
    const args = process.argv.slice(2);
    let targetDir: string | undefined;
    let ignoreBuildDirs = false;
    let colorScheme: 'default' | 'nextjs' = 'default';

    // Parse arguments
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === '--ignore-builds') {
        ignoreBuildDirs = true;
      } else if (arg === '--color-scheme' || arg === '--colors') {
        const scheme = args[i + 1];
        if (scheme === 'nextjs' || scheme === 'default') {
          colorScheme = scheme;
          i++; // Skip next arg
        } else {
          console.error(`Invalid color scheme: ${scheme}. Use 'default' or 'nextjs'`);
          process.exit(1);
        }
      } else if (!arg.startsWith('--')) {
        targetDir = arg;
      }
    }

    // Check if directory argument was provided
    if (!targetDir) {
      console.error('Usage: project-visualizer <directory-path> [options]');
      console.error('Options:');
      console.error('  --ignore-builds           Ignore common build directories (dist, build, .next, etc.)');
      console.error('  --color-scheme <scheme>   Color scheme: default or nextjs (default: default)');
      process.exit(1);
    }

    // Resolve to absolute path
    const absolutePath = path.resolve(targetDir);

    // Check if directory exists
    try {
      const stats = await fs.stat(absolutePath);
      if (!stats.isDirectory()) {
        console.error(`Error: ${targetDir} is not a directory`);
        process.exit(1);
      }
    } catch (error) {
      console.error(`Error: Directory ${targetDir} does not exist`);
      process.exit(1);
    }

    console.log(`Analyzing project: ${absolutePath}`);
    if (ignoreBuildDirs) {
      console.log('Ignoring build directories');
    }
    console.log(`Color scheme: ${colorScheme}`);

    // Analyze the project
    const files: FileInfo[] = await analyzeProject(absolutePath, { ignoreBuildDirs });
    console.log(`Found ${files.length} files`);

    // Build the graph data
    const graphData = buildGraph(files, colorScheme);
    console.log(`Built graph with ${graphData.nodes.length} nodes and ${graphData.edges.length} edges`);

    // Generate HTML visualization
    const projectName = path.basename(absolutePath);
    const html = await generateHTML(graphData, projectName, colorScheme);

    // Write HTML to output file
    const outputPath = path.join(process.cwd(), 'project-visualization.html');
    await fs.writeFile(outputPath, html, 'utf-8');

    console.log(`✓ Visualization generated successfully!`);
    console.log(`Output: ${outputPath}`);
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

// Execute main function
main();