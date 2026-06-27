import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { fetchFlags, createFlag, updateFlag, deleteFlag, clearMessages as clearFlagMsgs } from '../store/slices/flagSlice';
import { fetchUsers, createUser, clearMessages as clearUserMsgs } from '../store/slices/userSlice';

/* ── Create Flag Modal ── */
const CreateFlagModal = ({ onClose }) => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.flags);
  const [form, setForm] = useState({ featureKey: '', name: '', description: '', isEnabled: false });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(createFlag(form));
    if (!result.error) onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>➕ New Feature Flag</h3>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Feature Key * <small style={{ color: '#888' }}>(lowercase, underscores)</small></label>
            <input type="text" required placeholder="dark_mode"
              value={form.featureKey}
              onChange={(e) => setForm({ ...form, featureKey: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })} />
          </div>
          <div className="form-group">
            <label>Display Name *</label>
            <input type="text" required placeholder="Dark Mode"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea rows={2} placeholder="What does this flag control?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #ddd', fontSize: '0.9rem' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <input type="checkbox" id="enableNow" checked={form.isEnabled}
              onChange={(e) => setForm({ ...form, isEnabled: e.target.checked })}
              style={{ width: 'auto' }} />
            <label htmlFor="enableNow" style={{ marginBottom: 0, cursor: 'pointer' }}>Enable immediately</label>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-sm" style={{ background: '#eee' }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
              {loading ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ── Create User Modal ── */
const CreateUserModal = ({ onClose }) => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.users);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(createUser(form));
    if (!result.error) onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>👤 Add End User</h3>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name *</label>
            <input type="text" required placeholder="John Doe"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Email *</label>
            <input type="email" required placeholder="john@company.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Password *</label>
            <input type="password" required placeholder="Min 6 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-sm" style={{ background: '#eee' }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
              {loading ? 'Adding...' : 'Add User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ── Flag Card ── */
const FlagCard = ({ flag }) => {
  const dispatch = useDispatch();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleToggle = () => dispatch(updateFlag({ id: flag.id, isEnabled: !flag.isEnabled }));
  const handleDelete = () => {
    if (confirmDelete) {
      dispatch(deleteFlag(flag.id));
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  return (
    <div className="flag-card">
      <div className="flag-card-header">
        <div>
          <div className="flag-name">{flag.name}</div>
          <span className="flag-key">{flag.featureKey}</span>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={flag.isEnabled} onChange={handleToggle} />
          <span className="slider"></span>
        </label>
      </div>
      {flag.description && <div className="flag-desc">{flag.description}</div>}
      <div className="flag-actions">
        <span className={flag.isEnabled ? 'status-enabled' : 'status-disabled'}>
          {flag.isEnabled ? '● Enabled' : '● Disabled'}
        </span>
        <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: '#aaa' }}>
          {new Date(flag.createdAt).toLocaleDateString()}
        </span>
        <button className={`btn btn-sm ${confirmDelete ? 'btn-warning' : 'btn-danger'}`} onClick={handleDelete}>
          {confirmDelete ? 'Confirm?' : 'Delete'}
        </button>
      </div>
    </div>
  );
};

/* ── Main Dashboard ── */
const DashboardPage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { list: flags, loading: flagsLoading, error: flagsError, successMsg: flagsMsg } = useSelector((s) => s.flags);
  const { list: users, successMsg: usersMsg } = useSelector((s) => s.users);
  const [showCreateFlag, setShowCreateFlag] = useState(false);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('flags');

  useEffect(() => { dispatch(fetchFlags()); dispatch(fetchUsers()); }, [dispatch]);

  useEffect(() => {
    if (flagsMsg) { const t = setTimeout(() => dispatch(clearFlagMsgs()), 3000); return () => clearTimeout(t); }
  }, [flagsMsg, dispatch]);
  useEffect(() => {
    if (usersMsg) { const t = setTimeout(() => dispatch(clearUserMsgs()), 3000); return () => clearTimeout(t); }
  }, [usersMsg, dispatch]);

  const filtered = flags.filter((f) =>
    f.featureKey.includes(search.toLowerCase()) || f.name.toLowerCase().includes(search.toLowerCase())
  );
  const enabledCount = flags.filter((f) => f.isEnabled).length;

  return (
    <>
      <nav className="navbar">
        <h2>⚙️ Admin Dashboard</h2>
        <div className="nav-info">
          <span className="role-badge">Org Admin</span>
          <span style={{ fontSize: '0.82rem', opacity: 0.8 }}>{user?.name}</span>
          <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}
            onClick={() => dispatch(logout())}>Logout</button>
        </div>
      </nav>

      <div className="container" style={{ marginTop: 24 }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
          {[
            { label: 'Total Flags', value: flags.length, color: '#0f3460' },
            { label: 'Enabled', value: enabledCount, color: '#27ae60' },
            { label: 'Disabled', value: flags.length - enabledCount, color: '#e74c3c' },
            { label: 'End Users', value: users.length, color: '#8e44ad' },
          ].map((s) => (
            <div key={s.label} className="card" style={{ textAlign: 'center', padding: 14, marginBottom: 0 }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.8rem', color: '#666', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Global alerts */}
        {flagsError && <div className="alert alert-error">{flagsError}</div>}
        {(flagsMsg || usersMsg) && <div className="alert alert-success">{flagsMsg || usersMsg}</div>}

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {['flags', 'users'].map((t) => (
            <button key={t} onClick={() => setActiveTab(t)}
              style={{
                padding: '8px 20px', border: '2px solid', borderRadius: 8, cursor: 'pointer', fontWeight: 600,
                borderColor: activeTab === t ? '#0f3460' : '#ddd',
                background: activeTab === t ? '#0f3460' : '#fff',
                color: activeTab === t ? '#fff' : '#555',
              }}>
              {t === 'flags' ? '🚩 Feature Flags' : '👥 End Users'}
            </button>
          ))}
        </div>

        {/* Flags tab */}
        {activeTab === 'flags' && (
          <div className="card">
            <div className="card-header">
              <h2>🚩 Feature Flags ({flags.length})</h2>
              <button className="btn btn-primary btn-sm" onClick={() => setShowCreateFlag(true)}>+ New Flag</button>
            </div>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <input type="text" placeholder="🔍 Search by key or name..."
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            {flagsLoading && <p style={{ color: '#888', textAlign: 'center' }}>Loading...</p>}
            {!flagsLoading && filtered.length === 0 && (
              <div className="empty-state">
                <div className="icon">🚩</div>
                <p>{search ? 'No flags match.' : 'No flags yet. Create your first one!'}</p>
              </div>
            )}
            <div className="flag-grid">
              {filtered.map((f) => <FlagCard key={f.id} flag={f} />)}
            </div>
          </div>
        )}

        {/* Users tab */}
        {activeTab === 'users' && (
          <div className="card">
            <div className="card-header">
              <h2>👥 End Users ({users.length})</h2>
              <button className="btn btn-primary btn-sm" onClick={() => setShowCreateUser(true)}>+ Add User</button>
            </div>
            {users.length === 0 ? (
              <div className="empty-state">
                <div className="icon">👥</div>
                <p>No end users yet. Add one to get started.</p>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8f9fa' }}>
                    {['Name', 'Email', 'Created'].map((h) => (
                      <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '0.85rem', color: '#555', fontWeight: 600, borderBottom: '1px solid #eee' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '11px 14px', fontWeight: 600 }}>{u.name}</td>
                      <td style={{ padding: '11px 14px', color: '#555', fontSize: '0.9rem' }}>{u.email}</td>
                      <td style={{ padding: '11px 14px', color: '#999', fontSize: '0.85rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {showCreateFlag && <CreateFlagModal onClose={() => { setShowCreateFlag(false); dispatch(clearFlagMsgs()); }} />}
      {showCreateUser && <CreateUserModal onClose={() => { setShowCreateUser(false); dispatch(clearUserMsgs()); }} />}
    </>
  );
};

export default DashboardPage;
