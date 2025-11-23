import { ColorScheme, FileType, NextjsType } from '../types/graph';

export const COLOR_SCHEMES = {
  default: {
    typescript: '#3178c6',
    javascript: '#f7df1e',
    'typescript-react': '#61dafb',
    'javascript-react': '#61dafb',
    test: '#9b59b6',
    types: '#95a5a6',
    style: '#e91e63',
    config: '#ff9800',
    asset: '#607d8b',
    external: '#34495e'
  },
  nextjs: {
    page: '#0070f3',
    layout: '#7928ca',
    template: '#ff0080',
    loading: '#f5a623',
    error: '#e74c3c',
    'not-found': '#e67e22',
    route: '#2ecc71',
    middleware: '#9b59b6',
    config: '#ff9800',
    api: '#3498db',
    'app-special': '#1abc9c',
    'pages-special': '#16a085'
  },
  metadata: {
    'client-component': '#60a5fa',
    'server-component': '#2563eb',
    'server-action': '#f97316',
    express: '#22c55e',
    nestjs: '#ef4444',
    fastify: '#6b7280'
  }
} as const;

export function getNodeColor(
  fileType: FileType,
  colorScheme: ColorScheme,
  nextjsType?: NextjsType
): string {
  if (colorScheme === 'nextjs' && nextjsType) {
    return COLOR_SCHEMES.nextjs[nextjsType] || COLOR_SCHEMES.default[fileType];
  }
  return COLOR_SCHEMES.default[fileType] || '#cccccc';
}

export function getFileTypeLabel(fileType: FileType): string {
  const labels: Record<FileType, string> = {
    typescript: 'TypeScript',
    javascript: 'JavaScript',
    'typescript-react': 'TypeScript React',
    'javascript-react': 'JavaScript React',
    test: 'Test File',
    types: 'Type Definitions',
    style: 'Stylesheet',
    config: 'Configuration',
    asset: 'Asset',
    external: 'External Dependency'
  };
  return labels[fileType] || fileType;
}

export function getNextjsTypeLabel(nextjsType: NextjsType): string {
  const labels: Record<NextjsType, string> = {
    page: 'Page',
    layout: 'Layout',
    template: 'Template',
    loading: 'Loading',
    error: 'Error',
    'not-found': 'Not Found',
    route: 'Route Handler',
    middleware: 'Middleware',
    config: 'Config',
    api: 'API Route',
    'app-special': 'App Special File',
    'pages-special': 'Pages Special File'
  };
  return labels[nextjsType] || nextjsType;
}

export function getLegendItems(colorScheme: ColorScheme) {
  if (colorScheme === 'nextjs') {
    const nextjsItems = Object.entries(COLOR_SCHEMES.nextjs).map(([type, color]) => ({
      label: getNextjsTypeLabel(type as NextjsType),
      color
    }));
    
    // Add metadata colors for Next.js scheme
    const metadataItems = [
      { label: 'Client Component', color: COLOR_SCHEMES.metadata['client-component'] },
      { label: 'Server Component', color: COLOR_SCHEMES.metadata['server-component'] },
      { label: 'Server Action', color: COLOR_SCHEMES.metadata['server-action'] },
      { label: 'Express', color: COLOR_SCHEMES.metadata.express },
      { label: 'NestJS', color: COLOR_SCHEMES.metadata.nestjs },
      { label: 'Fastify', color: COLOR_SCHEMES.metadata.fastify }
    ];
    
    return [...nextjsItems, ...metadataItems];
  }
  
  return Object.entries(COLOR_SCHEMES.default).map(([type, color]) => ({
    label: getFileTypeLabel(type as FileType),
    color
  }));
}