import { GraphData, ColorScheme } from './graph-builder.js';

/**
 * Generates a standalone HTML file with embedded sigma.js visualization
 */
export function generateHTML(graphData: GraphData, projectName: string, initialColorScheme: ColorScheme = 'default'): string {
  // Convert Map to array for JSON serialization
  const graphDataForJSON = {
    ...graphData,
    externalDependencies: Array.from(graphData.externalDependencies.entries())
  };
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Project Visualization - ${escapeHtml(projectName)}</title>
  <style>
    body {
      margin: 0;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    }
    
    #sigma-container {
      width: 100vw;
      height: 100vh;
      background: #1a1a1a;
    }
    
    #title-overlay {
      position: absolute;
      top: 20px;
      left: 20px;
      padding: 15px 25px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      border-radius: 8px;
      font-size: 24px;
      font-weight: 600;
      z-index: 1000;
      backdrop-filter: blur(10px);
    }
    
    #info-overlay {
      position: absolute;
      bottom: 20px;
      left: 20px;
      padding: 10px 15px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      border-radius: 6px;
      font-size: 14px;
      z-index: 1000;
      backdrop-filter: blur(10px);
    }
    
    #file-details {
      position: absolute;
      bottom: 20px;
      left: 20px;
      padding: 15px 20px;
      background: rgba(0, 0, 0, 0.85);
      color: white;
      border-radius: 8px;
      font-size: 14px;
      z-index: 1001;
      backdrop-filter: blur(10px);
      display: none;
      min-width: 300px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
    }
    
    #file-details.visible {
      display: block;
    }
    
    #file-details h3 {
      margin: 0 0 10px 0;
      font-size: 16px;
      font-weight: 600;
      color: #4287f5;
      word-break: break-all;
    }
    
    #file-details .detail-row {
      display: flex;
      justify-content: space-between;
      margin: 6px 0;
      padding: 4px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    #file-details .detail-label {
      color: #aaa;
      font-weight: 500;
    }
    
    #file-details .detail-value {
      color: #fff;
      font-weight: 600;
    }
    
    #file-details .close-btn {
      position: absolute;
      top: 10px;
      right: 10px;
      background: none;
      border: none;
      color: #aaa;
      font-size: 20px;
      cursor: pointer;
      padding: 0;
      width: 24px;
      height: 24px;
      line-height: 20px;
      text-align: center;
    }
    
    #file-details .close-btn:hover {
      color: #fff;
    }
    
    
    #controls {
      position: absolute;
      top: 20px;
      right: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      z-index: 1000;
    }
    
    .control-btn {
      padding: 10px 15px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      backdrop-filter: blur(10px);
      transition: all 0.2s;
    }
    
    .control-btn:hover {
      background: rgba(0, 0, 0, 0.85);
      border-color: rgba(255, 255, 255, 0.4);
    }
    
    #color-scheme-select {
      padding: 10px 15px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 6px;
      font-size: 14px;
      backdrop-filter: blur(10px);
      cursor: pointer;
      transition: all 0.2s;
    }
    
    #color-scheme-select:hover {
      background: rgba(0, 0, 0, 0.85);
      border-color: rgba(255, 255, 255, 0.4);
    }
    
    #color-scheme-select option {
      background: #1a1a1a;
      color: white;
    }
    
    #circular-deps-panel {
      position: absolute;
      top: 80px;
      right: 20px;
      max-width: 350px;
      max-height: 400px;
      overflow-y: auto;
      padding: 15px;
      background: rgba(0, 0, 0, 0.85);
      color: white;
      border: 2px solid #e74c3c;
      border-radius: 8px;
      z-index: 1000;
      backdrop-filter: blur(10px);
      display: none;
    }
    
    #circular-deps-panel.visible {
      display: block;
    }
    
    #circular-deps-panel h3 {
      margin: 0 0 10px 0;
      font-size: 16px;
      color: #e74c3c;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    #circular-deps-panel .warning-icon {
      font-size: 20px;
    }
    
    #circular-deps-panel .cycle {
      margin: 10px 0;
      padding: 10px;
      background: rgba(231, 76, 60, 0.1);
      border-left: 3px solid #e74c3c;
      border-radius: 4px;
      font-size: 12px;
    }
    
    #circular-deps-panel .cycle-path {
      color: #fff;
      word-break: break-all;
      line-height: 1.6;
    }
    
    #circular-deps-panel .cycle-arrow {
      color: #e74c3c;
      margin: 0 4px;
    }
    
    #circular-deps-panel .close-btn {
      position: absolute;
      top: 10px;
      right: 10px;
      background: none;
      border: none;
      color: #aaa;
      font-size: 20px;
      cursor: pointer;
      padding: 0;
      width: 24px;
      height: 24px;
    }
    
    #circular-deps-panel .close-btn:hover {
      color: #fff;
    }
    
    #legend {
      position: absolute;
      top: 80px;
      left: 20px;
      padding: 15px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      border-radius: 8px;
      font-size: 13px;
      z-index: 1000;
      backdrop-filter: blur(10px);
      display: none;
    }
    
    #legend.visible {
      display: block;
    }
    
    #legend h4 {
      margin: 0 0 10px 0;
      font-size: 14px;
      font-weight: 600;
    }
    
    #legend .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 6px 0;
    }
    
    #legend .legend-line {
      width: 30px;
      height: 3px;
      border-radius: 2px;
    }
    
    .panel-hidden {
      display: none !important;
    }
    
    /* Label styling with background for better readability */
    .sigma-labels {
      pointer-events: none;
    }
    
    #search-container {
      position: absolute;
      top: 80px;
      left: 20px;
      z-index: 1000;
    }
    
    #search-input {
      padding: 10px 15px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 6px;
      font-size: 14px;
      width: 250px;
      backdrop-filter: blur(10px);
    }
    
    #search-input:focus {
      outline: none;
      border-color: #3498db;
    }
    
    #search-input::placeholder {
      color: #aaa;
    }
  </style>
