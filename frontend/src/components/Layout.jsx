import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../hooks/useAuth';

export const Layout = () => {
  const { user } = useAuth();
  const location = useLocation();
  
  // Public routes don't show the sidebar
  const isPublicRoute = ['/', '/login', '/signup'].includes(location.pathname);

  if (!user || isPublicRoute) {
    return (
      <div style={{ width: '100vw', height: '100vh', overflow: 'auto' }}>
        <Outlet />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ 
        flex: 1, 
        height: '100%', 
        overflow: 'auto',
        backgroundColor: 'var(--bg-deep)',
        position: 'relative'
      }}>
        {/* Subtle background glow for command center feel */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '-10%',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.03) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />
        
        <div style={{ height: '100%', padding: '1rem' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};
