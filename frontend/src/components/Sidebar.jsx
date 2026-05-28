import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  HomeIcon, 
  InboxIcon, 
  PaperAirplaneIcon, 
  ShieldCheckIcon, 
  CpuChipIcon, 
  ClipboardDocumentCheckIcon, 
  Cog6ToothIcon, 
  ArrowLeftOnRectangleIcon,
  UserCircleIcon,
  ExclamationCircleIcon,
  VideoCameraIcon
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Dashboard', path: `/dashboard/${user.role.toLowerCase()}`, icon: HomeIcon, roles: ['SOLDIER', 'COMMANDER', 'ADMIN'] },
    { name: 'Inbox', path: `/dashboard/${user.role.toLowerCase()}/messages`, icon: InboxIcon, roles: ['COMMANDER', 'ADMIN', 'SOLDIER'], exact: true },
    { name: 'Sent Messages', path: `/dashboard/${user.role.toLowerCase()}/messages?tab=outbox`, icon: PaperAirplaneIcon, roles: ['COMMANDER', 'ADMIN', 'SOLDIER'] },
    { name: 'Crypto Visualization', path: '/dashboard/message/last', icon: CpuChipIcon, roles: ['COMMANDER', 'ADMIN', 'SOLDIER'] },
    { name: 'Device Fleet', path: `/dashboard/${user.role.toLowerCase()}/devices`, icon: ShieldCheckIcon, roles: ['COMMANDER', 'ADMIN'] },
    { name: 'Audit Logs', path: '/dashboard/commander/audit', icon: ClipboardDocumentCheckIcon, roles: ['COMMANDER', 'ADMIN'] },
    { name: 'CCTV Camera', path: `/dashboard/${user.role.toLowerCase()}/tactical`, icon: VideoCameraIcon, roles: ['COMMANDER', 'ADMIN'] },
    { name: 'Security Alerts', path: '/dashboard/commander/alerts', icon: ExclamationCircleIcon, roles: ['COMMANDER', 'ADMIN'] },
    { name: 'Settings', path: '/settings', icon: Cog6ToothIcon, roles: ['SOLDIER', 'COMMANDER', 'ADMIN'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user.role));

  const navLinkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    borderRadius: '10px',
    marginBottom: '0.4rem',
    textDecoration: 'none',
    fontSize: '0.925rem',
    fontWeight: isActive ? '600' : '400',
    color: isActive ? 'var(--cyan-primary)' : 'var(--text-secondary)',
    backgroundColor: isActive ? 'rgba(6, 182, 212, 0.1)' : 'transparent',
    border: isActive ? '1px solid var(--border-active)' : '1px solid transparent',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  });

  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      height: '100vh',
      backgroundColor: 'var(--bg-charcoal)',
      borderRight: '1px solid var(--border-dim)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
    }}>
      {/* Profile Section */}
      <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-dim)', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            borderRadius: '10px', 
            backgroundColor: 'var(--bg-slate)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--cyan-primary)',
            border: '1px solid var(--border-active)'
          }}>
            <UserCircleIcon style={{ width: '28px' }} />
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.95rem', fontWeight: 'bold', color: 'white', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
              {user.username}
            </div>
            <div className="badge badge-info" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', marginTop: '0.2rem' }}>
              {user.role}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav style={{ flex: 1, padding: '0 0.75rem' }}>
        {filteredMenu.map((item) => (
          <NavLink key={item.name} to={item.path} style={navLinkStyle}>
            <item.icon style={{ width: '20px', transition: 'transform 0.2s' }} />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout Section */}
      <div style={{ padding: '1rem 0.75rem', borderTop: '1px solid var(--border-dim)' }}>
        <button 
          onClick={logout} 
          className="secondary"
          style={{ 
            width: '100%', 
            justifyContent: 'flex-start', 
            color: '#f87171',
            border: '1px solid rgba(248, 113, 113, 0.2)',
            background: 'rgba(248, 113, 113, 0.05)'
          }}
        >
          <ArrowLeftOnRectangleIcon style={{ width: '20px' }} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
