import React, { useState, useMemo } from 'react';
import { GraphData, ColorScheme } from './types/graph';
import { GraphVisualization } from './components/GraphVisualization';
import { ControlPanel } from './components/Controls/ControlPanel';
import { FileDetailsPanel } from './components/Panels/FileDetailsPanel';
import { CircularDepsPanel } from './components/Panels/CircularDepsPanel';
import { ExternalDepsPanel } from './components/Panels/ExternalDepsPanel';
import { LegendPanel } from './components/Panels/LegendPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import styles from './styles/app.module.css';
import { GraphState } from './types/components';

export const App: React.FC = () => {
  // Load embedded data from window globals
  const graphData: GraphData = useMemo(() => {
    if (typeof window !== 'undefined' && window.__GRAPH_DATA__) {
      return window.__GRAPH_DATA__;
    }
    // Fallback for development
    return {
      nodes: [],
      edges: [],
      circularDependencies: [],
      externalDependencies: new Map()
    };
  }, []);

  const projectName = useMemo(() => {
    return (typeof window !== 'undefined' && window.__PROJECT_NAME__) || 'Project Visualizer';
  }, []);

  const initialColorScheme = useMemo(() => {
    return (typeof window !== 'undefined' && window.__COLOR_SCHEME__) || 'default';
  }, []);

  // Global state
  const [state, setState] = useState<GraphState>({
    colorScheme: initialColorScheme as ColorScheme,
    testsHidden: false,
    externalNodesHidden: false,
    orphansHighlighted: false,
    circularDepsHighlighted: false,
    selectedNode: null,
    searchQuery: '',
    legendVisible: false,
    circularDepsPanelVisible: false,
    externalDepsPanelVisible: false,
    nodeSizeMode: 'default'
  });

  const updateState = (updates: Partial<GraphState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const handleNodeSelect = (nodeId: string | null) => {
    updateState({ selectedNode: nodeId });
  };

  const selectedNodeData = useMemo(() => {
    if (!state.selectedNode) return null;
    return graphData.nodes.find(node => node.id === state.selectedNode) || null;
  }, [state.selectedNode, graphData.nodes]);

  return (
    <div className={styles.app}>
      <div className={styles.titleOverlay}>{projectName}</div>
      
      <ControlPanel
        state={state}
        onStateChange={updateState}
        graphData={graphData}
      />

      <GraphVisualization
        graphData={graphData}
        state={state}
        onNodeSelect={handleNodeSelect}
      />

      <FileDetailsPanel
        visible={state.selectedNode !== null}
        onClose={() => handleNodeSelect(null)}
        node={selectedNodeData}
      />

      <LegendPanel
        visible={state.legendVisible}
        onClose={() => updateState({ legendVisible: false })}
        colorScheme={state.colorScheme}
      />

      <CircularDepsPanel
        visible={state.circularDepsPanelVisible}
        onClose={() => updateState({ circularDepsPanelVisible: false })}
        circularDependencies={graphData.circularDependencies}
        onNodeSelect={handleNodeSelect}
      />

      <ExternalDepsPanel
        visible={state.externalDepsPanelVisible}
        onClose={() => updateState({ externalDepsPanelVisible: false })}
        externalDependencies={graphData.externalDependencies}
        onNodeSelect={handleNodeSelect}
      />
    </div>
  );
};