import React, { useState, useEffect } from 'react';
import { SecurityLogTable } from '../../components/commander/SecurityLogTable';
import api from '../../services/api';

export const SecurityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await api.get('/logs');
      // Format backend SecurityLog entity into the shape expected by SecurityLogTable
      const formattedLogs = res.data.map(log => ({
        id: log.id,
        timestamp: log.timestamp,
        eventType: log.eventType,
        description: log.description,
        // Combine userId and relatedMessageId into the details column
        details: [
          log.userId ? `User ID: ${log.userId}` : '',
          log.relatedMessageId ? `Msg ID: ${log.relatedMessageId}` : ''
        ].filter(Boolean).join(' | ') || '-'
      }));
      setLogs(formattedLogs);
    } catch (err) {
      console.error('Failed to fetch security logs', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', margin: 0 }}>System Security Logs</h3>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', marginTop: '0.5rem' }}>
        <p style={{ color: '#666', fontSize: '0.9rem', margin: 0 }}>
          Monitoring authentication, message routing, and security exception events.
        </p>
        <button 
          onClick={fetchLogs} 
          disabled={loading}
          style={{ padding: '0.4rem 0.8rem', cursor: 'pointer', backgroundColor: '#eeeeee', border: '1px solid #ccc', borderRadius: '4px' }}
        >
          {loading ? 'Refreshing...' : 'Refresh Logs'}
        </button>
      </div>
      
      <div style={{ backgroundColor: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1rem' }}>
        {loading && logs.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666' }}>Loading security logs...</p>
        ) : (
          <SecurityLogTable logs={logs} />
        )}
      </div>
    </div>
  );
};
