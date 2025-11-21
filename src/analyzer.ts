import { promises as fs } from 'fs';
import * as path from 'path';

interface PathMapping {
  prefix: string;
  paths: string[];
}

interface TsConfig {
  compilerOptions?: {
    baseUrl?: string;
    paths?: Record<string, string[]>;
  };
}

export interface FileInfo {
  path: string;
  size: number;
  lines: number;
  imports: string[];
  importCount: Map<string, number>;
  externalImports: string[]; // External package names (e.g., 'react', 'lodash')
  importUsage: Map<string, number>; // File path -> total usage count of imports from that file
  fileType: 'typescript' | 'javascript' | 'typescript-react' | 'javascript-react' | 'test' | 'types' | 'style' | 'config' | 'asset' | 'external';
  nextjsType?: 'page' | 'layout' | 'template' | 'loading' | 'error' | 'not-found' | 'route' | 'middleware' | 'config' | 'api' | 'app-special' | 'pages-special';
}

/**
 * Detects Next.js special file types
 */
function getNextjsType(filePath: string, basename: string): FileInfo['nextjsType'] | undefined {
  // App Router special files
  const appRouterFiles = ['page', 'layout', 'template', 'loading', 'error', 'global-error', 'not-found', 'default'];
  const baseNameWithoutExt = basename.replace(/\.(tsx?|jsx?)$/, '');

  if (appRouterFiles.includes(baseNameWithoutExt)) {
    return baseNameWithoutExt as FileInfo['nextjsType'];
  }

  // Route handlers
  if (baseNameWithoutExt === 'route') {
    return 'route';
  }

  // Middleware
  if (baseNameWithoutExt === 'middleware') {
    return 'middleware';
  }

  // Next.js config
  if (basename.startsWith('next.config.')) {
    return 'config';
  }

  // Pages Router special files
  if (['_app', '_document', '_error', '404', '500'].includes(baseNameWithoutExt)) {
    return 'pages-special';
  }

  // API routes (pages/api directory)
  if (filePath.includes('/pages/api/') || filePath.includes('\\pages\\api\\')) {
    return 'api';
  }

  // App Router metadata files
  const metadataFiles = ['opengraph-image', 'twitter-image', 'icon', 'apple-icon', 'sitemap', 'robots', 'manifest'];
  if (metadataFiles.some(name => baseNameWithoutExt.startsWith(name))) {
    return 'app-special';
  }

  return undefined;
}

/**
 * Determines the file type based on path and extension
 */
function getFileType(filePath: string): 'typescript' | 'javascript' | 'typescript-react' | 'javascript-react' | 'test' | 'types' | 'style' | 'config' | 'asset' {
  const ext = path.extname(filePath);
  const basename = path.basename(filePath);

  // Test files (highest priority - check before other types)
  const testPatterns = [
    /\.test\./i, /\.spec\./i, /__tests__/i, /__test__/i,
    /\.test$/i, /\.spec$/i, /\/tests?\//i, /\/specs?\//i,
    /-test\./i, /-spec\./i, /\.e2e\./i, /\.integration\./i
  ];
  if (testPatterns.some(pattern => pattern.test(filePath))) {
    return 'test';
  }

  // Type definition files
  if (ext === '.d.ts' || basename.endsWith('.d.ts')) {
    return 'types';
  }

  // TypeScript React files (.tsx)
  if (['.tsx'].includes(ext)) {
    return 'typescript-react';
  }

  // TypeScript files (.ts)
  if (['.ts', '.mts', '.cts'].includes(ext)) {
    return 'typescript';
  }

  // JavaScript React files (.jsx)
  if (['.jsx'].includes(ext)) {
    return 'javascript-react';
  }

  // JavaScript files (.js)
  if (['.js', '.mjs', '.cjs'].includes(ext)) {
    return 'javascript';
  }

  // Style files
  if (['.css', '.scss', '.sass', '.less', '.styl', '.pcss'].includes(ext)) {
    return 'style';
  }

  // Asset files (images, fonts, etc.)
  if (['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico',
    '.woff', '.woff2', '.ttf', '.eot', '.otf',
    '.mp4', '.webm', '.ogg', '.mp3', '.wav',
    '.glsl', '.wasm'].includes(ext)) {
    return 'asset';
  }

  // Config files
  const configPatterns = [
    /config\./i, /\.config\./i, /\.rc$/i, /\.json$/i,
    /package\.json$/i, /tsconfig/i, /webpack/i, /vite/i,
    /\.ya?ml$/i, /\.toml$/i, /\.env/i
  ];
  if (configPatterns.some(pattern => pattern.test(basename))) {
    return 'config';
  }

  // Default to TypeScript (since we're analyzing TS/JS projects)
  return 'typescript';
}

