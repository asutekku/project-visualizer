import React, { useCallback, useEffect, useMemo, useState, useRef } from "react";
import {
  ControlsContainer,
  FullScreenControl,
  SigmaContainer,
  ZoomControl,
  useRegisterEvents,
  useSigma,
  useLoadGraph,
  useCamera,
} from "@react-sigma/core";
import "@react-sigma/core/lib/style.css";
import { GraphSearch, GraphSearchOption } from "@react-sigma/graph-search";
import "@react-sigma/graph-search/lib/style.css";
import { MiniMap } from "@react-sigma/minimap";
import { MultiDirectedGraph } from "graphology";
import { GraphVisualizationProps } from "../types/components";
import { LayoutsControl } from "./LayoutsControl";
import EdgeLegend from "./EdgeLegend";
import { getNodeColor } from "../utils/colorSchemes";
import styles from "./GraphVisualization.module.css";

// Component to load graph data into Sigma
const LoadGraph: React.FC<{
  graphData: GraphVisualizationProps["graphData"];
}> = ({ graphData }) => {
  const loadGraph = useLoadGraph();

  useEffect(() => {
    const graph = new MultiDirectedGraph();

    // Add nodes
    graphData.nodes.forEach((node) => {
      graph.addNode(node.id, {
        ...node,
        originalColor: node.color,
      });
    });

    // Add edges
    graphData.edges.forEach((edge) => {
      try {
        graph.addEdge(edge.source, edge.target, {
          ...edge,
          color: edge.isCircular ? "#e74c3c" : "#666666",
          type: "arrow",
        });
      } catch (e) {
        console.warn("Skipping edge:", edge.id, e);
      }
    });

    loadGraph(graph);
  }, [loadGraph, graphData]);

  return null;
};

// Component to focus on a specific node
const FocusOnNode: React.FC<{ node: string | null; move?: boolean }> = ({
  node,
  move = true,
}) => {
  const sigma = useSigma();
  const { gotoNode } = useCamera();

  useEffect(() => {
    if (!node) return;
    
    sigma.getGraph().setNodeAttribute(node, "highlighted", true);
    if (move) gotoNode(node);

    return () => {
      sigma.getGraph().setNodeAttribute(node, "highlighted", false);
    };
  }, [node, move, sigma, gotoNode]);

  return null;
};

// Component to handle graph events
const GraphEvents: React.FC<{
  onNodeSelect: (nodeId: string | null) => void;
  hoveredStateRef: React.MutableRefObject<{ hoveredNode?: string; hoveredNeighbors?: Set<string> }>;
}> = ({ onNodeSelect, hoveredStateRef }) => {
  const registerEvents = useRegisterEvents();
  const sigma = useSigma();
  const graph = sigma.getGraph();

  useEffect(() => {
    const hoveredNode = (event: any) => {
      const node = event.node;
      
      // Store hovered node in external state
      hoveredStateRef.current.hoveredNode = node;
      hoveredStateRef.current.hoveredNeighbors = new Set(graph.neighbors(node));
      
      // Highlight the hovered node
      graph.setNodeAttribute(node, "highlighted", true);
      
      // Highlight neighbors
      hoveredStateRef.current.hoveredNeighbors.forEach((neighbor) => {
        graph.setNodeAttribute(neighbor, "highlighted", true);
      });
      
      // Highlight outgoing edges (green) - dependencies
      graph.forEachOutEdge(node, (edge) => {
        graph.setEdgeAttribute(edge, "highlighted", true);
        graph.setEdgeAttribute(edge, "highlightDirection", "outgoing");
      });
      
      // Highlight incoming edges (blue) - dependents
      graph.forEachInEdge(node, (edge) => {
        graph.setEdgeAttribute(edge, "highlighted", true);
        graph.setEdgeAttribute(edge, "highlightDirection", "incoming");
      });
      
      sigma.refresh({ skipIndexation: true });
    };

    const unhoveredNode = () => {
      // Clear hovered state
      hoveredStateRef.current.hoveredNode = undefined;
      hoveredStateRef.current.hoveredNeighbors = undefined;
      
      // Remove all highlights
      graph.forEachNode((node) => {
        graph.setNodeAttribute(node, "highlighted", false);
      });
      
      graph.forEachEdge((edge) => {
        graph.setEdgeAttribute(edge, "highlighted", false);
        graph.removeEdgeAttribute(edge, "highlightDirection");
      });
      
      sigma.refresh({ skipIndexation: true });
    };

    registerEvents({
      clickNode: (event) => {
        onNodeSelect(event.node);
      },
      clickStage: () => {
        onNodeSelect(null);
      },
      enterNode: hoveredNode,
      leaveNode: unhoveredNode,
    });
  }, [registerEvents, onNodeSelect, sigma, graph]);

  return null;
};

