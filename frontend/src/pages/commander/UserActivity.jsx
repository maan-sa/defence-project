import React from 'react';

export const UserActivity = () => {
  return (
    <div style={{ backgroundColor: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '2rem' }}>
      <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', margin: '0 0 1rem 0' }}>User Activity</h3>
      <p style={{ color: '#666' }}>Active sessions, access logs, and administrative actions will be tracked here.</p>
    </div>
  );
};
