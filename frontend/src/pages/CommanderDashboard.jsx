import React from 'react';
import { Outlet } from 'react-router-dom';

export const CommanderDashboard = () => {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <header style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-dim)', paddingBottom: '1rem' }}>
        <h2 className="mono" style={{ color: 'var(--amber-warning)', fontSize: '1.25rem' }}>
          COMMANDER STRATEGIC HUB
        </h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
           <div className="badge badge-info">Level 4 Clearance</div>
           <div className="badge badge-success">System Stable</div>
        </div>
      </header>
      <div style={{ flex: 1, minHeight: 0 }}>
        <Outlet />
      </div>
    </div>
  );
};
