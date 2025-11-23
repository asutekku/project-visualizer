import React from 'react';
import { ControlPanelProps } from '../../types/components';
import { ColorSchemeSelector } from './ColorSchemeSelector';
import { NodeSizeSelector } from './NodeSizeSelector';
import { SearchInput } from './SearchInput';
import { ToggleButton } from './ToggleButton';
import { ThresholdInput } from './ThresholdInput';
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

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Visibility</h3>
        <div className={styles.buttonGroup}>
          <ToggleButton
            active={state.testsHidden}
            label="Hide Tests"
            icon="🧪"
            onClick={() => handleToggle('testsHidden')}
            size="small"
          />
          <ToggleButton
            active={state.externalNodesHidden}
            label="Hide External"
            icon="📦"
            onClick={() => handleToggle('externalNodesHidden')}
            size="small"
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
          />
          <ToggleButton
            active={state.circularDepsHighlighted}
            label="Circular Deps"
            icon="🔄"
            onClick={() => handleToggle('circularDepsHighlighted')}
            size="small"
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
          />
          <ToggleButton
            active={state.circularDepsPanelVisible}
            label={`Circular (${graphData.circularDependencies.length})`}
            icon="🔄"
            onClick={() => handleToggle('circularDepsPanelVisible')}
            size="small"
          />
          <ToggleButton
            active={state.externalDepsPanelVisible}
            label={`External (${graphData.externalDependencies.size})`}
            icon="📦"
            onClick={() => handleToggle('externalDepsPanelVisible')}
            size="small"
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