import React from 'react';
import { Panel } from '../UI/Panel';
import { GraphNode } from '../../types/graph';
import { formatFileSize, formatNumber } from '../../utils/formatters';
import { getFileTypeLabel, getNextjsTypeLabel } from '../../utils/colorSchemes';
import styles from './FileDetailsPanel.module.css';

export interface FileDetailsPanelProps {
  visible: boolean;
  onClose: () => void;
  node: GraphNode | null;
}

export const FileDetailsPanel: React.FC<FileDetailsPanelProps> = ({
  visible,
  onClose,
  node
}) => {
  if (!node) {
    return (
      <Panel
        visible={visible}
        onClose={onClose}
        title="File Details"
        className={styles.fileDetailsPanel}
      >
        <div className={styles.noSelection}>
          <p>No file selected</p>
          <p className={styles.hint}>Click on a node to view details</p>
        </div>
      </Panel>
    );
  }

  return (
    <Panel
      visible={visible}
      onClose={onClose}
      title="File Details"
      className={styles.fileDetailsPanel}
    >
      <div className={styles.details}>
        <div className={styles.header}>
          <h3 className={styles.fileName}>{node.label}</h3>
          <div
            className={styles.colorIndicator}
            style={{ backgroundColor: node.color }}
          />
        </div>

        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Path</h4>
          <div className={styles.info}>
            <span className={styles.value} style={{ wordBreak: 'break-all', fontSize: '0.9em' }}>
              {node.id}
            </span>
          </div>
        </div>

        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Type</h4>
          <div className={styles.info}>
            <span className={styles.label}>File Type:</span>
            <span className={styles.value}>{node.fileType ? getFileTypeLabel(node.fileType) : 'Unknown'}</span>
          </div>
          {node.nextjsType && (
            <div className={styles.info}>
              <span className={styles.label}>Next.js Type:</span>
              <span className={styles.value}>{getNextjsTypeLabel(node.nextjsType)}</span>
            </div>
          )}
        </div>

        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Metrics</h4>
          <div className={styles.info}>
            <span className={styles.label}>Lines of Code:</span>
            <span className={styles.value}>{formatNumber(node.lines)}</span>
          </div>
          <div className={styles.info}>
            <span className={styles.label}>File Size:</span>
            <span className={styles.value}>{formatFileSize(node.fileSize)}</span>
          </div>
          <div className={styles.info}>
            <span className={styles.label}>Cluster:</span>
            <span className={styles.value}>{node.cluster || 'None'}</span>
          </div>
        </div>

        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Dependencies</h4>
          <div className={styles.info}>
            <span className={styles.label}>Imports:</span>
            <span className={styles.value}>{formatNumber(node.imports)}</span>
          </div>
          <div className={styles.info}>
            <span className={styles.label}>Imported By:</span>
            <span className={styles.value}>{formatNumber(node.importedBy)}</span>
          </div>
          {node.externalDependencies && node.externalDependencies.length > 0 && (
            <div className={styles.info}>
              <span className={styles.label}>External Deps:</span>
              <span className={styles.value}>{formatNumber(node.externalDependencies.length)}</span>
            </div>
          )}
        </div>

        {node.externalDependencies && node.externalDependencies.length > 0 && (
          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>External Dependencies</h4>
            <ul className={styles.depList}>
              {node.externalDependencies.map((dep) => (
                <li key={dep} className={styles.depItem}>
                  {dep}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Flags</h4>
          <div className={styles.flags}>
            {node.isTest && <span className={styles.flag}>🧪 Test File</span>}
            {node.isOrphan && <span className={styles.flag}>🔴 Orphan</span>}
            {node.isExternal && <span className={styles.flag}>📦 External</span>}
          </div>
        </div>
      </div>
    </Panel>
  );
};