</head>
<body>
  <div id="title-overlay">${escapeHtml(projectName)}</div>
  <div id="search-container">
    <input type="text" id="search-input" placeholder="🔍 Search files..." />
  </div>
  <div id="sigma-container"></div>
  <div id="info-overlay">
    Nodes: ${graphData.nodes.length} | Edges: ${graphData.edges.length} | Circular Deps: ${graphData.circularDependencies.length}
  </div>
  <div id="controls">
    <select id="color-scheme-select" onchange="changeColorScheme(this.value)">
      <option value="default" ${initialColorScheme === 'default' ? 'selected' : ''}>🎨 Default Colors</option>
      <option value="nextjs" ${initialColorScheme === 'nextjs' ? 'selected' : ''}>⚡ Next.js Colors</option>
    </select>
    <button class="control-btn" onclick="resetCamera()">Reset View</button>
    <button class="control-btn" onclick="toggleLegend()">📖 Legend</button>
    <button class="control-btn" onclick="toggleCircularDeps()" style="border-color: ${graphData.circularDependencies.length > 0 ? '#e74c3c' : 'rgba(255, 255, 255, 0.2)'}">
      ⚠️ Circular Deps Panel (${graphData.circularDependencies.length})
    </button>
    <button class="control-btn" id="highlight-circular-btn" onclick="highlightCircularDeps()" style="border-color: ${graphData.circularDependencies.length > 0 ? '#e74c3c' : 'rgba(255, 255, 255, 0.2)'}">
      🔴 Highlight Circular Deps
    </button>
    <button class="control-btn" id="toggle-tests-btn" onclick="toggleTestFiles()">
      🧪 Hide Tests
    </button>
    <button class="control-btn" id="toggle-external-btn" onclick="toggleExternalNodes()">
      📦 Hide External Deps
    </button>
    <button class="control-btn" id="highlight-orphans-btn" onclick="highlightOrphans()">
      🏝️ Highlight Orphans
    </button>
    <button class="control-btn" onclick="toggleExternalDepsPanel()">
      📋 External Deps List (${Object.keys(Object.fromEntries(graphData.externalDependencies)).length})
    </button>
  </div>
  <div id="external-deps-panel" class="panel-hidden" style="position: absolute; top: 80px; right: 20px; max-width: 350px; max-height: 400px; overflow-y: auto; padding: 15px; background: rgba(0, 0, 0, 0.85); color: white; border: 2px solid #3498db; border-radius: 8px; z-index: 1000; backdrop-filter: blur(10px);">
    <button class="close-btn" onclick="document.getElementById('external-deps-panel').classList.add('panel-hidden')" style="position: absolute; top: 10px; right: 10px; background: none; border: none; color: #aaa; font-size: 20px; cursor: pointer; padding: 0; width: 24px; height: 24px;">×</button>
    <h3 style="margin: 0 0 10px 0; font-size: 16px; color: #3498db; display: flex; align-items: center; gap: 8px;">
      <span style="font-size: 20px;">📦</span> External Dependencies
    </h3>
    <div id="external-deps-list"></div>
  </div>
  <div id="circular-deps-panel">
    <button class="close-btn" onclick="document.getElementById('circular-deps-panel').classList.remove('visible')">×</button>
    <h3><span class="warning-icon">⚠️</span> Circular Dependencies</h3>
    <div id="circular-deps-list"></div>
  </div>
  <div id="legend">
    <!-- Legend content will be dynamically generated based on color scheme -->
  </div>
  <div id="file-details">
    <button class="close-btn" onclick="document.getElementById('file-details').classList.remove('visible')">×</button>
    <h3 id="file-name"></h3>
    <div class="detail-row">
      <span class="detail-label">File Size:</span>
      <span class="detail-value" id="file-size"></span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Lines:</span>
      <span class="detail-value" id="file-lines"></span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Imports:</span>
      <span class="detail-value" id="file-imports"></span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Imported By:</span>
      <span class="detail-value" id="file-imported-by"></span>
    </div>
    <div id="import-usage-section" style="margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.2);"></div>
  </div>
  
  <script type="importmap">
    {
      "imports": {
        "sigma": "https://cdnjs.cloudflare.com/ajax/libs/sigma.js/3.0.0/sigma.min.js",
        "graphology": "https://cdn.jsdelivr.net/npm/graphology@0.26.0/dist/graphology.umd.min.js",
        "graphologyLibrary": "https://cdn.jsdelivr.net/npm/graphology-library/dist/graphology-library.min.js"
      }
    }
  </script>
  
  <script type="module">
    import * as sigma from 'sigma';
    import 'graphology';
    import 'graphologyLibrary';
    
    // Graph data embedded from analysis
    const graphData = ${JSON.stringify(graphDataForJSON, null, 2)};
    // Convert externalDependencies array back to Map
    graphData.externalDependencies = new Map(graphData.externalDependencies);
    
    // Current color scheme
    let currentColorScheme = '${initialColorScheme}';
    
    // Color scheme definitions
    const colorSchemes = {
      default: {
        'typescript': '#2196f3',
        'typescript-react': '#1976d2',
        'javascript': '#00bcd4',
        'javascript-react': '#0097a7',
        'types': '#3f51b5',
        'style': '#9c27b0',
        'asset': '#009688',
        'config': '#795548',
        'test': '#ff9800',
        'external': '#f44336'
      },
      nextjs: {
        'typescript': '#2563eb',
        'typescript-react': '#1d4ed8',
        'javascript': '#0ea5e9',
        'javascript-react': '#0284c7',
        'types': '#4f46e5',
        'style': '#a855f7',
        'asset': '#06b6d4',
        'config': '#78716c',
        'test': '#fb923c',
        'external': '#dc2626',
        // Next.js special types
        'page': '#10b981',
        'layout': '#8b5cf6',
        'template': '#a78bfa',
        'loading': '#06b6d4',
        'error': '#ef4444',
        'not-found': '#f97316',
        'route': '#3b82f6',
        'middleware': '#ec4899',
        'nextjs-config': '#f59e0b',
        'api': '#6366f1',
        'app-special': '#14b8a6',
        'pages-special': '#f43f5e'
      }
    };
    
    // Get color for a node based on current scheme
    function getNodeColor(node) {
      const scheme = colorSchemes[currentColorScheme];
      
      // For Next.js scheme, check for special Next.js types first
      if (currentColorScheme === 'nextjs' && node.nextjsType) {
        const specialColor = scheme[node.nextjsType];
        if (specialColor) return specialColor;
      }
      
      // Fall back to file type color
      return scheme[node.fileType] || scheme['typescript'];
    }
    
    // Create a new directed graph instance to show import direction
    const graph = new graphology.MultiDirectedGraph();
    
    // Add all nodes with metadata including cluster, test flag, orphan status, and external deps
    graphData.nodes.forEach(node => {
      const nodeColor = getNodeColor(node);
      graph.addNode(node.id, {
        label: node.label,
        size: node.size,
        x: node.x,
        y: node.y,
        color: nodeColor,
        lines: node.lines,
        imports: node.imports,
        importedBy: node.importedBy,
        fileSize: node.fileSize,
        cluster: node.cluster,
        isTest: node.isTest,
        isOrphan: node.isOrphan,
        isExternal: node.isExternal,
        fileType: node.fileType,
        nextjsType: node.nextjsType,
        externalDependencies: node.externalDependencies,
        hidden: false,
        originalColor: nodeColor,
        hoverBackgroundColor: '#ffffff',
        labelColor: '#ffffff'
      });
    });
    
    // Add all edges with improved styling based on usage
    graphData.edges.forEach(edge => {
      try {
        // Edge thickness based on size (which now includes usage multiplier)
        const edgeSize = Math.min(5, Math.max(1, edge.size * 0.5));
        
        // Edge color: red for circular, intensity based on usage for normal
        let edgeColor;
        if (edge.isCircular) {
          edgeColor = '#e74c3c';
        } else {
          // Color intensity based on usage count
          const usageIntensity = edge.usageCount ? Math.min(255, 100 + Math.log10(edge.usageCount + 1) * 50) : 100;
          edgeColor = \`rgb(\${usageIntensity}, \${usageIntensity}, \${usageIntensity})\`;
        }
        
        graph.addEdge(edge.source, edge.target, {
          size: edge.isCircular ? edgeSize * 1.5 : edgeSize,
          color: edgeColor,
          type: 'arrow',
          isCircular: edge.isCircular || false,
          usageCount: edge.usageCount || 0
        });
      } catch (e) {
        // Skip edges with missing nodes
        console.warn('Skipping edge:', edge.id, e.message);
      }
    });
    
    // Apply ForceAtlas2 layout with optimized settings for clustering
    const settings = graphologyLibrary.layoutForceAtlas2.inferSettings(graph);

    graphologyLibrary.layoutForceAtlas2.assign(graph, {
      iterations: 10000,
      settings: {
        ...settings,
        barnesHutOptimize: true,
        barnesHutTheta: 1,
        scalingRatio: 50,
        strongGravityMode: true,
        gravity: 1,
        slowDown: 2,
        linLogMode: false,
        adjustSizes: true,
        outboundAttractionDistribution: false
      }
    });
    
    // Helper function to draw rounded rectangles
    function drawRoundRect(ctx, x, y, width, height, radius) {
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + width - radius, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
      ctx.lineTo(x + width, y + height - radius);
      ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      ctx.lineTo(x + radius, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }
    
    // Custom hover renderer - draws labels with colored backgrounds
    function drawHover(context, data, settings) {
      const size = settings.labelSize;
      const font = settings.labelFont;
      const weight = settings.labelWeight;
      const label = data.label;
      
      // Get node attributes to determine background color
      const nodeAttrs = graph.getNodeAttributes(data.key);
      const bgColor = nodeAttrs.hoverBackgroundColor || '#ffffff';
      
      // Draw label background with shadow
      context.beginPath();
      context.fillStyle = bgColor;
      context.shadowOffsetX = 0;
      context.shadowOffsetY = 2;
      context.shadowBlur = 8;
      context.shadowColor = '#000';
      
      context.font = \`\${weight} \${size}px \${font}\`;
      const labelWidth = context.measureText(label).width;
      
      const x = Math.round(data.x);
      const y = Math.round(data.y);
      const w = Math.round(labelWidth + size / 2 + data.size + 3);
      const h = Math.round(size / 2 + 8);
      
      drawRoundRect(context, x, y - h, w, h * 2, 5);
      context.closePath();
      context.fill();
      
      context.shadowOffsetX = 0;
      context.shadowOffsetY = 0;
      context.shadowBlur = 0;
      
      // Draw label text
      context.fillStyle = '#000000';
      context.font = \`\${weight} \${size}px \${font}\`;
      context.fillText(label, data.x + data.size + 3, data.y + size / 3);
    }
    
    // Custom label renderer - draws normal labels with no background
    function drawLabel(context, data, settings) {
      if (!data.label) return;
      
      const size = settings.labelSize;
      const font = settings.labelFont;
      const weight = settings.labelWeight;
      
      context.font = \`\${weight} \${size}px \${font}\`;
      
      // Get label color from node attributes (for orphan mode)
      const nodeAttrs = graph.getNodeAttributes(data.key);
      const labelColor = nodeAttrs.labelColor || '#ffffff';
      
      context.fillStyle = labelColor;
      context.fillText(data.label, data.x + data.size + 3, data.y + size / 3);
    }
    
    // Initialize Sigma renderer with custom renderers
    const container = document.getElementById('sigma-container');
    const renderer = new Sigma(graph, container, {
      renderEdgeLabels: false,
      defaultNodeColor: '#cccccc',
      defaultEdgeColor: '#666666',
      defaultEdgeType: 'arrow',
      labelSize: 12,
      labelWeight: 'normal',
      labelColor: { color: '#ffffff' },
      labelRenderedSizeThreshold: 0.5,
      enableEdgeEvents: true,
      defaultDrawNodeLabel: drawLabel,
      defaultDrawNodeHover: drawHover
    });
    
    // Enable drag and drop for nodes
    let draggedNode = null;
    let isDragging = false;
    
    renderer.on('downNode', (e) => {
      isDragging = true;
      draggedNode = e.node;
      graph.setNodeAttribute(draggedNode, 'highlighted', true);
    });
    
    renderer.getMouseCaptor().on('mousemovebody', (e) => {
      if (!isDragging || !draggedNode) return;
      
      // Get new position of node
      const pos = renderer.viewportToGraph(e);
      
      graph.setNodeAttribute(draggedNode, 'x', pos.x);
      graph.setNodeAttribute(draggedNode, 'y', pos.y);
      
      // Prevent sigma to move camera
      e.preventSigmaDefault();
      e.original.preventDefault();
      e.original.stopPropagation();
    });
    
    renderer.getMouseCaptor().on('mouseup', () => {
      if (draggedNode) {
        graph.removeNodeAttribute(draggedNode, 'highlighted');
      }
      isDragging = false;
      draggedNode = null;
    });
    
    // State for hover effects
    let hoveredNode = null;
    let hoveredEdge = null;
    
    // Store original edge colors for restoration
    const originalEdgeColors = new Map();
    graph.forEachEdge((edge, attrs) => {
      originalEdgeColors.set(edge, attrs.color);
    });
    
    // Highlight node and connected nodes/edges on hover with directional colors
    renderer.on('enterNode', ({ node }) => {
      hoveredNode = node;
      
      // Show legend
      document.getElementById('legend').classList.add('visible');
      
      // Set hover background color for the node itself (white)
      graph.setNodeAttribute(node, 'highlighted', true);
      graph.setNodeAttribute(node, 'hoverBackgroundColor', '#ffffff');
      
      // Highlight connected nodes and edges with directional colors
      const neighbors = new Set();
      
      // Process outgoing edges (imports - what this file imports)
      graph.forEachOutEdge(node, (edge, attributes, source, target) => {
        graph.setEdgeAttribute(edge, 'highlighted', true);
        // Green for imports (outgoing)
        graph.setEdgeAttribute(edge, 'color', attributes.isCircular ? '#e74c3c' : '#2ecc71');
        neighbors.add(target);
        graph.setNodeAttribute(target, 'highlighted', true);
        // Light green background for imported files
        graph.setNodeAttribute(target, 'hoverBackgroundColor', 'rgba(46, 204, 113, 0.95)');
      });
      
      // Process incoming edges (exports - what imports this file)
      graph.forEachInEdge(node, (edge, attributes, source, target) => {
        graph.setEdgeAttribute(edge, 'highlighted', true);
        // Blue for exports (incoming)
        graph.setEdgeAttribute(edge, 'color', attributes.isCircular ? '#e74c3c' : '#3498db');
        neighbors.add(source);
        graph.setNodeAttribute(source, 'highlighted', true);
        // Light blue background for files that import this
        graph.setNodeAttribute(source, 'hoverBackgroundColor', 'rgba(52, 152, 219, 0.95)');
      });
    });
    
    renderer.on('leaveNode', ({ node }) => {
      hoveredNode = null;
      
      // Hide legend
      document.getElementById('legend').classList.remove('visible');
      
      // Remove highlight from node and restore default hover background
      graph.removeNodeAttribute(node, 'highlighted');
      graph.setNodeAttribute(node, 'hoverBackgroundColor', '#ffffff');
      
      // Remove highlight from connected nodes and edges, restore original colors
      graph.forEachEdge(node, (edge, attributes, source, target) => {
        graph.removeEdgeAttribute(edge, 'highlighted');
        // Restore original color
        const originalColor = originalEdgeColors.get(edge);
        if (originalColor) {
          graph.setEdgeAttribute(edge, 'color', originalColor);
        }
        const neighbor = source === node ? target : source;
        graph.removeNodeAttribute(neighbor, 'highlighted');
        // Restore default hover background for neighbors
        graph.setNodeAttribute(neighbor, 'hoverBackgroundColor', '#ffffff');
      });
    });
    
    // Track active (clicked) node
    let activeNode = null;
    
    // Click handler to show file details and keep edges highlighted
    renderer.on('clickNode', ({ node }) => {
      // Clear previous active node highlighting
      if (activeNode && activeNode !== node) {
        graph.removeNodeAttribute(activeNode, 'highlighted');
        graph.forEachEdge(activeNode, (edge) => {
          graph.removeEdgeAttribute(edge, 'highlighted');
          const originalColor = originalEdgeColors.get(edge);
          if (originalColor) {
            graph.setEdgeAttribute(edge, 'color', originalColor);
          }
        });
        graph.forEachNeighbor(activeNode, (neighbor) => {
          graph.removeNodeAttribute(neighbor, 'highlighted');
        });
      }
      
      // Set new active node
      activeNode = node;
      const nodeData = graph.getNodeAttributes(node);
      const detailsPanel = document.getElementById('file-details');
      
      // Highlight the active node and its connections with white background
      graph.setNodeAttribute(node, 'highlighted', true);
      graph.setNodeAttribute(node, 'hoverBackgroundColor', '#ffffff');
      
      // Highlight outgoing edges (imports) in green
      graph.forEachOutEdge(node, (edge, attributes, source, target) => {
        graph.setEdgeAttribute(edge, 'highlighted', true);
        graph.setEdgeAttribute(edge, 'color', attributes.isCircular ? '#e74c3c' : '#2ecc71');
        graph.setNodeAttribute(target, 'highlighted', true);
        // Light green background for imported files
        graph.setNodeAttribute(target, 'hoverBackgroundColor', 'rgba(46, 204, 113, 0.95)');
      });
      
      // Highlight incoming edges (imported by) in blue
      graph.forEachInEdge(node, (edge, attributes, source, target) => {
        graph.setEdgeAttribute(edge, 'highlighted', true);
        graph.setEdgeAttribute(edge, 'color', attributes.isCircular ? '#e74c3c' : '#3498db');
        graph.setNodeAttribute(source, 'highlighted', true);
        // Light blue background for files that import this
        graph.setNodeAttribute(source, 'hoverBackgroundColor', 'rgba(52, 152, 219, 0.95)');
      });
      
      // Format file size
      const formatSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
      };
      
      // Update panel content
      document.getElementById('file-name').textContent = node;
      document.getElementById('file-size').textContent = formatSize(nodeData.fileSize);
      document.getElementById('file-lines').textContent = nodeData.lines.toLocaleString();
      document.getElementById('file-imports').textContent = nodeData.imports;
      document.getElementById('file-imported-by').textContent = nodeData.importedBy;
      
      // Show import usage details
      const usageSection = document.getElementById('import-usage-section');
      usageSection.innerHTML = '';
      
      // Collect usage data for this file's imports
      const importUsageData = [];
      graph.forEachOutEdge(node, (edge, attributes, source, target) => {
        const usageCount = attributes.usageCount || 0;
        importUsageData.push({
          target: target,
          usageCount: usageCount
        });
      });
      
      if (importUsageData.length > 0) {
        // Sort by usage count descending
        importUsageData.sort((a, b) => b.usageCount - a.usageCount);
        
        const usageTitle = document.createElement('div');
        usageTitle.style.cssText = 'font-weight: 600; color: #4287f5; margin-bottom: 8px; font-size: 13px;';
        usageTitle.textContent = 'Import Usage:';
        usageSection.appendChild(usageTitle);
        
        const usageList = document.createElement('div');
        usageList.style.cssText = 'max-height: 150px; overflow-y: auto; font-size: 12px;';
        
        importUsageData.forEach(({ target, usageCount }) => {
          const usageItem = document.createElement('div');
          usageItem.style.cssText = 'padding: 4px 0; display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255, 255, 255, 0.05);';
          
          const fileName = target.split('/').pop();
          const usageColor = usageCount > 10 ? '#2ecc71' : usageCount > 5 ? '#f39c12' : usageCount > 0 ? '#e67e22' : '#95a5a6';
          
          usageItem.innerHTML = \`
            <span style="color: #ccc; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 200px;" title="\${target}">\${fileName}</span>
            <span style="color: \${usageColor}; font-weight: 600; margin-left: 8px;">\${usageCount} use\${usageCount !== 1 ? 's' : ''}</span>
          \`;
          
          usageList.appendChild(usageItem);
        });
        
        usageSection.appendChild(usageList);
        
        // Add total usage summary
        const totalUsage = importUsageData.reduce((sum, item) => sum + item.usageCount, 0);
        const summary = document.createElement('div');
        summary.style.cssText = 'margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(255, 255, 255, 0.1); font-size: 12px; color: #aaa;';
        summary.textContent = \`Total: \${totalUsage} identifier usage\${totalUsage !== 1 ? 's' : ''} across \${importUsageData.length} file\${importUsageData.length !== 1 ? 's' : ''}\`;
        usageSection.appendChild(summary);
      }
      
      // Add cluster info if available
      if (nodeData.cluster) {
        const clusterInfo = document.createElement('div');
        clusterInfo.className = 'detail-row';
        clusterInfo.innerHTML = \`
          <span class="detail-label">Cluster:</span>
          <span class="detail-value">\${nodeData.cluster}</span>
        \`;
        const detailsPanel = document.getElementById('file-details');
        if (!document.getElementById('cluster-info')) {
          clusterInfo.id = 'cluster-info';
          detailsPanel.appendChild(clusterInfo);
        } else {
          document.getElementById('cluster-info').querySelector('.detail-value').textContent = nodeData.cluster;
        }
      }
      
      // Show panel
      detailsPanel.classList.add('visible');
      
      // Show legend
      document.getElementById('legend').classList.add('visible');
    });
    
    // Click on stage (background) to deselect
    renderer.on('clickStage', () => {
      if (activeNode) {
        // Clear active node highlighting and restore hover background
        graph.removeNodeAttribute(activeNode, 'highlighted');
        graph.setNodeAttribute(activeNode, 'hoverBackgroundColor', '#ffffff');
        graph.forEachEdge(activeNode, (edge) => {
          graph.removeEdgeAttribute(edge, 'highlighted');
          const originalColor = originalEdgeColors.get(edge);
          if (originalColor) {
            graph.setEdgeAttribute(edge, 'color', originalColor);
          }
        });
        graph.forEachNeighbor(activeNode, (neighbor) => {
          graph.removeNodeAttribute(neighbor, 'highlighted');
          // Restore default hover background for neighbors
          graph.setNodeAttribute(neighbor, 'hoverBackgroundColor', '#ffffff');
        });
        activeNode = null;
        
        // Hide panels
        document.getElementById('file-details').classList.remove('visible');
        document.getElementById('legend').classList.remove('visible');
      }
    });
    
    // Also deselect when closing the details panel
    document.getElementById('file-details').querySelector('.close-btn').addEventListener('click', () => {
      if (activeNode) {
        graph.removeNodeAttribute(activeNode, 'highlighted');
        graph.setNodeAttribute(activeNode, 'hoverBackgroundColor', '#ffffff');
        graph.forEachEdge(activeNode, (edge) => {
          graph.removeEdgeAttribute(edge, 'highlighted');
          const originalColor = originalEdgeColors.get(edge);
          if (originalColor) {
            graph.setEdgeAttribute(edge, 'color', originalColor);
          }
        });
        graph.forEachNeighbor(activeNode, (neighbor) => {
          graph.removeNodeAttribute(neighbor, 'highlighted');
          // Restore default hover background for neighbors
          graph.setNodeAttribute(neighbor, 'hoverBackgroundColor', '#ffffff');
        });
        activeNode = null;
        
        document.getElementById('legend').classList.remove('visible');
      }
    });
    
    // Edge hover for labels
    renderer.on('enterEdge', ({ edge }) => {
      hoveredEdge = edge;
      graph.setEdgeAttribute(edge, 'highlighted', true);
    });
    
    renderer.on('leaveEdge', ({ edge }) => {
      hoveredEdge = null;
      graph.removeEdgeAttribute(edge, 'highlighted');
    });
    
    // Control functions
    window.resetCamera = function() {
      renderer.getCamera().setState({ x: 0.5, y: 0.5, ratio: 1 });
    };
    
    window.toggleLegend = function() {
      document.getElementById('legend').classList.toggle('visible');
    };
    
    // Populate circular dependencies panel
    const circularDepsPanel = document.getElementById('circular-deps-panel');
    const circularDepsList = document.getElementById('circular-deps-list');
    
    if (graphData.circularDependencies.length > 0) {
      graphData.circularDependencies.forEach((dep, index) => {
        const cycleDiv = document.createElement('div');
        cycleDiv.className = 'cycle';
        
        const cyclePath = dep.cycle.map((file, i) => {
          // Show all files with arrows, including the last one pointing back to first
          return \`<span>\${file}</span><span class="cycle-arrow">→</span>\`;
        }).join('');
        
        cycleDiv.innerHTML = \`
          <div style="margin-bottom: 5px; font-weight: 600; color: #e74c3c;">
            Cycle #\${index + 1} (Severity: \${dep.severity}/10)
          </div>
          <div class="cycle-path">\${cyclePath}</div>
        \`;
        
        circularDepsList.appendChild(cycleDiv);
      });
    } else {
      circularDepsList.innerHTML = '<div style="color: #2ecc71; padding: 10px;">✓ No circular dependencies detected!</div>';
    }
    
    window.toggleCircularDeps = function() {
      circularDepsPanel.classList.toggle('visible');
    };
    
    // Toggle test files visibility
    let testsHidden = false;
    window.toggleTestFiles = function() {
      testsHidden = !testsHidden;
      const btn = document.getElementById('toggle-tests-btn');
      
      graph.forEachNode((node, attrs) => {
        if (attrs.isTest) {
          graph.setNodeAttribute(node, 'hidden', testsHidden);
        }
      });
      
      // Update button text
      btn.textContent = testsHidden ? '🧪 Show Tests' : '🧪 Hide Tests';
      
      // Refresh the renderer
      renderer.refresh();
    };
    
    // Highlight orphan files by dimming non-orphans and their edges
    let orphansHighlighted = false;
    window.highlightOrphans = function() {
      orphansHighlighted = !orphansHighlighted;
      const btn = document.getElementById('highlight-orphans-btn');
      
      graph.forEachNode((node, attrs) => {
        if (orphansHighlighted) {
          if (attrs.isOrphan) {
            // Keep orphans at full brightness
            graph.setNodeAttribute(node, 'color', attrs.originalColor);
            graph.setNodeAttribute(node, 'labelColor', '#ffffff');
          } else {
            // Dim non-orphans by making them semi-transparent gray
            graph.setNodeAttribute(node, 'color', '#444444');
            graph.setNodeAttribute(node, 'labelColor', '#666666');
          }
        } else {
          // Restore original colors
          graph.setNodeAttribute(node, 'color', attrs.originalColor);
          graph.setNodeAttribute(node, 'labelColor', '#ffffff');
        }
      });
      
      // Dim/restore edges
      graph.forEachEdge((edge, attrs) => {
        if (orphansHighlighted) {
          // Dim all edges
          graph.setEdgeAttribute(edge, 'color', '#333333');
        } else {
          // Restore original edge color
          const originalColor = originalEdgeColors.get(edge);
          if (originalColor) {
            graph.setEdgeAttribute(edge, 'color', originalColor);
          }
        }
      });
      
      // Update button text
      btn.textContent = orphansHighlighted ? '🏝️ Clear Highlight' : '🏝️ Highlight Orphans';
      
      // Refresh the renderer
      renderer.refresh();
    };
    
    // Populate external dependencies panel
    const externalDepsPanel = document.getElementById('external-deps-panel');
    const externalDepsList = document.getElementById('external-deps-list');
    
    // Convert Map to object for display
    const externalDepsObj = Object.fromEntries(graphData.externalDependencies);
    const sortedDeps = Object.entries(externalDepsObj).sort((a, b) => b[1].length - a[1].length);
    
    if (sortedDeps.length > 0) {
      sortedDeps.forEach(([pkg, files]) => {
        const depDiv = document.createElement('div');
        depDiv.style.cssText = 'margin: 10px 0; padding: 10px; background: rgba(52, 152, 219, 0.1); border-left: 3px solid #3498db; border-radius: 4px; font-size: 12px;';
        
        depDiv.innerHTML = \`
          <div style="margin-bottom: 5px; font-weight: 600; color: #3498db;">
            \${pkg} <span style="color: #aaa;">(\${files.length} file\${files.length > 1 ? 's' : ''})</span>
          </div>
          <div style="color: #ccc; font-size: 11px; max-height: 100px; overflow-y: auto;">
            \${files.map(f => \`<div style="padding: 2px 0;">• \${f}</div>\`).join('')}
          </div>
        \`;
        
        externalDepsList.appendChild(depDiv);
      });
    } else {
      externalDepsList.innerHTML = '<div style="color: #aaa; padding: 10px;">No external dependencies found.</div>';
    }
    
    window.toggleExternalDepsPanel = function() {
      externalDepsPanel.classList.toggle('panel-hidden');
    };
    
    // Toggle external dependency nodes visibility
    let externalNodesHidden = false;
    window.toggleExternalNodes = function() {
      externalNodesHidden = !externalNodesHidden;
      const btn = document.getElementById('toggle-external-btn');
      
      graph.forEachNode((node, attrs) => {
        if (attrs.isExternal) {
          graph.setNodeAttribute(node, 'hidden', externalNodesHidden);
        }
      });
      
      // Update button text
      btn.textContent = externalNodesHidden ? '📦 Show External Deps' : '📦 Hide External Deps';
      
      // Refresh the renderer
      renderer.refresh();
    };
    
    // Highlight circular dependency nodes and edges
    let circularDepsHighlighted = false;
    window.highlightCircularDeps = function() {
      circularDepsHighlighted = !circularDepsHighlighted;
      const btn = document.getElementById('highlight-circular-btn');
      
      // Build set of nodes involved in circular dependencies
      const circularNodes = new Set();
      const circularEdgeSet = new Set();
      
      graphData.circularDependencies.forEach(({ cycle }) => {
        cycle.forEach(node => circularNodes.add(node));
        // Add edges in the cycle
        for (let i = 0; i < cycle.length - 1; i++) {
          circularEdgeSet.add(\`\${cycle[i]}-\${cycle[i + 1]}\`);
        }
      });
      
      if (circularDepsHighlighted) {
        // Highlight mode: dim non-circular nodes and edges
        graph.forEachNode((node, attrs) => {
          if (circularNodes.has(node)) {
            // Keep circular nodes at full brightness
            graph.setNodeAttribute(node, 'color', attrs.originalColor);
            graph.setNodeAttribute(node, 'labelColor', '#ffffff');
          } else {
            // Dim non-circular nodes
            graph.setNodeAttribute(node, 'color', '#444444');
            graph.setNodeAttribute(node, 'labelColor', '#666666');
          }
        });
        
        // Highlight circular edges in red, dim others
        graph.forEachEdge((edge, attrs) => {
          if (attrs.isCircular) {
            // Highlight circular edges in bright red
            graph.setEdgeAttribute(edge, 'color', '#e74c3c');
            graph.setEdgeAttribute(edge, 'size', attrs.size * 1.5);
          } else {
            // Dim non-circular edges
            graph.setEdgeAttribute(edge, 'color', '#333333');
          }
        });
      } else {
        // Restore mode: restore all original colors
        graph.forEachNode((node, attrs) => {
          graph.setNodeAttribute(node, 'color', attrs.originalColor);
          graph.setNodeAttribute(node, 'labelColor', '#ffffff');
        });
        
        graph.forEachEdge((edge, attrs) => {
          const originalColor = originalEdgeColors.get(edge);
          if (originalColor) {
            graph.setEdgeAttribute(edge, 'color', originalColor);
          }
          // Restore original size for circular edges
          if (attrs.isCircular) {
            graph.setEdgeAttribute(edge, 'size', attrs.size / 1.5);
          }
        });
      }
      
      // Update button text
      btn.textContent = circularDepsHighlighted ? '🔴 Clear Highlight' : '🔴 Highlight Circular Deps';
      
      // Refresh the renderer
      renderer.refresh();
    };
    
    // File search functionality
    const searchInput = document.getElementById('search-input');
    let searchTimeout;
    
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        const query = e.target.value.toLowerCase().trim();
        
        if (!query) {
          // Clear search - restore all nodes
          graph.forEachNode((node) => {
            graph.setNodeAttribute(node, 'color', graph.getNodeAttribute(node, 'originalColor'));
          });
          renderer.refresh();
          return;
        }
        
        // Dim all nodes first
        graph.forEachNode((node) => {
          graph.setNodeAttribute(node, 'color', '#444444');
        });
        
        // Highlight matching nodes
        let matchCount = 0;
        graph.forEachNode((node, attrs) => {
          if (node.toLowerCase().includes(query) || attrs.label.toLowerCase().includes(query)) {
            graph.setNodeAttribute(node, 'color', attrs.originalColor);
            matchCount++;
          }
        });
        
        console.log(\`Found \${matchCount} matches for "\${query}"\`);
        renderer.refresh();
      }, 300); // Debounce for 300ms
    });
    
    // Change color scheme function
    window.changeColorScheme = function(scheme) {
      currentColorScheme = scheme;
      
      // Update all node colors
      graph.forEachNode((nodeId, attrs) => {
        const nodeData = graphData.nodes.find(n => n.id === nodeId);
        if (nodeData) {
          const newColor = getNodeColor(nodeData);
          graph.setNodeAttribute(nodeId, 'color', newColor);
          graph.setNodeAttribute(nodeId, 'originalColor', newColor);
        }
      });
      
      // Update legend
      updateLegend();
      
      // Refresh renderer
      renderer.refresh();
      
      console.log(\`Color scheme changed to: \${scheme}\`);
    };
    
    // Update legend based on current color scheme
    function updateLegend() {
      const legend = document.getElementById('legend');
      const scheme = colorSchemes[currentColorScheme];
      
      let legendHTML = '<h4>File Types</h4>';
      
      if (currentColorScheme === 'nextjs') {
        // Next.js specific legend
        legendHTML += \`
          <div style="margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid rgba(255,255,255,0.2);">
            <div style="font-size: 12px; color: #aaa; margin-bottom: 5px;">Next.js Special Files:</div>
            <div class="legend-item">
              <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['page']};"></div>
              <span>Page Components</span>
            </div>
            <div class="legend-item">
              <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['layout']};"></div>
              <span>Layouts</span>
            </div>
            <div class="legend-item">
              <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['route']};"></div>
              <span>API Routes</span>
            </div>
            <div class="legend-item">
              <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['middleware']};"></div>
              <span>Middleware</span>
            </div>
            <div class="legend-item">
              <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['error']};"></div>
              <span>Error Boundaries</span>
            </div>
          </div>
        \`;
      }
      
      // Common file types
      legendHTML += \`
        <div class="legend-item">
          <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['typescript']};"></div>
          <span>TypeScript (.ts)</span>
        </div>
        <div class="legend-item">
          <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['typescript-react']};"></div>
          <span>TypeScript React (.tsx)</span>
        </div>
        <div class="legend-item">
          <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['javascript']};"></div>
          <span>JavaScript (.js)</span>
        </div>
        <div class="legend-item">
          <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['javascript-react']};"></div>
          <span>JavaScript React (.jsx)</span>
        </div>
        <div class="legend-item">
          <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['types']};"></div>
          <span>Type Definitions</span>
        </div>
        <div class="legend-item">
          <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['style']};"></div>
          <span>Styles (CSS/SCSS)</span>
        </div>
        <div class="legend-item">
          <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['asset']};"></div>
          <span>Assets</span>
        </div>
        <div class="legend-item">
          <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['config']};"></div>
          <span>Config Files</span>
        </div>
        <div class="legend-item">
          <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['test']};"></div>
          <span>Test Files</span>
        </div>
        <div class="legend-item">
          <div style="width: 12px; height: 12px; border-radius: 50%; background: \${scheme['external']};"></div>
          <span>External Deps</span>
        </div>
        <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.2);">
          <h4 style="margin-bottom: 10px;">Edge Colors (on hover)</h4>
          <div class="legend-item">
            <div class="legend-line" style="background: #2ecc71;"></div>
            <span>Imports (outgoing)</span>
          </div>
          <div class="legend-item">
            <div class="legend-line" style="background: #3498db;"></div>
            <span>Imported by (incoming)</span>
          </div>
          <div class="legend-item">
            <div class="legend-line" style="background: #e74c3c;"></div>
            <span>Circular dependency</span>
          </div>
        </div>
      \`;
      
      legend.innerHTML = legendHTML;
    }
    
    // Initialize legend
    updateLegend();
    
    // Log graph info
    console.log('Graph loaded:', {
      nodes: graph.order,
      edges: graph.size,
      circularDependencies: graphData.circularDependencies.length,
      testFiles: graphData.nodes.filter(n => n.isTest).length,
      orphanFiles: graphData.nodes.filter(n => n.isOrphan).length,
      externalDependencies: sortedDeps.length,
      colorScheme: currentColorScheme
    });
  </script>
</body>
</html>`;
}

/**
 * Escapes HTML special characters to prevent XSS
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}