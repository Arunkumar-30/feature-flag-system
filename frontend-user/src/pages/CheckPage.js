import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { checkFeatureFlag, clearResult } from '../store/slices/featureSlice';

const ResultCard = ({ result }) => {
  if (!result) return null;

  if (!result.found) {
    return (
      <div className="result-card result-notfound">
        <div className="result-icon">🔍</div>
        <div className="result-key">{result.featureKey}</div>
        <div className="result-title" style={{ color: '#856404' }}>Not Found</div>
        <div className="result-subtitle">This feature flag does not exist in your organization.</div>
      </div>
    );
  }

  return (
    <div className={`result-card ${result.isEnabled ? 'result-enabled' : 'result-disabled'}`}>
      <div className="result-icon">{result.isEnabled ? '✅' : '🚫'}</div>
      <div className="result-key">{result.featureKey}</div>
      <div className="result-title" style={{ color: result.isEnabled ? '#1b4332' : '#c0392b' }}>
        {result.isEnabled ? 'Feature Enabled' : 'Feature Disabled'}
      </div>
      {result.name && (
        <div className="result-subtitle" style={{ marginTop: 4 }}>{result.name}</div>
      )}
    </div>
  );
};

const CheckPage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { result, history, loading, error } = useSelector((s) => s.feature);
  const [featureKey, setFeatureKey] = useState('');
  const [useCheckbox, setUseCheckbox] = useState(false);

  const handleCheck = (e) => {
    e.preventDefault();
    if (!featureKey.trim()) return;
    dispatch(checkFeatureFlag(featureKey.trim()));
  };

  const handleQuickCheck = (key) => {
    setFeatureKey(key);
    dispatch(checkFeatureFlag(key));
  };

  const formatTime = (iso) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      <nav className="navbar">
        <h2>👤 User Portal</h2>
        <div className="nav-right">
          <span className="role-badge">End User</span>
          <span style={{ fontSize: '0.82rem', opacity: 0.8 }}>{user?.name || user?.email}</span>
          <button className="btn btn-sm"
            style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}
            onClick={() => dispatch(logout())}>
            Logout
          </button>
        </div>
      </nav>

      <div className="container" style={{ marginTop: 28 }}>
        <div className="card">
          <h2>🚩 Check Feature Flag</h2>

          {/* Input mode toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <span style={{ fontSize: '0.85rem', color: '#666' }}>Input mode:</span>
            <button
              className="btn btn-sm"
              style={{ background: !useCheckbox ? '#2d6a4f' : '#eee', color: !useCheckbox ? '#fff' : '#333' }}
              onClick={() => setUseCheckbox(false)}>
              Text Input
            </button>
            <button
              className="btn btn-sm"
              style={{ background: useCheckbox ? '#2d6a4f' : '#eee', color: useCheckbox ? '#fff' : '#333' }}
              onClick={() => setUseCheckbox(true)}>
              Checkbox
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {!useCheckbox ? (
            /* Text input mode */
            <form onSubmit={handleCheck}>
              <div className="feature-check-area">
                <div className="form-group">
                  <label>Feature Key</label>
                  <input
                    type="text"
                    placeholder="e.g. dark_mode, beta_checkout"
                    value={featureKey}
                    onChange={(e) => {
                      setFeatureKey(e.target.value);
                      dispatch(clearResult());
                    }}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-sm"
                  style={{ background: '#2d6a4f', color: '#fff', marginBottom: 0, whiteSpace: 'nowrap' }}
                  disabled={loading || !featureKey.trim()}>
                  {loading ? 'Checking...' : 'Check →'}
                </button>
              </div>
            </form>
          ) : (
            /* Checkbox mode - shows history items as checkable list */
            <div>
              <p style={{ fontSize: '0.88rem', color: '#666', marginBottom: 14 }}>
                Enter a key below, then use the checkbox to check it:
              </p>
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <input
                  type="text"
                  placeholder="Feature key..."
                  value={featureKey}
                  style={{ flex: 1, padding: '10px 14px', border: '1.5px solid #ddd', borderRadius: 8, fontSize: '0.95rem' }}
                  onChange={(e) => setFeatureKey(e.target.value)}
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', padding: '12px 16px', background: '#f0f4f8', borderRadius: 8 }}>
                <input
                  type="checkbox"
                  style={{ width: 20, height: 20, cursor: 'pointer' }}
                  disabled={!featureKey.trim() || loading}
                  onChange={(e) => {
                    if (e.target.checked && featureKey.trim()) {
                      dispatch(checkFeatureFlag(featureKey.trim()));
                      // Uncheck after small delay for UX
                      setTimeout(() => { e.target.checked = false; }, 400);
                    }
                  }}
                />
                <span style={{ fontWeight: 600 }}>
                  {featureKey ? `Check "${featureKey}"` : 'Enter a feature key first'}
                </span>
                {loading && <span style={{ color: '#888', fontSize: '0.85rem' }}>Checking...</span>}
              </label>
            </div>
          )}

          <ResultCard result={result} />
        </div>

        {/* Quick re-check from history */}
        {history.length > 0 && (
          <div className="card">
            <h2>🕘 Recent Checks</h2>
            {history.map((item, i) => (
              <div key={i} className="history-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className={!item.found ? 'dot-notfound' : item.isEnabled ? 'dot-enabled' : 'dot-disabled'}>
                    {!item.found ? '?' : item.isEnabled ? '●' : '●'}
                  </span>
                  <span className="key">{item.featureKey}</span>
                  {item.found && (
                    <span style={{ fontSize: '0.78rem', color: item.isEnabled ? '#2d6a4f' : '#e74c3c' }}>
                      {item.isEnabled ? 'enabled' : 'disabled'}
                    </span>
                  )}
                  {!item.found && <span style={{ fontSize: '0.78rem', color: '#856404' }}>not found</span>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="time">{formatTime(item.checkedAt)}</span>
                  <button
                    className="btn btn-sm"
                    style={{ background: '#eee', color: '#333' }}
                    onClick={() => handleQuickCheck(item.featureKey)}>
                    Re-check
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default CheckPage;