/**
 * Analyzes file and returns both file type and Next.js type
 */
function analyzeFileType(filePath: string): { fileType: FileInfo['fileType']; nextjsType?: FileInfo['nextjsType'] } {
  const basename = path.basename(filePath);
  const fileType = getFileType(filePath);
  const nextjsType = getNextjsType(filePath, basename);

  return { fileType, nextjsType };
}

/**
 * Recursively scans a directory for JavaScript/TypeScript files
 */
async function scanDirectory(
  dirPath: string,
  projectRoot: string,
  files: string[] = [],
  options?: { ignoreBuildDirs?: boolean }
): Promise<string[]> {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    // Skip excluded directories
    if (entry.isDirectory()) {
      // Always skip node_modules and .git
      const alwaysExclude = ['node_modules', '.git'];

      // Build directories to exclude when --ignore-builds is used
      const buildDirs = [
        'dist', 'build', '.next', 'out', '.nuxt', '.output',
        '.vercel', '.netlify', 'coverage', '.cache', '.turbo',
        '.parcel-cache', '.vite', '.rollup.cache', '.webpack'
      ];

      const excludeDirs = options?.ignoreBuildDirs
        ? [...alwaysExclude, ...buildDirs]
        : alwaysExclude;

      if (excludeDirs.includes(entry.name)) {
        continue;
      }
      await scanDirectory(fullPath, projectRoot, files, options);
    } else if (entry.isFile()) {
      // Only include JS/TS files
      const ext = path.extname(entry.name);
      if (['.js', '.ts', '.jsx', '.tsx'].includes(ext)) {
        files.push(fullPath);
      }
    }
  }

  return files;
}

/**
 * Extracts imported identifiers from an import statement
 * Examples:
 * - import express from "express" -> ["express"]
 * - import * as controller from "..." -> ["controller"]
 * - import { a, b } from "..." -> ["a", "b"]
 * - import React, { useState } from "react" -> ["React", "useState"]
 * - import { a as b, c } from "..." -> ["b", "c"]
 * - import type { A, B } from "..." -> ["A", "B"]
 */
function extractImportedIdentifiers(importStatement: string): string[] {
  const identifiers: string[] = [];

  // Normalize line endings and collapse whitespace
  const normalized = importStatement.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();

  // Remove the 'from' part and everything after it
  const beforeFrom = normalized.split(/\s+from\s+/i)[0];
  if (!beforeFrom) return identifiers;

  // Remove 'import' keyword and optional 'type' keyword
  let importPart = beforeFrom.replace(/^\s*import\s+(?:type\s+)?/i, '').trim();

  // Handle namespace imports: import * as name
  const namespaceMatch = importPart.match(/^\*\s+as\s+(\w+)$/);
  if (namespaceMatch) {
    identifiers.push(namespaceMatch[1]);
    return identifiers;
  }

  // Separate default import from destructured imports
  // Pattern: "defaultName, { a, b }" or just "defaultName" or just "{ a, b }"
  let defaultImport: string | null = null;
  let destructuredPart: string | null = null;

  const destructuredMatch = importPart.match(/\{([^}]+)\}/);
  if (destructuredMatch) {
    destructuredPart = destructuredMatch[1];
    // Everything before the { is the default import
    const beforeBrace = importPart.substring(0, destructuredMatch.index).trim();
    if (beforeBrace && beforeBrace !== ',') {
      defaultImport = beforeBrace.replace(/,\s*$/, '').trim();
    }
  } else {
    // No braces, so it's a default import
    defaultImport = importPart.trim();
  }

  // Add default import if it exists
  if (defaultImport) {
    const defaultId = defaultImport.match(/^(\w+)/);
    if (defaultId) {
      identifiers.push(defaultId[1]);
    }
  }

  // Handle destructured imports: { a, b as c, d }
  if (destructuredPart) {
    const items = destructuredPart.split(',').map(i => i.trim()).filter(i => i.length > 0);
    for (const item of items) {
      // Remove 'type' keyword if present (for TypeScript type-only imports)
      const cleanItem = item.replace(/^type\s+/, '');

      // Handle 'as' renaming: "a as b" -> use "b"
      const asMatch = cleanItem.match(/^(\w+)\s+as\s+(\w+)$/);
      if (asMatch) {
        identifiers.push(asMatch[2]);
      } else {
        // Simple identifier
        const identifier = cleanItem.match(/^(\w+)$/);
        if (identifier) {
          identifiers.push(identifier[1]);
        }
      }
    }
  }

  return identifiers;
}

