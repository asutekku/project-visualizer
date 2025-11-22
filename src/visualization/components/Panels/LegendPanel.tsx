import React from 'react';
import { Panel } from '../UI/Panel';
import { ColorScheme } from '../../types/graph';
import { getLegendItems } from '../../utils/colorSchemes';
import styles from './LegendPanel.module.css';

export interface LegendPanelProps {
  visible: boolean;
  onClose: () => void;
  colorScheme: ColorScheme;
}

export const LegendPanel: React.FC<LegendPanelProps> = ({
  visible,
  onClose,
  colorScheme
}) => {
  const legendItems = getLegendItems(colorScheme);

  return (
    <Panel
      visible={visible}
      onClose={onClose}
      title="Legend"
      className={styles.legendPanel}
    >
      <div className={styles.legendItems}>
        {legendItems.map((item) => (
          <div key={item.label} className={styles.legendItem}>
            <div
              className={styles.colorBox}
              style={{ backgroundColor: item.color }}
            />
            <span className={styles.label}>{item.label}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
};