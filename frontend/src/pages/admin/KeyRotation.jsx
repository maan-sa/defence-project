import React, { useState } from 'react';

export const KeyRotation = () => {
  const [rotating, setRotating] = useState(false);
  const [lastRotated, setLastRotated] = useState('Today, 04:00 AM');

  const handleRotate = () => {
    setRotating(true);
    setTimeout(() => {
      setRotating(false);
      setLastRotated('Just now');
    }, 2000);
  };

  return (
    <div className="card">
      <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Cryptographic Key Rotation</h2>
      
      <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '2rem' }}>
        <h3 style={{ color: '#334155', marginBottom: '1rem' }}>Master Key Status</h3>
        <p style={{ margin: '0 0 0.5rem 0' }}><strong>Current Key ID:</strong> <code>MK-2026-A9F3</code></p>
        <p style={{ margin: '0 0 0.5rem 0' }}><strong>Algorithm:</strong> AES-256-GCM</p>
        <p style={{ margin: 0 }}><strong>Last Rotated:</strong> {lastRotated}</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <p style={{ color: '#64748b' }}>
          Manual key rotation will instantly generate new system-wide encryption keys. Existing sessions will 
          seamlessly transition to the new keys without interruption.
        </p>
        <button 
          onClick={handleRotate}
          disabled={rotating}
          style={{ 
            backgroundColor: '#2563eb', 
            color: 'white', 
            padding: '0.75rem 1.5rem', 
            borderRadius: '6px', 
            border: 'none', 
            fontWeight: 'bold',
            alignSelf: 'flex-start',
            cursor: rotating ? 'not-allowed' : 'pointer',
            opacity: rotating ? 0.7 : 1
          }}
        >
          {rotating ? 'ROTATING KEYS...' : 'ROTATE MASTER KEY'}
        </button>
      </div>
    </div>
  );
};
