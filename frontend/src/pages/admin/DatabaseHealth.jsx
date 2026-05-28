import React from 'react';

export const DatabaseHealth = () => {
  return (
    <div className="card">
      <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Database Health Monitor</h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
          <div>
            <h4 style={{ margin: '0 0 0.25rem 0', color: '#0f172a' }}>Connection Pool</h4>
            <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Active connections to primary node</span>
          </div>
          <div style={{ fontWeight: 'bold', color: '#166534', backgroundColor: '#dcfce7', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.875rem' }}>
            Healthy (24/100)
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
          <div>
            <h4 style={{ margin: '0 0 0.25rem 0', color: '#0f172a' }}>Query Latency</h4>
            <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Average response time across all queries</span>
          </div>
          <div style={{ fontWeight: 'bold', color: '#166534', backgroundColor: '#dcfce7', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.875rem' }}>
            4ms avg
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
          <div>
            <h4 style={{ margin: '0 0 0.25rem 0', color: '#0f172a' }}>Storage Utilization</h4>
            <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Allocated block storage usage</span>
          </div>
          <div style={{ fontWeight: 'bold', color: '#ca8a04', backgroundColor: '#fef08a', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.875rem' }}>
            68% (340GB/500GB)
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
          <div>
            <h4 style={{ margin: '0 0 0.25rem 0', color: '#0f172a' }}>Replication Status</h4>
            <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Read replica sync delay</span>
          </div>
          <div style={{ fontWeight: 'bold', color: '#166534', backgroundColor: '#dcfce7', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.875rem' }}>
            Syncing (lag {'<'} 1s)
          </div>
        </div>
      </div>
    </div>
  );
};
