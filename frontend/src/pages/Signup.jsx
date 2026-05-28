import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { cryptoUtils } from '../crypto/cryptoUtils';

export const Signup = () => {
  const [formData, setFormData] = useState({ username: '', password: '', role: 'SOLDIER' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      // Hardware Identification (Stable Terminal Signature)
      const terminalKeys = await cryptoUtils.getOrCreateTerminalKey();
      const deviceName = `${navigator.platform} - ${navigator.userAgent.split(') ')[0].split(' (')[1] || 'Unknown Terminal'}`;
      
      const data = await register({ 
        ...formData, 
        deviceName,
        devicePublicKey: terminalKeys.publicKey
      });
      navigate(`/dashboard/${data.role.toLowerCase()}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-center" style={{ minHeight: '80vh' }}>
      <div className="card" style={{ maxWidth: '400px', width: '100%' }}>
        <h2 className="text-center mb-2">Create Account</h2>
        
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
          
          <div className="mb-1">
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Password</label>
            <input 
              type="password" 
              required
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>

          <div className="mb-2">
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Role</label>
            <select 
              value={formData.role} 
              onChange={(e) => setFormData({...formData, role: e.target.value})}
            >
              <option value="SOLDIER">Soldier</option>
              <option value="COMMANDER">Commander</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          
          <button type="submit" disabled={isSubmitting} style={{ width: '100%' }}>
            {isSubmitting ? 'Registering...' : 'Sign Up'}
          </button>
          
          <p className="text-center" style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666' }}>
            Keys will be auto-generated securely upon registration.
          </p>
        </form>
      </div>
    </div>
  );
};