// Component to manage graph state using external state object pattern
const GraphStateManager: React.FC<{
  graphData: GraphVisualizationProps["graphData"];
  state: GraphVisualizationProps["state"];
  circularNodeIds: Set<string>;
  circularEdgeIds: Set<string>;
  stateRef: React.MutableRefObject<GraphVisualizationProps["state"]>;
}> = ({ graphData, state, stateRef }) => {
  const sigma = useSigma();
  const graph = sigma.getGraph();

  // Update the state ref and refresh
  useEffect(() => {
    stateRef.current = state;
    // Refresh without reindexing the graph
    sigma.refresh({ skipIndexation: true });
  }, [state, stateRef, sigma]);

  // No need to update colors in graph - reducer handles it dynamically

  return null;
};

// Main component
export const GraphVisualization: React.FC<GraphVisualizationProps> = ({
  graphData,
  state,
  onNodeSelect,
}) => {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [focusNode, setFocusNode] = useState<string | null>(null);
  
  // Create refs to hold state that reducers can access
  const stateRef = useRef(state);
  const hoveredStateRef = useRef<{ hoveredNode?: string; hoveredNeighbors?: Set<string> }>({});
  
  // Prepare circular dependency sets for reducers
  const circularNodeIds = useMemo(() => {
    const ids = new Set<string>();
    graphData.circularDependencies.forEach((dep) => {
      dep.cycle.forEach((nodeId) => ids.add(nodeId));
    });
    return ids;
  }, [graphData.circularDependencies]);

  const circularEdgeIds = useMemo(() => {
    const ids = new Set<string>();
    graphData.circularDependencies.forEach((dep) => {
      for (let i = 0; i < dep.cycle.length - 1; i++) {
        ids.add(`${dep.cycle[i]}-${dep.cycle[i + 1]}`);
      }
    });
    return ids;
  }, [graphData.circularDependencies]);

  // Calculate min/max values for normalization
  const { minLines, maxLines, minRefs, maxRefs } = useMemo(() => {
    let minL = Infinity, maxL = 0, minR = Infinity, maxR = 0;
    graphData.nodes.forEach(node => {
      minL = Math.min(minL, node.lines);
      maxL = Math.max(maxL, node.lines);
      const refs = node.imports + node.importedBy;
      minR = Math.min(minR, refs);
      maxR = Math.max(maxR, refs);
    });
    return {
      minLines: minL,
      maxLines: maxL,
      minRefs: minR,
      maxRefs: maxR
    };
  }, [graphData.nodes]);

  // Create stable reducer functions that read from stateRef
  const nodeReducer = useCallback((node: string, data: any) => {
    const res = { ...data };
    const currentState = stateRef.current;
    const hoverState = hoveredStateRef.current;
    
    // Handle visibility
    if ((currentState.testsHidden && data.isTest) || (currentState.externalNodesHidden && data.isExternal)) {
      res.hidden = true;
      return res;
    }
    
    // Calculate node size based on mode
    if (currentState.nodeSizeMode === 'lines') {
      // Scale by lines of code (square root scale for better differentiation)
      const minSize = 5;
      const maxSize = 40;
      const sqrtLines = Math.sqrt(data.lines);
      // Normalize to 0-1 range assuming max ~2000 lines (sqrt(2000) ≈ 45)
      const normalized = Math.min(sqrtLines / 30, 1);
      res.size = minSize + (maxSize - minSize) * normalized;
    } else if (currentState.nodeSizeMode === 'references') {
      // Scale by total references (square root scale)
      const minSize = 5;
      const maxSize = 40;
      const totalRefs = data.imports + data.importedBy;
      const sqrtRefs = Math.sqrt(totalRefs);
      // Normalize to 0-1 range assuming max ~100 refs (sqrt(100) = 10)
      const normalized = Math.min(sqrtRefs / 10, 1);
      res.size = minSize + (maxSize - minSize) * normalized;
    }
    // else use default size from data
    
    // Dim non-related nodes when hovering (before highlighting check)
    if (hoverState.hoveredNeighbors && !hoverState.hoveredNeighbors.has(node) && hoverState.hoveredNode !== node) {
      res.color = "#b6b6b6";
      res.label = "";
      res.zIndex = 0;
      return res;
    }
    
    // Handle hover highlighting (highest priority)
    if (data.highlighted) {
      res.color = "#3498db";
      res.zIndex = 2;
      return res;
    }
    
    // Handle search highlighting
    if (currentState.searchQuery) {
      const query = currentState.searchQuery.toLowerCase();
      const matches = data.label.toLowerCase().includes(query) || node.toLowerCase().includes(query);
      if (matches) {
        res.color = "#3498db";
        res.zIndex = 1;
        return res;
      }
    }
    
    // Handle orphan highlighting
    if (currentState.orphansHighlighted) {
      if (data.isOrphan) {
        res.color = "#e74c3c";
        res.zIndex = 1;
      } else {
        res.color = "#b6b6b6";
        res.zIndex = 0;
      }
      return res;
    }
    
    // Handle circular dependency highlighting
    if (currentState.circularDepsHighlighted) {
      if (circularNodeIds.has(node)) {
        res.color = "#e67e22";
        res.zIndex = 1;
      } else {
        res.color = "#b6b6b6";
        res.zIndex = 0;
      }
      return res;
    }
    
    // Default: use color based on current color scheme
    res.color = getNodeColor(data.fileType, currentState.colorScheme, data.nextjsType);
    res.zIndex = 0;
    return res;
  }, [circularNodeIds, minLines, maxLines, minRefs, maxRefs]);

  const edgeReducer = useCallback((edge: string, data: any) => {
    const res = { ...data };
    const currentState = stateRef.current;
    const hoverState = hoveredStateRef.current;
    
    // Dim non-related edges when hovering (before highlighting check)
    if (hoverState.hoveredNode && !data.highlighted) {
      res.hidden = true;
      return res;
    }
    
    // Handle hover highlighting (highest priority)
    if (data.highlighted) {
      // Keep circular dependencies red even when highlighted
      if (data.isCircular) {
        res.color = "#e74c3c";
      } else if (data.highlightDirection === "outgoing") {
        // Outgoing edges (dependencies) are green
        res.color = "#2ecc71";
      } else if (data.highlightDirection === "incoming") {
        // Incoming edges (dependents) are blue
        res.color = "#3498db";
      } else {
        // Fallback to blue
        res.color = "#3498db";
      }
      res.size = (data.size || 1) * 2;
      return res;
    }
    
    // Handle orphan highlighting
    if (currentState.orphansHighlighted) {
      res.color = "#b6b6b6";
      res.size = 0.5;
      return res;
    }
    
    // Handle circular dependency highlighting
    if (currentState.circularDepsHighlighted) {
      if (circularEdgeIds.has(edge) || data.isCircular) {
        res.color = "#e74c3c";
        res.size = (data.size || 1) * 1.5;
      } else {
        res.color = "#b6b6b6";
        res.size = 0.5;
      }
      return res;
    }
    
    // Default: use original color
    res.color = data.isCircular ? "#e74c3c" : "#666666";
    res.size = data.size || 1;
    return res;
  }, [circularEdgeIds]);

  // Sync selected node with parent
  useEffect(() => {
    setSelectedNode(state.selectedNode);
  }, [state.selectedNode]);

  const onFocus = useCallback((value: GraphSearchOption | null) => {
    if (value === null) setFocusNode(null);
    else if (value.type === "nodes") setFocusNode(value.id);
  }, []);

  const onChange = useCallback(
    (value: GraphSearchOption | null) => {
      if (value === null) {
        setSelectedNode(null);
        onNodeSelect(null);
      } else if (value.type === "nodes") {
        setSelectedNode(value.id);
        onNodeSelect(value.id);
      }
    },
    [onNodeSelect]
  );

  const postSearchResult = useCallback(
    (options: GraphSearchOption[]): GraphSearchOption[] => {
      return options.length <= 10
        ? options
        : [
            ...options.slice(0, 10),
            {
              type: "message",
              message: (
                <span style={{ textAlign: "center", color: "#999" }}>
                  And {options.length - 10} others
                </span>
              ),
            },
          ];
    },
    []
  );

  return (
    <div className={styles.container} style={{ width: '100%', height: '100vh' }}>
      <SigmaContainer
        settings={{
          allowInvalidContainer: false,
          renderEdgeLabels: false,
          defaultNodeColor: "#cccccc",
          defaultEdgeColor: "#666666",
          defaultEdgeType: "arrow",
          labelSize: 12,
          labelWeight: "normal",
          labelColor: { color: "#000" },
          labelRenderedSizeThreshold: 0.5,
          enableEdgeEvents: true,
          nodeReducer,
          edgeReducer,
        }}
        style={{ height: "100%", width: "100%" }}
      >
        <LoadGraph graphData={graphData} />
        <GraphEvents onNodeSelect={onNodeSelect} hoveredStateRef={hoveredStateRef} />
        <GraphStateManager
          graphData={graphData}
          state={state}
          circularNodeIds={circularNodeIds}
          circularEdgeIds={circularEdgeIds}
          stateRef={stateRef}
        />
        <FocusOnNode node={focusNode ?? selectedNode} />

        <ControlsContainer position={"bottom-right"}>
          <ZoomControl />
          <FullScreenControl />
          <LayoutsControl />
        </ControlsContainer>

        <ControlsContainer position={"top-right"}>
          <GraphSearch
            type="nodes"
            value={selectedNode ? { type: "nodes", id: selectedNode } : null}
            onFocus={onFocus}
            onChange={onChange}
            postSearchResult={postSearchResult}
          />
        </ControlsContainer>

        <ControlsContainer position={"bottom-left"}>
          <EdgeLegend />
        </ControlsContainer>
      </SigmaContainer>
    </div>
  );
};
