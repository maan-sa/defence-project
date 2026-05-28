import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { cryptoUtils } from '../crypto/cryptoUtils';

export const Login = () => {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, loginWithBiometrics } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      const terminalKeys = await cryptoUtils.getOrCreateTerminalKey();
      const deviceName = `${navigator.platform} - ${navigator.userAgent.split(') ')[0].split(' (')[1] || 'Unknown Terminal'}`;
      const data = await login({ 
        ...formData, 
        deviceName,
        devicePublicKey: terminalKeys.publicKey
      });
      navigate(`/dashboard/${data.role.toLowerCase()}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBiometricLogin = async () => {
    if (!formData.username) {
        setError('Please enter your username first to use biometric login.');
        return;
    }
    setError('');
    setIsSubmitting(true);
    try {
        const data = await loginWithBiometrics(formData.username);
        navigate(`/dashboard/${data.role.toLowerCase()}`);
    } catch (err) {
        setError(err.response?.data?.message || err.message || 'Biometric authentication failed.');
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-center" style={{ minHeight: '80vh' }}>
      <div className="card" style={{ maxWidth: '400px', width: '100%' }}>
        <h2 className="text-center mb-2">Login</h2>
        
        {error && <div style={{ color: 'var(--error-color)', marginBottom: '1rem', padding: '0.5rem', backgroundColor: '#ffebee', borderRadius: '4px' }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-1">
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Username</label>
            <input 
              type="text" 
              required
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
            />
          </div>
          
          <div className="mb-2">
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Password</label>
            <input 
              type="password" 
              required
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>
          
          <button type="submit" disabled={isSubmitting} style={{ width: '100%', marginBottom: '1rem' }}>
            {isSubmitting ? 'Authenticating...' : 'Login'}
          </button>

          <button 
            type="button" 
            onClick={handleBiometricLogin} 
            disabled={isSubmitting} 
            style={{ 
              width: '100%', 
              backgroundColor: '#28a745', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              padding: '0.75rem', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
          >
            <span>Fingerprint / FaceID Login</span>
          </button>
        </form>
      </div>
    </div>
  );
};
