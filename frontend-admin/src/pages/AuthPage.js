import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginAdmin, signupAdmin, fetchOrganizationsList, clearError } from '../store/slices/authSlice';

const AuthPage = () => {
  const dispatch = useDispatch();
  const { loading, error, organizations } = useSelector((state) => state.auth);
  const [tab, setTab] = useState('login');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '', organizationId: '' });

  useEffect(() => {
    dispatch(fetchOrganizationsList());
  }, [dispatch]);

  const handleTabChange = (t) => {
    setTab(t);
    dispatch(clearError());
  };

  const handleLogin = (e) => {
    e.preventDefault();
    dispatch(loginAdmin(loginForm));
  };

  const handleSignup = (e) => {
    e.preventDefault();
    dispatch(signupAdmin(signupForm));
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>⚙️ Org Admin Portal</h1>
        <p className="subtitle">Feature Flag Management</p>

        <div className="auth-tabs">
          <button className={`tab-btn ${tab === 'login' ? 'active' : ''}`} onClick={() => handleTabChange('login')}>
            Login
          </button>
          <button className={`tab-btn ${tab === 'signup' ? 'active' : ''}`} onClick={() => handleTabChange('signup')}>
            Sign Up
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {tab === 'login' ? (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Email</label>
              <input type="email" required placeholder="admin@company.com"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" required placeholder="••••••••"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} />
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignup}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" required placeholder="Jane Smith"
                value={signupForm.name}
                onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" required placeholder="jane@company.com"
                value={signupForm.email}
                onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" required placeholder="Min 6 characters"
                value={signupForm.password}
                onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Organization</label>
              <select required value={signupForm.organizationId}
                onChange={(e) => setSignupForm({ ...signupForm, organizationId: e.target.value })}>
                <option value="">-- Select your organization --</option>
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>{org.name}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthPage;
