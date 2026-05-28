import React from 'react';
import { Outlet } from 'react-router-dom';

export const AdminDashboard = () => {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <header style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(220, 38, 38, 0.05)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(220, 38, 38, 0.2)' }}>
        <h2 className="mono" style={{ color: '#ef4444', fontSize: '1.25rem' }}>
          ROOT SYSTEM CONSOLE
        </h2>
        <div className="badge badge-error">ELEVATED PRIVILEGES</div>
      </header>
      <div style={{ flex: 1, minHeight: 0 }}>
        <Outlet />
      </div>
    </div>
  );
};
