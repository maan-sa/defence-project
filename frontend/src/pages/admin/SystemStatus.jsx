import React from 'react';


export const SystemStatus = () => {
  return (
    <div className="card">
      <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>System Status</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div style={{ padding: '1.5rem', backgroundColor: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
          <h3 style={{ color: '#166534', marginBottom: '1rem' }}>Overall Health</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#22c55e' }}></div>
            <span style={{ fontWeight: '600' }}>All Systems Operational</span>
          </div>
        </div>
        
        <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#334155', marginBottom: '1rem' }}>Active Connections</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#0f172a', margin: 0 }}>142</p>
        </div>

        <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#334155', marginBottom: '1rem' }}>Message Throughput</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0f172a', margin: 0 }}>45 / min</p>
        </div>

        <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#334155', marginBottom: '1rem' }}>Last Security Audit</h3>
          <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#0f172a', margin: 0 }}>Today, 08:00 AM</p>
        </div>
      </div>
    </div>
  );
};
