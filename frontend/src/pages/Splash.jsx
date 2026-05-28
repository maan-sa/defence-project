import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Splash = () => {
  const { user } = useAuth();

  return (
    <div className="flex-center" style={{ minHeight: '80vh', flexDirection: 'column' }}>
      <div className="card text-center" style={{ maxWidth: '600px', width: '100%' }}>
        <h1 className="mb-1" style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>Secure Communication Platform</h1>
        <p className="mb-2" style={{ color: '#666', fontSize: '1.1rem' }}>
          End-to-end encrypted messaging for operational security.
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          {!user ? (
            <>
              <Link to="/login">
                <button>Login</button>
              </Link>
              <Link to="/signup">
                <button style={{ backgroundColor: '#f5f5f5', color: '#333', border: '1px solid #ccc' }}>
                  Create Account
                </button>
              </Link>
            </>
          ) : (
            <Link to={`/dashboard/${user.role.toLowerCase()}`}>
              <button>Go to Dashboard</button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