/**
 * Extracts import statements from file content with their identifiers
 */
export function extractImports(content: string): Array<{ path: string; identifiers: string[] }> {
  const imports: Array<{ path: string; identifiers: string[] }> = [];
  const seenPaths = new Set<string>();

  // Remove comments first to avoid false matches
  let cleanContent = content
    .replace(/\/\/.*$/gm, '') // Remove single-line comments
    .replace(/\/\*[\s\S]*?\*\//g, ''); // Remove multi-line comments

  // Pattern 1: import ... from "path" (handles multi-line imports)
  // Match everything between 'import' and 'from', then capture the path
  const importFromRegex = /import\s+([\s\S]*?)\s+from\s+(['"])([^'"]+)\2/g;
  let match: RegExpExecArray | null;
  while ((match = importFromRegex.exec(cleanContent)) !== null) {
    const importPath = match[3];
    const importStatement = match[0];
    if (!seenPaths.has(importPath)) {
      seenPaths.add(importPath);
      imports.push({
        path: importPath,
        identifiers: extractImportedIdentifiers(importStatement)
      });
    }
  }

  // Pattern 2: Side-effect imports - import "path"
  const sideEffectRegex = /import\s+(['"])([^'"]+)\1/g;
  while ((match = sideEffectRegex.exec(cleanContent)) !== null) {
    const importPath = match[2];
    if (!seenPaths.has(importPath)) {
      seenPaths.add(importPath);
      imports.push({
        path: importPath,
        identifiers: []
      });
    }
  }

  // Pattern 3: Dynamic imports - import("path")
  const dynamicRegex = /import\s*\(\s*(['"])([^'"]+)\1\s*\)/g;
  while ((match = dynamicRegex.exec(cleanContent)) !== null) {
    const importPath = match[2];
    if (!seenPaths.has(importPath)) {
      seenPaths.add(importPath);
      imports.push({
        path: importPath,
        identifiers: []
      });
    }
  }

  // Pattern 4: Re-exports - export ... from "path"
  const reExportRegex = /export\s+([\s\S]*?)\s+from\s+(['"])([^'"]+)\2/g;
  while ((match = reExportRegex.exec(cleanContent)) !== null) {
    const importPath = match[3];
    const exportStatement = match[0];
    if (!seenPaths.has(importPath)) {
      seenPaths.add(importPath);
      const identifiers = exportStatement.includes('{')
        ? extractImportedIdentifiers(exportStatement.replace(/^export/, 'import'))
        : [];
      imports.push({
        path: importPath,
        identifiers
      });
    }
  }

  return imports;
}

/**
 * Counts how many times each identifier is used in the content
 * Excludes usage in comments and strings
 */
function countIdentifierUsage(content: string, identifiers: string[]): Map<string, number> {
  const usageCount = new Map<string, number>();

  // Remove comments and strings to avoid false positives
  let cleanContent = content
    // Remove single-line comments
    .replace(/\/\/.*$/gm, '')
    // Remove multi-line comments
    .replace(/\/\*[\s\S]*?\*\//g, '')
    // Remove template literals
    .replace(/`(?:\\.|[^`\\])*`/g, '')
    // Remove strings
    .replace(/"(?:\\.|[^"\\])*"/g, '')
    .replace(/'(?:\\.|[^'\\])*'/g, '');

  for (const identifier of identifiers) {
    // Match identifier as a whole word (not part of another identifier)
    const regex = new RegExp(`\\b${identifier}\\b`, 'g');
    const matches = cleanContent.match(regex);
    const count = matches ? matches.length : 0;

    // Subtract 1 to exclude the import statement itself
    usageCount.set(identifier, Math.max(0, count - 1));
  }

  return usageCount;
}

/**
 * Reads and parses tsconfig.json or jsconfig.json
 */
async function readTsConfig(projectRoot: string): Promise<TsConfig | null> {
  const configFiles = ['tsconfig.json', 'jsconfig.json'];

  for (const configFile of configFiles) {
    const configPath = path.join(projectRoot, configFile);
    try {
      console.log(`Looking for config file: ${configPath}`);
      const content = await fs.readFile(configPath, 'utf-8');
      console.log(`✓ Found ${configFile} (${content.length} bytes)`);

      console.log(`Attempting to parse JSON...`);
      const parsed = JSON.parse(content) as TsConfig;
      console.log(`✓ Successfully parsed ${configFile}`);

      if (parsed.compilerOptions?.paths) {
        console.log(`✓ Found path mappings in ${configFile}:`, Object.keys(parsed.compilerOptions.paths));
      } else {
        console.log(`  No path mappings found in ${configFile}`);
      }

      return parsed;
    } catch (error) {
      if (error instanceof Error) {
        console.log(`  Error reading ${configFile}: ${error.message}`);
      } else {
        console.log(`  ${configFile} not found or invalid`);
      }
      continue;
    }
  }

  console.log('No valid tsconfig.json or jsconfig.json found');
  return null;
}

/**
 * Parses path mappings from tsconfig
 */
function parsePathMappings(tsConfig: TsConfig | null, projectRoot: string): PathMapping[] {
  if (!tsConfig?.compilerOptions?.paths) {
    return [];
  }

  const baseUrl = tsConfig.compilerOptions.baseUrl || '.';
  const baseUrlResolved = path.resolve(projectRoot, baseUrl);
  console.log(`Base URL: ${baseUrl} (resolved to: ${baseUrlResolved})`);

  const mappings: PathMapping[] = [];

  for (const [alias, targets] of Object.entries(tsConfig.compilerOptions.paths)) {
    // Store the prefix with wildcard info
    const prefix = alias;

    // Resolve target paths relative to baseUrl
    const resolvedPaths = targets.map(target => {
      const targetPath = target;
      const resolved = path.resolve(baseUrlResolved, targetPath.replace(/\/\*$/, ''));
      console.log(`  ${alias} → ${target} (resolved to: ${resolved})`);
      return resolved;
    });

    mappings.push({ prefix, paths: resolvedPaths });
  }

  console.log(`Configured ${mappings.length} path mapping(s)`);
  return mappings;
}

/**
 * Resolves an import path using path mappings to absolute path
 */
function resolveWithPathMappings(
  importPath: string,
  pathMappings: PathMapping[],
  projectRoot: string,
  scannedFiles: Set<string>
): string | null {
  for (const mapping of pathMappings) {
    let matches = false;
    let suffix = '';

    if (mapping.prefix.endsWith('/*')) {
      // Wildcard pattern like "@/*"
      const prefixWithoutWildcard = mapping.prefix.slice(0, -2); // "@/*" -> "@"
      if (importPath.startsWith(prefixWithoutWildcard + '/')) {
        matches = true;
        suffix = importPath.slice(prefixWithoutWildcard.length + 1); // Skip the "@/" part
      }
    } else {
      // Exact match like "@wardatrobe/schemas"
      if (importPath === mapping.prefix) {
        matches = true;
        suffix = '';
      }
    }

    if (matches) {
      for (const targetPath of mapping.paths) {
        // Build absolute path
        const absolutePath = path.join(targetPath, suffix);

        // Try with different extensions
        const extensions = ['.ts', '.tsx', '.js', '.jsx'];
        for (const ext of extensions) {
          const pathWithExt = absolutePath + ext;
          // Check if this file actually exists in our scanned files
          if (scannedFiles.has(pathWithExt)) {
            const relativePath = path.relative(projectRoot, pathWithExt);
            return relativePath;
          }
        }

        // Try index files
        for (const ext of extensions) {
          const indexPath = path.join(absolutePath, `index${ext}`);
          if (scannedFiles.has(indexPath)) {
            const relativePath = path.relative(projectRoot, indexPath);
            return relativePath;
          }
        }

        // If no extension, return as-is
        if (!path.extname(absolutePath)) {
          return path.relative(projectRoot, absolutePath);
        }
      }
    }
  }

  return null;
}

/**
 * Resolves any import path to a relative path from project root
 * Strategy: Convert everything to absolute paths first, then back to relative
 */
function resolveImportPath(
  importPath: string,
  currentFilePath: string,
  projectRoot: string,
  pathMappings: PathMapping[],
  scannedFiles: Set<string>
): string | null {
  let absolutePath: string;

  // Step 1: Resolve to absolute path
  if (importPath.startsWith('.')) {
    // Relative import: resolve relative to current file
    const currentDir = path.dirname(currentFilePath);
    absolutePath = path.resolve(currentDir, importPath);
  } else {
    // Non-relative import: try path mappings first
    const resolved = resolveWithPathMappings(importPath, pathMappings, projectRoot, scannedFiles);
    if (resolved) {
      // resolveWithPathMappings already returns relative path, convert back to absolute
      absolutePath = path.resolve(projectRoot, resolved);
    } else {
      // External package
      return null;
    }
  }

  // Step 2: Try to find the actual file with various extensions
  const ext = path.extname(absolutePath);

  if (!ext) {
    // No extension - try adding common extensions and check if file exists
    const extensions = ['.tsx', '.ts', '.jsx', '.js'];
    for (const extension of extensions) {
      const pathWithExt = absolutePath + extension;
      const relativePath = path.relative(projectRoot, pathWithExt);
      // Check if this file actually exists in our scanned files
      if (scannedFiles.has(pathWithExt)) {
        return relativePath;
      }
    }

    // Try index files
    for (const extension of extensions) {
      const indexPath = path.join(absolutePath, `index${extension}`);
      if (scannedFiles.has(indexPath)) {
        return path.relative(projectRoot, indexPath);
      }
    }
  } else {
    // Has extension - handle .js/.jsx that might actually be .ts/.tsx
    if (ext === '.js' || ext === '.jsx') {
      const tsExt = ext === '.js' ? '.ts' : '.tsx';
      const tsPath = absolutePath.slice(0, -ext.length) + tsExt;
      return path.relative(projectRoot, tsPath);
    }
  }

  // Return as-is
  return path.relative(projectRoot, absolutePath);
}

/**
 * Analyzes a project directory and extracts file information
 */
export async function analyzeProject(
  projectPath: string,
  options?: { ignoreBuildDirs?: boolean }
): Promise<FileInfo[]> {
  const projectRoot = path.resolve(projectPath);

  // Read tsconfig/jsconfig for path mappings
  console.log('\n=== Path Alias Configuration ===');
  const tsConfig = await readTsConfig(projectRoot);
  const pathMappings = parsePathMappings(tsConfig, projectRoot);
  console.log('================================\n');

  const files = await scanDirectory(projectRoot, projectRoot, [], options);
  const fileInfos: FileInfo[] = [];

  // Create a Set of scanned files for fast lookup
  const scannedFilesSet = new Set(files);

  // First pass: collect all file info
  for (const filePath of files) {
    const stats = await fs.stat(filePath);
    const content = await fs.readFile(filePath, 'utf-8');
    const rawImports = extractImports(content);

    // Count lines in the file
    const lines = content.split('\n').length;

    // Resolve imports to absolute paths relative to project root
    const resolvedImports: string[] = [];
    const externalImports: string[] = [];
    const importUsage = new Map<string, number>(); // File path -> total usage count

    for (const importInfo of rawImports) {
      const resolved = resolveImportPath(importInfo.path, filePath, projectRoot, pathMappings, scannedFilesSet);
      if (resolved !== null) {
        resolvedImports.push(resolved);
        // Count usage of imported identifiers
        if (importInfo.identifiers.length > 0) {
          const identifierUsage = countIdentifierUsage(content, importInfo.identifiers);
          let totalUsage = 0;
          for (const count of identifierUsage.values()) {
            totalUsage += count;
          }
          importUsage.set(resolved, (importUsage.get(resolved) || 0) + totalUsage);
        }
      } else if (!importInfo.path.startsWith('.')) {
        // This is an external package import
        externalImports.push(importInfo.path);
      }
    }

    // Count import occurrences (how many times each file is imported)
    const importCount = new Map<string, number>();
    for (const importPath of resolvedImports) {
      importCount.set(importPath, (importCount.get(importPath) || 0) + 1);
    }

    const { fileType, nextjsType } = analyzeFileType(filePath);

    const fileInfo = {
      path: path.relative(projectRoot, filePath),
      size: stats.size,
      lines,
      imports: [...new Set(resolvedImports)], // Remove duplicates
      importCount,
      externalImports: [...new Set(externalImports)], // Remove duplicates
      importUsage,
      fileType,
      nextjsType,
    }

    fileInfos.push(fileInfo);
  }

  return fileInfos;
}