import React from 'react';
import { Outlet } from 'react-router-dom';

export const SoldierDashboard = () => {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <header style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="mono" style={{ color: 'var(--cyan-primary)', fontSize: '1.25rem' }}>
          SOLDIER COMMAND TERMINAL
        </h2>
        <div className="badge badge-success">Operational</div>
      </header>
      <div style={{ flex: 1, minHeight: 0 }}>
        <Outlet />
      </div>
    </div>
  );
};
