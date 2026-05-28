import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  ShieldCheckIcon, 
  FingerPrintIcon, 
  LockClosedIcon, 
  UserPlusIcon,
  ArrowRightOnRectangleIcon,
  CheckBadgeIcon,
  CpuChipIcon,
  CubeTransparentIcon
} from '@heroicons/react/24/outline';

export const AuthPage = () => {
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(location.pathname === '/login');
  const [formData, setFormData] = useState({ username: '', password: '', role: 'SOLDIER' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, register, loginWithBiometrics } = useAuth();
  const navigate = useNavigate();

  const handleToggle = () => {
    setIsLogin(!isLogin);
    setError('');
  };

  const getHardwareProfile = () => {
    return `${navigator.platform} - ${navigator.userAgent.split(') ')[0].split(' (')[1] || 'Unknown Terminal'}`;
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      const deviceName = getHardwareProfile();
      const terminalKeys = await import('../crypto/cryptoUtils').then(m => m.cryptoUtils.getOrCreateTerminalKey());
      const devicePublicKey = terminalKeys.publicKey;
      
      let data;
      if (isLogin) {
        data = await login({ 
          ...formData, 
          deviceName,
          devicePublicKey
        });
      } else {
        data = await register({ 
          ...formData, 
          deviceName,
          devicePublicKey
        });
      }
      navigate(`/dashboard/${data.role.toLowerCase()}`);
    } catch (err) {
      setError(err.response?.data?.message || `${isLogin ? 'Authentication' : 'Registration'} failed. Please verify credentials.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBiometricLogin = async () => {
    if (!formData.username) {
        setError('INPUT_REQUIRED: Enter username to initiate biometric handshake.');
        return;
    }
    setError('');
    setIsSubmitting(true);
    try {
        const data = await loginWithBiometrics(formData.username);
        navigate(`/dashboard/${data.role.toLowerCase()}`);
    } catch (err) {
        setError(err.response?.data?.message || err.message || 'BIO_LINK_FAILED: Device handshake interrupted.');
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-gateway" style={{
      minHeight: '100vh',
      display: 'flex',
      backgroundColor: 'var(--bg-deep)',
      color: 'white',
      overflow: 'hidden'
    }}>
      {/* Left Panel: Informational HUD */}
      <div className="auth-info-panel" style={{
        flex: 1.2,
        padding: '4rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        position: 'relative',
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.8) 100%)',
        borderRight: '1px solid var(--border-dim)'
      }}>
        {/* Background Glows */}
        <div style={{ position: 'absolute', top: '10%', left: '5%', width: '300px', height: '300px', background: 'var(--cyan-primary)', filter: 'blur(150px)', opacity: 0.1, zIndex: 0 }}></div>
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.1)', border: '1px solid var(--border-active)' }}>
              <ShieldCheckIcon style={{ width: '32px', color: 'var(--cyan-primary)' }} />
            </div>
            <h1 className="mono" style={{ fontSize: '1.5rem', letterSpacing: '2px', margin: 0 }}>SECURE_MESSENGER <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>v4.0.2</span></h1>
          </div>

          <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1.5rem', lineHeight: 1.2 }}>
            Tactical Grade <br/><span style={{ color: 'var(--military-green)' }}>Communication Intelligence.</span>
          </h2>
          
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '3rem', maxWidth: '500px' }}>
            Military-grade encryption for high-stakes field operations. Your metadata is signed, your payload is isolated, and your identity is bound to this hardware.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            {[
              { icon: CpuChipIcon, title: 'RSA-OAEP', desc: 'Asymmetric 2048-bit key encapsulation for perfect forward secrecy.' },
              { icon: CheckBadgeIcon, title: 'VERIFIED', desc: 'EdDSA-style digital signatures on every metadata block.' },
              { icon: FingerPrintIcon, title: 'WEBAUTHN', desc: 'Hardware-bound biometric multi-factor authentication.' },
              { icon: CubeTransparentIcon, title: 'ISOLATED', desc: 'Zero-Knowledge private key storage with biometric protection.' }
            ].map((feature, i) => (
              <div key={i} style={{ display: 'flex', gap: '1rem' }}>
                 <feature.icon style={{ width: '24px', flexShrink: 0, color: 'var(--military-green)', marginTop: '0.2rem' }} />
                 <div>
                    <h4 className="mono" style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem', color: 'white' }}>{feature.title}</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>{feature.desc}</p>
                 </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Heartbeat Footer */}
        <div style={{ position: 'absolute', bottom: '2rem', left: '4rem', display: 'flex', gap: '2rem' }}>
            <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                LATENCY: <span style={{ color: 'var(--military-green)' }}>12ms</span>
            </div>
            <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                UPTIME: <span style={{ color: 'var(--military-green)' }}>99.99%</span>
            </div>
            <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                ENCRYPTION: <span style={{ color: 'var(--cyan-primary)' }}>AES-256-GCM</span>
            </div>
        </div>
      </div>

      {/* Right Panel: Auth Forms */}
      <div className="auth-form-panel" style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        background: 'rgba(6, 18, 30, 1)'
      }}>
        <div className="command-panel" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem', border: '1px solid var(--border-active)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
            <button 
              onClick={() => setIsLogin(true)}
              style={{ 
                flex: 1, 
                backgroundColor: isLogin ? 'rgba(6, 182, 212, 0.1)' : 'transparent',
                borderColor: isLogin ? 'var(--cyan-primary)' : 'var(--border-dim)',
                color: isLogin ? 'white' : 'var(--text-secondary)',
                fontSize: '0.8rem'
              }}
              className="mono"
            >
              SECURE_LOGIN
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              style={{ 
                flex: 1, 
                backgroundColor: !isLogin ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                borderColor: !isLogin ? 'var(--military-green)' : 'var(--border-dim)',
                color: !isLogin ? 'white' : 'var(--text-secondary)',
                fontSize: '0.8rem'
              }}
              className="mono"
            >
              PERSONNEL_ONBOARD
            </button>
          </div>

          <h3 className="mono" style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: isLogin ? 'var(--cyan-primary)' : 'var(--military-green)' }}>
            {isLogin ? 'AUTH_HANDSHAKE' : 'COMMAND_REGISTRATION'}
          </h3>

          {error && (
            <div style={{ 
              padding: '0.75rem', 
              backgroundColor: 'rgba(239, 68, 68, 0.1)', 
              borderLeft: '4px solid #ef4444',
              color: '#fca5a5',
              fontSize: '0.8rem',
              marginBottom: '1.5rem'
            }} className="mono">
              [ERROR] {error}
            </div>
          )}

          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>CODENAME_ID</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  placeholder="Enter codename..."
                  required
                  style={{ paddingLeft: '2.5rem' }}
                />
                <LockClosedIcon style={{ width: '16px', position: 'absolute', left: '0.75rem', top: '0.85rem', color: 'var(--text-secondary)' }} />
              </div>
            </div>

            <div>
              <label className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>SECURE_PASSCODE</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="password" 
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  placeholder="••••••••"
                  required
                  style={{ paddingLeft: '2.5rem' }}
                />
                <ShieldCheckIcon style={{ width: '16px', position: 'absolute', left: '0.75rem', top: '0.85rem', color: 'var(--text-secondary)' }} />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>OPERATIONAL_ROLE</label>
                <select 
                  value={formData.role} 
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                >
                  <option value="SOLDIER">FIELD_OPERATIVE (SOLDIER)</option>
                  <option value="COMMANDER">COMMAND_UNIT (COMMANDER)</option>
                  <option value="ADMIN">SYS_OVERSEER (ADMIN)</option>
                </select>
              </div>
            )}

            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <button 
                type="submit" 
                disabled={isSubmitting} 
                style={{ 
                  width: '100%', 
                  backgroundColor: isLogin ? 'var(--cyan-primary)' : 'var(--military-green)',
                  color: 'black',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                {isSubmitting ? 'PROCESSING...' : (isLogin ? <><ArrowRightOnRectangleIcon style={{ width: '18px' }}/> INITIATE_LOGIN</> : <><UserPlusIcon style={{ width: '18px' }}/> REGISTER_DEVICE</>)}
              </button>

              {isLogin && (
                <button 
                  type="button"
                  hide={!isLogin}
                  onClick={handleBiometricLogin}
                  disabled={isSubmitting}
                  style={{ 
                    width: '100%', 
                    backgroundColor: 'transparent',
                    border: '1px solid var(--military-green)',
                    color: 'var(--military-green)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <FingerPrintIcon style={{ width: '18px' }} />
                  BIOMETRIC_LINK
                </button>
              )}
            </div>
          </form>

          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <p className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
               {isLogin ? "DON'T HAVE CODENAME?" : "ALREADY REGISTERED?"} {' '}
               <span 
                onClick={handleToggle}
                style={{ color: isLogin ? 'var(--military-green)' : 'var(--cyan-primary)', cursor: 'pointer', textDecoration: 'underline' }}
               >
                 {isLogin ? 'INITIATE_ONBOARDING' : 'INITIATE_LOGIN'}
               </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
