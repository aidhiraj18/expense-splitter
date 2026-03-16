import React, { useState } from 'react';

interface LoginScreenProps {
  onLogin: (role: 'admin' | 'contributor') => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const adminPass = import.meta.env.VITE_ADMIN_PASSCODE;
    const contributorPass = import.meta.env.VITE_CONTRIBUTOR_PASSCODE;

    if (passcode === adminPass) {
      onLogin('admin');
    } else if (passcode === contributorPass) {
      onLogin('contributor');
    } else {
      setError('Invalid passcode. Please try again.');
    }
  };

  return (
    <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="glass-panel fade-in text-center" style={{ maxWidth: '400px', width: '90%', padding: '3rem 2rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔐</div>
        <h1 className="text-2xl gradient-text mb-2">Welcome Back</h1>
        <p className="text-muted mb-6">Enter your shared passcode to access the expense sheets.</p>

        <form onSubmit={handleSubmit}>
          <div className="input-group" style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
            <label>Passcode</label>
            <input
              type="password"
              className="form-input"
              value={passcode}
              onChange={e => setPasscode(e.target.value)}
              placeholder="Enter passcode..."
              autoFocus
              required
            />
          </div>
          
          {error && <p style={{ color: 'var(--accent-rose)', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'left' }}>{error}</p>}
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Unlock App
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginScreen;
