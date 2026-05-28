import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { 
  UserCircleIcon, 
  ShieldCheckIcon, 
  BellIcon, 
  PaintBrushIcon,
  CpuChipIcon,
  LockClosedIcon,
  GlobeAltIcon,
  ArrowPathIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

export const Settings = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Local Settings State (persisted in localStorage for demo)
  const [settings, setSettings] = useState({
    notifications: JSON.parse(localStorage.getItem('setting_notifications') || 'true'),
    highContrast: JSON.parse(localStorage.getItem('setting_highContrast') || 'false'),
    autoDecrypt: JSON.parse(localStorage.getItem('setting_autoDecrypt') || 'true'),
    broadcastAlerts: JSON.parse(localStorage.getItem('setting_broadcastAlerts') || 'true')
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/users/me');
      setProfile(res.data);
    } catch (err) {
      console.error("Failed to fetch profile", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (key) => {
    const newVal = !settings[key];
    setSettings(prev => ({ ...prev, [key]: newVal }));
    localStorage.setItem(`setting_${key}`, JSON.stringify(newVal));
  };

  const tabs = [
    { id: 'profile', name: 'Identity', icon: UserCircleIcon },
    { id: 'security', name: 'Security', icon: ShieldCheckIcon },
    { id: 'preferences', name: 'System Prefs', icon: PaintBrushIcon },
  ];

  if (user.role === 'ADMIN') {
    tabs.push({ id: 'admin', name: 'Command Control', icon: CpuChipIcon });
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6">
            <div className="command-panel p-1.5" style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
              <div style={{ 
                width: '100px', 
                height: '100px', 
                borderRadius: '12px', 
                backgroundColor: 'var(--bg-slate)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--cyan-primary)',
                border: '1px solid var(--border-active)'
              }}>
                <UserCircleIcon style={{ width: '60px' }} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{user.username}</h2>
                <div className="badge badge-info">{user.role}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  Personnel ID: <span className="mono">{user.userId}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div className="command-panel p-1">
                <h3 style={{ fontSize: '0.9rem', marginBottom: '1rem', color: 'var(--cyan-primary)' }}>Personal Details</h3>
                <div className="space-y-4">
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Designation</label>
                    <div style={{ marginTop: '0.2rem' }}>{user.role === 'ADMIN' ? 'Site Administrator' : user.role === 'COMMANDER' ? 'Field Commander' : 'Tactical Operator'}</div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Account Created</label>
                    <div style={{ marginTop: '0.2rem' }}>{profile ? new Date(profile.createdAt).toLocaleDateString() : 'Loading...'}</div>
                  </div>
                </div>
              </div>
              
              <div className="command-panel p-1">
                <h3 style={{ fontSize: '0.9rem', marginBottom: '1rem', color: 'var(--cyan-primary)' }}>Unit Status</h3>
                <div className="space-y-4">
                  <div className="space-between">
                    <span style={{ fontSize: '0.9rem' }}>Tactical Access</span>
                    <span className="badge badge-success">Active</span>
                  </div>
                  <div className="space-between">
                    <span style={{ fontSize: '0.9rem' }}>Encryption Module</span>
                    <span className="badge badge-success">Online</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-6">
            <div className="command-panel p-1">
              <h3 className="flex-center" style={{ gap: '0.5rem', fontSize: '1rem', marginBottom: '1.5rem', justifyContent: 'flex-start' }}>
                <LockClosedIcon style={{ width: '20px', color: 'var(--cyan-primary)' }} />
                Cryptographic Identity
              </h3>
              
              <div className="space-y-6">
                <div>
                  <label className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Active Public Key (Device)</label>
                  <div style={{ 
                    marginTop: '0.5rem', 
                    padding: '1rem', 
                    backgroundColor: 'var(--bg-deep)', 
                    borderRadius: '6px', 
                    fontSize: '0.75rem', 
                    color: 'var(--military-green)',
                    wordBreak: 'break-all',
                    fontFamily: 'monospace',
                    border: '1px solid var(--border-dim)'
                  }}>
                    {localStorage.getItem('terminal_pub') || 'NO_HARDWARE_KEY_DETECTED'}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  <button className="secondary" style={{ padding: '1rem' }}>
                    <ArrowPathIcon style={{ width: '18px' }} />
                    Rotate Session Keys
                  </button>
                  <button className="secondary" style={{ padding: '1rem' }}>
                    <GlobeAltIcon style={{ width: '18px' }} />
                    Update Device Profile
                  </button>
                </div>
              </div>
            </div>

            <div className="command-panel p-1" style={{ borderColor: 'var(--crimson-alert)' }}>
                <h3 style={{ fontSize: '0.9rem', marginBottom: '1rem', color: '#f87171' }}>Danger Zone</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                  Request account decommissioning or emergency data purge.
                </p>
                <button className="danger" style={{ width: '100%' }}>
                  <TrashIcon style={{ width: '18px' }} />
                  Wipe Terminal Data
                </button>
            </div>
          </div>
        );

      case 'preferences':
        return (
          <div className="space-y-4">
            <div className="command-panel p-1">
              <h3 style={{ fontSize: '1rem', marginBottom: '1.5rem' }}>System Behavior</h3>
              <div className="space-y-6">
                <div className="space-between">
                  <div>
                    <div style={{ fontWeight: '600' }}>Desktop Notifications</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Receive alerts for incoming high-priority signals.</div>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={settings.notifications} 
                    onChange={() => handleToggle('notifications')}
                    style={{ width: '40px', height: '20px', cursor: 'pointer' }}
                  />
                </div>

                <div className="space-between">
                  <div>
                    <div style={{ fontWeight: '600' }}>Automatic Decryption</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Attempt to decrypt incoming payloads immediately.</div>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={settings.autoDecrypt} 
                    onChange={() => handleToggle('autoDecrypt')}
                    style={{ width: '40px', height: '20px', cursor: 'pointer' }}
                  />
                </div>

                <div className="space-between">
                  <div>
                    <div style={{ fontWeight: '600' }}>High Contrast HUD</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Increase legibility for field operations.</div>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={settings.highContrast} 
                    onChange={() => handleToggle('highContrast')}
                    style={{ width: '40px', height: '20px', cursor: 'pointer' }}
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 'admin':
        return (
          <div className="space-y-6">
            <div className="command-panel p-1">
              <h3 style={{ fontSize: '1rem', marginBottom: '1.5rem', color: 'var(--amber-warning)' }}>Global Infrastructure</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Log Retention Policy</label>
                  <select defaultValue="30" style={{ marginTop: '0.5rem' }}>
                    <option value="7">7 Days (Tactical)</option>
                    <option value="30">30 Days (Standard)</option>
                    <option value="90">90 Days (Archive)</option>
                    <option value="0">Indefinite (Military)</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Default Message TTL</label>
                  <select defaultValue="60" style={{ marginTop: '0.5rem' }}>
                    <option value="5">5 Minutes</option>
                    <option value="60">1 Hour</option>
                    <option value="1440">24 Hours</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="command-panel p-1">
              <h3 style={{ fontSize: '1rem', marginBottom: '1.25rem' }}>Emergency Broadcast</h3>
              <textarea 
                placeholder="Enter alert content for all active personnel..."
                rows={3}
                style={{ backgroundColor: 'var(--bg-deep)', marginBottom: '1rem' }}
              />
              <button className="primary" style={{ width: '100%', backgroundColor: 'var(--amber-warning)', color: 'black' }}>
                <BellIcon style={{ width: '18px' }} />
                Initiate Global Alert
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div style={{ 
      maxWidth: '1000px', 
      margin: '0 auto', 
      padding: '1rem 0',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem'
    }}>
      <div className="space-between">
        <div>
          <h1 style={{ fontSize: '1.875rem' }}>Operations Settings</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Manage your tactical identity and system preferences.</p>
        </div>
        <div style={{ color: 'var(--military-green)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'currentColor', animation: 'pulse 2s infinite' }} />
          <span className="mono" style={{ fontSize: '0.75rem' }}>ENCRYPTION_ENGINE_READY</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '2rem' }}>
        {/* Navigation Sidebar */}
        <div style={{ width: '220px', flexShrink: 0 }}>
          <div className="command-panel overflow-hidden">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  padding: '1rem',
                  borderRadius: 0,
                  backgroundColor: activeTab === tab.id ? 'var(--bg-slate)' : 'transparent',
                  color: activeTab === tab.id ? 'var(--cyan-primary)' : 'var(--text-secondary)',
                  borderLeft: activeTab === tab.id ? '4px solid var(--cyan-primary)' : '4px solid transparent',
                }}
              >
                <tab.icon style={{ width: '20px' }} />
                {tab.name}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div style={{ flex: 1 }}>
          {renderTabContent()}
        </div>
      </div>
      
      <style>{`
        .space-y-4 > * + * { margin-top: 1rem; }
        .space-y-6 > * + * { margin-top: 1.5rem; }
        .p-1 { padding: 1rem; }
        .p-1\\.5 { padding: 1.5rem; }
      `}</style>
    </div>
  );
};
