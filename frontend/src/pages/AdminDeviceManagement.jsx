import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  ShieldCheckIcon, 
  ShieldExclamationIcon, 
  XCircleIcon, 
  ArrowPathIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const AdminDeviceManagement = () => {
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDevices();
    }, []);

    const fetchDevices = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/devices');
            setDevices(response.data);
            setError(null);
        } catch (err) {
            setError('Failed to fetch devices. You may not have administrative privileges.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (deviceId, newStatus) => {
        try {
            console.log(`[DEVICE_FLEET] Updating device ${deviceId} to ${newStatus}`);
            await api.patch(`/admin/devices/${deviceId}/status`, { status: newStatus });
            fetchDevices(); // Refresh list
        } catch (err) {
            console.error('[DEVICE_FLEET] Update failed:', err);
            alert('Failed to update device status: ' + (err.response?.data?.message || err.message));
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'ACTIVE':
                return <div className="badge badge-success"><ShieldCheckIcon style={{ width: '14px' }} /> ACTIVE</div>;
            case 'LOST':
                return <div className="badge badge-warning"><ExclamationTriangleIcon style={{ width: '14px' }} /> LOST</div>;
            case 'REVOKED':
                return <div className="badge badge-error"><XCircleIcon style={{ width: '14px' }} /> REVOKED</div>;
            default:
                return status;
        }
    };

    if (loading) return (
      <div className="flex-center" style={{ height: '100%', flexDirection: 'column', gap: '1rem', color: 'var(--text-secondary)' }}>
        <ArrowPathIcon style={{ width: '32px', animation: 'pulse 1.5s infinite' }} />
        <p className="mono">RETRIEVING TACTICAL MANIFEST...</p>
      </div>
    );

    return (
        <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
            <div className="command-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.25rem', color: 'var(--cyan-primary)' }}>DEVICE FLEET COMMAND</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Central registry of authorized communication hardware</p>
                </div>
                <button 
                    className="secondary"
                    onClick={fetchDevices}
                    title="Refresh Manifest"
                >
                    <ArrowPathIcon style={{ width: '20px' }} />
                </button>
            </div>

            {error && (
                <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '1rem', borderRadius: '8px', color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <ShieldExclamationIcon style={{ width: '24px' }} />
                    <span className="mono" style={{ fontSize: '0.9rem' }}>{error}</span>
                </div>
            )}

            <div className="command-panel" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: 'var(--bg-slate)', borderBottom: '1px solid var(--border-dim)' }}>
                        <tr>
                            <th style={{ padding: '1rem', fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Hardware / User</th>
                            <th style={{ padding: '1rem', fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Operational Status</th>
                            <th style={{ padding: '1rem', fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>System GUID</th>
                            <th style={{ padding: '1rem', fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Security Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {devices.length === 0 ? (
                            <tr>
                                <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                                    No hardware registered in this sector.
                                </td>
                            </tr>
                        ) : (
                            devices.map((device) => (
                                <tr key={device.deviceId} style={{ borderBottom: '1px solid var(--border-dim)' }}>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontWeight: '600' }}>{device.deviceName}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--military-green)', marginTop: '0.2rem' }}>CID: {device.userId}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        {getStatusBadge(device.status)}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{device.deviceId}</span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            {device.status === 'ACTIVE' && (
                                                <button 
                                                    onClick={() => updateStatus(device.deviceId, 'LOST')}
                                                    className="secondary"
                                                    style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', color: 'var(--amber-warning)', borderColor: 'rgba(245, 158, 11, 0.3)' }}
                                                >
                                                    REPORT LOST
                                                </button>
                                            )}
                                            {device.status === 'LOST' && (
                                                <button 
                                                    onClick={() => updateStatus(device.deviceId, 'ACTIVE')}
                                                    className="secondary"
                                                    style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem', color: 'var(--military-green)', borderColor: 'rgba(22, 101, 52, 0.3)' }}
                                                >
                                                    RESTORE
                                                </button>
                                            )}
                                            {device.status !== 'REVOKED' && (
                                                <button 
                                                    onClick={() => updateStatus(device.deviceId, 'REVOKED')}
                                                    className="danger"
                                                    style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}
                                                >
                                                    REVOKE
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminDeviceManagement;
