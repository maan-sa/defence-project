import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { 
  ShieldCheckIcon, 
  CpuChipIcon, 
  GlobeAltIcon, 
  ServerIcon,
  ClockIcon,
  UserIcon,
  BoltIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const TacticalMonitor = () => {
    const [events, setEvents] = useState([]);
    const [stats, setStats] = useState({
        totalOps: 0,
        threatsBlocked: 0,
        activeChannels: 0,
        systemHealth: '100%'
    });
    const scrollRef = useRef(null);

    useEffect(() => {
        const interval = setInterval(fetchLiveFlow, 2000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = 0; // Newest at top
        }
    }, [events]);

    const fetchLiveFlow = async () => {
        try {
            const res = await api.get('/audit/live-flow');
            const newEvents = res.data;
            setEvents(newEvents);
            
            // Derive tactical stats
            setStats({
                totalOps: newEvents.length,
                threatsBlocked: newEvents.filter(e => e.eventType.includes('FAILURE') || e.eventType.includes('ALERT') || e.eventType.includes('LOCKED')).length,
                activeChannels: new Set(newEvents.map(e => e.affectedUser)).size,
                systemHealth: 'OPTIMAL'
            });
        } catch (err) {
            console.error("CCTV Feed Interrupted:", err);
        }
    };

    const getEventIcon = (type) => {
        if (type.includes('CRYPTO')) return <CpuChipIcon className="tactical-pulse" style={{ width: '18px', color: 'var(--cyan-primary)' }} />;
        if (type.includes('DATABASE')) return <ServerIcon style={{ width: '18px', color: 'var(--military-green)' }} />;
        if (type.includes('NETWORK')) return <GlobeAltIcon style={{ width: '18px', color: 'var(--amber-warning)' }} />;
        if (type.includes('ALERT') || type.includes('ERROR')) return <ExclamationTriangleIcon style={{ width: '18px', color: 'var(--crimson-alert)' }} />;
        return <BoltIcon style={{ width: '18px', color: 'var(--text-secondary)' }} />;
    };

    return (
        <div style={{ padding: '1.5rem', height: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem', overflow: 'hidden' }}>
            {/* HUD Status Bar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                {[
                    { label: 'OP_COUNT', val: stats.totalOps, icon: BoltIcon },
                    { label: 'THREAT_NEUTRALIZED', val: stats.threatsBlocked, icon: ShieldCheckIcon, color: 'var(--crimson-alert)' },
                    { label: 'ACTIVE_ENTITIES', val: stats.activeChannels, icon: UserIcon },
                    { label: 'SYSTEM_STATUS', val: stats.systemHealth, icon: ServerIcon, color: 'var(--military-green)' }
                ].map(stat => (
                    <div key={stat.label} className="command-panel" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <stat.icon style={{ width: '24px', color: stat.color || 'var(--cyan-primary)' }} />
                        <div>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>{stat.label}</div>
                            <div className="mono" style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{stat.val}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Live Feed Terminal */}
            <div className="command-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid var(--border-active)' }}>
                <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-dim)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(6, 182, 212, 0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                         <div className="tactical-pulse" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#ef4444' }}></div>
                         <span className="mono" style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>LIVE_TACTICAL_DATA_STREAM</span>
                    </div>
                    <span className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>GRID_REF: 12-B // CH_99</span>
                </div>

                <div 
                    ref={scrollRef}
                    style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
                >
                    {events.map((event, i) => (
                        <div 
                            key={event.id || i}
                            style={{ 
                                padding: '0.75rem', 
                                backgroundColor: 'rgba(255,255,255,0.02)', 
                                border: '1px solid var(--border-dim)',
                                borderRadius: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                                opacity: i === 0 ? 1 : 0.7,
                                animation: i === 0 ? 'fadeIn 0.3s ease-out' : 'none'
                            }}
                        >
                            <div style={{ minWidth: '80px', fontSize: '0.65rem', color: 'var(--text-secondary)' }} className="mono">
                                {new Date(event.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '150px' }}>
                                {getEventIcon(event.eventType)}
                                <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--cyan-primary)' }}>{event.eventType}</span>
                            </div>

                            <div style={{ flex: 1, fontSize: '0.85rem' }}>
                                <span style={{ color: 'var(--military-green)', fontWeight: '600' }}>{event.affectedUser}: </span>
                                <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{event.description}</span>
                            </div>

                            {event.relatedMessageId && (
                                <div style={{ fontSize: '0.65rem', color: 'var(--amber-warning)', border: '1px solid rgba(245,158,11,0.2)', padding: '0.1rem 0.4rem', borderRadius: '2px' }} className="mono">
                                    MSG_{event.relatedMessageId.substring(0, 8)}
                                </div>
                            )}
                        </div>
                    ))}
                    {events.length === 0 && (
                        <div className="flex-center" style={{ height: '100%', flexDirection: 'column', opacity: 0.3 }}>
                            <ClockIcon style={{ width: '48px', marginBottom: '1rem' }} />
                            <p className="mono">AWAITING SYSTEM HEARTBEAT...</p>
                        </div>
                    )}
                </div>
            </div>
            
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .tactical-pulse {
                    animation: pulse-border 2s infinite;
                }
                @keyframes pulse-border {
                    0% { opacity: 1; }
                    50% { opacity: 0.4; }
                    100% { opacity: 1; }
                }
            `}</style>
        </div>
    );
};

export default TacticalMonitor;
