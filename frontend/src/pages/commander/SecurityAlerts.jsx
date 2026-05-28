import React from 'react';

export const SecurityAlerts = () => {
  return (
    <div style={{ backgroundColor: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '2rem' }}>
      <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', margin: '0 0 1rem 0' }}>Security Alerts</h3>
      <p style={{ color: '#666' }}>Active security incidents and network threat detections will be displayed here.</p>
    </div>
  );
};
