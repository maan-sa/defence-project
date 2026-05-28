import React from 'react';

export const SecurityLogTable = ({ logs }) => {
  // Determine row styling for exception events
  const getRowStyle = (eventType) => {
    const errorEvents = [
      'Replay Attack Detected',
      'Signature Verification Failed',
      'Message Expired',
      'Invalid Token'
    ];
    
    if (errorEvents.includes(eventType)) {
      return { backgroundColor: '#ffebee', color: '#d32f2f' };
    }
    return {};
  };

  // Determine badge styling for exception events
  const getBadgeStyle = (eventType) => {
    const errorEvents = [
      'Replay Attack Detected',
      'Signature Verification Failed',
      'Message Expired',
      'Invalid Token'
    ];
    
    if (errorEvents.includes(eventType)) {
      return { 
        backgroundColor: '#d32f2f', 
        color: 'white', 
        padding: '0.2rem 0.5rem', 
        borderRadius: '4px',
        fontSize: '0.85rem',
        fontWeight: 'bold'
      };
    }
    return {
      backgroundColor: '#e0e0e0', 
      color: '#333', 
      padding: '0.2rem 0.5rem', 
      borderRadius: '4px',
      fontSize: '0.85rem'
    };
  };

  return (
    <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.95rem' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid var(--border-color)', backgroundColor: 'var(--secondary-color)' }}>
            <th style={{ padding: '0.75rem', fontWeight: 'bold' }}>Timestamp</th>
            <th style={{ padding: '0.75rem', fontWeight: 'bold' }}>Event Type</th>
            <th style={{ padding: '0.75rem', fontWeight: 'bold' }}>Description</th>
            <th style={{ padding: '0.75rem', fontWeight: 'bold' }}>Details</th>
          </tr>
        </thead>
        <tbody>
          {logs && logs.length > 0 ? (
            logs.map((log, index) => (
              <tr key={log.id || index} style={{ borderBottom: '1px solid var(--border-color)', ...getRowStyle(log.eventType) }}>
                <td style={{ padding: '0.75rem' }}>{new Date(log.timestamp).toLocaleString()}</td>
                <td style={{ padding: '0.75rem' }}>
                  <span style={getBadgeStyle(log.eventType)}>{log.eventType}</span>
                </td>
                <td style={{ padding: '0.75rem' }}>{log.description}</td>
                <td style={{ padding: '0.75rem' }}>{log.details || '-'}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>No security logs found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
