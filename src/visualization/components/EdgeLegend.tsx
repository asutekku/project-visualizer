import React from 'react';

const EdgeLegend: React.FC = () => {
  return (
    <div
      style={{
        backgroundColor: 'rgba(42, 42, 42, 0.95)',
        padding: '12px 16px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        fontSize: '13px',
        color: '#ffffff',
        minWidth: '200px',
      }}
    >
      <div style={{ fontWeight: 'bold', marginBottom: '8px', fontSize: '14px' }}>
        Edge Colors (on hover)
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '24px',
              height: '3px',
              backgroundColor: '#2ecc71',
              borderRadius: '2px',
            }}
          />
          <span>Dependencies (outgoing)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '24px',
              height: '3px',
              backgroundColor: '#3498db',
              borderRadius: '2px',
            }}
          />
          <span>Dependents (incoming)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '24px',
              height: '3px',
              backgroundColor: '#e74c3c',
              borderRadius: '2px',
            }}
          />
          <span>Circular dependencies</span>
        </div>
      </div>
    </div>
  );
};

export default EdgeLegend;