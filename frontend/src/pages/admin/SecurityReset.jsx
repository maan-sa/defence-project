import React, { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

export const SecurityReset = () => {
  const { logout } = useAuth();
  const [showConfirm, setShowConfirm] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetComplete, setResetComplete] = useState(false);
  const [error, setError] = useState('');
  
  const [progress, setProgress] = useState({
    tokens: false,
    keys: false,
    messages: false
  });

  const handleReset = async () => {
    setShowConfirm(false);
    setResetting(true);
    setError('');

    try {
      // Simulate progress UI updates before API returns
      setTimeout(() => setProgress(p => ({ ...p, tokens: true })), 500);
      setTimeout(() => setProgress(p => ({ ...p, keys: true })), 1500);
      setTimeout(() => setProgress(p => ({ ...p, messages: true })), 2500);

      await api.post('/admin/security-reset');
      
      setTimeout(() => {
        setResetting(false);
        setResetComplete(true);
        setTimeout(() => {
          logout();
        }, 3000);
      }, 3000);
      
    } catch (err) {
      console.error('Security reset failed', err);
      setError('Failed to execute security reset. Check system logs.');
      setResetting(false);
    }
  };

  return (
    <div className="card">
      <h2 style={{ marginBottom: '1.5rem', color: '#dc2626' }}>Emergency Security Reset</h2>
      <p style={{ color: '#64748b', marginBottom: '2rem' }}>
        Initiating a security reset will immediately invalidate all active sessions, 
        revoke active encryption keys, and securely clear all message data.
        This action cannot be undone.
      </p>

      {error && (
        <div style={{ backgroundColor: '#fef2f2', color: '#991b1b', padding: '1rem', borderRadius: '6px', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {resetComplete ? (
        <div style={{ backgroundColor: '#f0fdf4', color: '#166534', padding: '1.5rem', borderRadius: '8px', border: '1px solid #bbf7d0', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '0.5rem' }}>System Recovery Complete</h3>
          <p>The system has been successfully reset and secured.</p>
          <p style={{ marginTop: '1rem', fontWeight: 'bold' }}>Logging you out securely...</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button 
            onClick={() => setShowConfirm(true)}
            disabled={resetting}
            style={{ 
              backgroundColor: '#dc2626', 
              color: 'white', 
              padding: '0.75rem 1.5rem', 
              borderRadius: '6px', 
              border: 'none', 
              fontWeight: 'bold',
              cursor: resetting ? 'not-allowed' : 'pointer',
              opacity: resetting ? 0.7 : 1
            }}
          >
            {resetting ? 'Executing Reset...' : 'INITIATE SECURE RESET'}
          </button>

          {resetting && (
            <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
               <h3 style={{ fontSize: '1.1rem' }}>Reset Progress</h3>
               
               <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                 <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: progress.tokens ? '#22c55e' : '#e2e8f0', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontSize: '12px' }}>
                     {progress.tokens && '✓'}
                 </div>
                 <span style={{ color: progress.tokens ? '#0f172a' : '#64748b' }}>Invalidate JWT tokens</span>
               </div>
               
               <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                 <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: progress.keys ? '#22c55e' : '#e2e8f0', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontSize: '12px' }}>
                     {progress.keys && '✓'}
                 </div>
                 <span style={{ color: progress.keys ? '#0f172a' : '#64748b' }}>Revoke encryption keys</span>
               </div>

               <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                 <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: progress.messages ? '#22c55e' : '#e2e8f0', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontSize: '12px' }}>
                     {progress.messages && '✓'}
                 </div>
                 <span style={{ color: progress.messages ? '#0f172a' : '#64748b' }}>Clear messages</span>
               </div>
            </div>
          )}
        </div>
      )}

      {showConfirm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', 
          justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px', maxWidth: '400px', width: '90%' }}>
            <h3 style={{ color: '#dc2626', marginBottom: '1rem' }}>Confirm Security Reset</h3>
            <p style={{ marginBottom: '2rem' }}>Are you absolutely sure you want to execute a total security reset? This will wipe all messages and keys.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button 
                onClick={() => setShowConfirm(false)}
                style={{ padding: '0.5rem 1rem', background: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button 
                onClick={handleReset}
                style={{ padding: '0.5rem 1rem', background: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
