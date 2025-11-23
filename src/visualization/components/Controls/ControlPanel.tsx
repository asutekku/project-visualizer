import React, { useMemo } from 'react';
import { ControlPanelProps } from '../../types/components';
import { ColorSchemeSelector } from './ColorSchemeSelector';
import { NodeSizeSelector } from './NodeSizeSelector';
import { SearchInput } from './SearchInput';
import { ToggleButton } from './ToggleButton';
import { ThresholdInput } from './ThresholdInput';
import { Select } from '../UI/Select';
import styles from './ControlPanel.module.css';

export const ControlPanel: React.FC<ControlPanelProps> = ({
  state,
  onStateChange,
  graphData,
  clusteringConfig,
  onClusteringConfigChange
}) => {
  const handleToggle = (key: keyof typeof state) => {
    onStateChange({ [key]: !state[key] });
  };

  // Extract workspace info and packages from the first node that has it
  const workspaceInfo = useMemo(() => {
    const nodeWithWorkspace = graphData.nodes.find(node => node.workspace);
    return nodeWithWorkspace?.workspace;
  }, [graphData.nodes]);

  // Get unique packages from all nodes
  const availablePackages = useMemo(() => {
    const packages = new Set<string>();
    graphData.nodes.forEach(node => {
      if (node.package) {
        packages.add(node.package);
      }
    });
    return Array.from(packages).sort();
  }, [graphData.nodes]);

  // Only show package filter if workspace is detected and has packages
  const showPackageFilter = workspaceInfo && availablePackages.length > 0;

  return (
    <div className={styles.controlPanel}>
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Search</h3>
        <SearchInput
          value={state.searchQuery}
          onChange={(searchQuery) => onStateChange({ searchQuery })}
        />
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Color Scheme</h3>
        <ColorSchemeSelector
          value={state.colorScheme}
          onChange={(colorScheme) => onStateChange({ colorScheme })}
        />
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Node Size</h3>
        <NodeSizeSelector
          value={state.nodeSizeMode}
          onChange={(nodeSizeMode) => onStateChange({ nodeSizeMode })}
        />
      </div>

      {showPackageFilter && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Monorepo</h3>
          <Select
            value={state.selectedPackage || ''}
            onChange={(value) => onStateChange({ selectedPackage: value || null })}
            options={[
              { value: '', label: `All Packages (${availablePackages.length})` },
              ...availablePackages.map(pkg => ({
                value: pkg,
                label: pkg
              }))
            ]}
          />
          {state.selectedPackage && (
            <div style={{ marginTop: '8px', fontSize: '0.85em', color: '#666' }}>
              Showing: {graphData.nodes.filter(n => n.package === state.selectedPackage).length} files
            </div>
          )}
        </div>
      )}

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Visibility</h3>
        <div className={styles.buttonGroup}>
          <ToggleButton
            active={state.testsHidden}
            label="Hide Tests"
            icon="🧪"
            onClick={() => handleToggle('testsHidden')}
            size="small"
            tooltip="Hide test files from the visualization"
          />
          <ToggleButton
            active={state.externalNodesHidden}
            label="Hide External"
            icon="📦"
            onClick={() => handleToggle('externalNodesHidden')}
            size="small"
            tooltip="Hide external dependencies (node_modules) from the visualization"
          />
          <ToggleButton
            active={state.backendOnlyMode}
            label="Backend Only"
            icon="🖥️"
            onClick={() => handleToggle('backendOnlyMode')}
            size="small"
            tooltip="Show only Node.js backend files (Express, NestJS, Fastify)"
          />
          <ToggleButton
            active={state.apiRoutesOnlyMode}
            label="API Routes Only"
            icon="🔌"
            onClick={() => handleToggle('apiRoutesOnlyMode')}
            size="small"
            tooltip="Show only files with HTTP methods (API routes)"
          />
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Highlights</h3>
        <div className={styles.buttonGroup}>
          <ToggleButton
            active={state.orphansHighlighted}
            label="Orphans"
            icon="🏝️"
            onClick={() => handleToggle('orphansHighlighted')}
            size="small"
            tooltip="Highlight orphan files - files that are not imported by any other file in the project"
          />
          <ToggleButton
            active={state.circularDepsHighlighted}
            label="Circular Deps"
            icon="🔄"
            onClick={() => handleToggle('circularDepsHighlighted')}
            size="small"
            tooltip="Highlight circular dependencies - files that form a loop where A imports B, B imports C, and C imports A"
          />
        </div>
        
        <div className={styles.thresholdGroup}>
          <ThresholdInput
            label="Line Count"
            icon="📏"
            value={state.lineCountThreshold}
            enabled={state.lineCountThresholdEnabled}
            onValueChange={(lineCountThreshold) => onStateChange({ lineCountThreshold })}
            onEnabledChange={(lineCountThresholdEnabled) => onStateChange({ lineCountThresholdEnabled })}
            min={10}
            max={1000}
            step={10}
            tooltip="Highlight files with line count greater than or equal to the threshold value"
          />
          <ThresholdInput
            label="Dependencies"
            icon="🔗"
            value={state.dependencyThreshold}
            enabled={state.dependencyThresholdEnabled}
            onValueChange={(dependencyThreshold) => onStateChange({ dependencyThreshold })}
            onEnabledChange={(dependencyThresholdEnabled) => onStateChange({ dependencyThresholdEnabled })}
            min={1}
            max={100}
            step={1}
            tooltip="Highlight files with total dependencies (imports + importers) greater than or equal to the threshold value"
          />
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Panels</h3>
        <div className={styles.buttonGroup}>
          <ToggleButton
            active={state.legendVisible}
            label="Legend"
            icon="📊"
            onClick={() => handleToggle('legendVisible')}
            size="small"
            tooltip="Show/hide the legend panel explaining node colors and sizes"
          />
          <ToggleButton
            active={state.circularDepsPanelVisible}
            label={`Circular (${graphData.circularDependencies.length})`}
            icon="🔄"
            onClick={() => handleToggle('circularDepsPanelVisible')}
            size="small"
            tooltip="Show/hide the circular dependencies panel listing all detected circular import chains"
          />
          <ToggleButton
            active={state.externalDepsPanelVisible}
            label={`External (${graphData.externalDependencies.size})`}
            icon="📦"
            onClick={() => handleToggle('externalDepsPanelVisible')}
            size="small"
            tooltip="Show/hide the external dependencies panel listing all npm packages and external imports"
          />
        </div>
      </div>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Files:</span>
          <span className={styles.statValue}>{graphData.nodes.length}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Dependencies:</span>
          <span className={styles.statValue}>{graphData.edges.length}</span>
        </div>
      </div>
    </div>
  );
};