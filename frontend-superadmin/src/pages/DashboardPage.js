import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { fetchOrganizations, createOrganization, clearMessages } from '../store/slices/orgSlice';

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { list, loading, error, successMsg } = useSelector((state) => state.organizations);
  const [form, setForm] = useState({ name: '', description: '' });

  useEffect(() => {
    dispatch(fetchOrganizations());
  }, [dispatch]);

  useEffect(() => {
    if (successMsg) {
      setForm({ name: '', description: '' });
      const t = setTimeout(() => dispatch(clearMessages()), 3000);
      return () => clearTimeout(t);
    }
  }, [successMsg, dispatch]);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    dispatch(createOrganization(form));
  };

  return (
    <>
      <nav className="navbar">
        <h2>🏢 Super Admin Dashboard</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="role-badge">Super Admin</span>
          <button className="btn btn-secondary btn-sm" onClick={() => dispatch(logout())}>Logout</button>
        </div>
      </nav>

      <div className="container" style={{ marginTop: 24 }}>
        <div className="grid-2">
          {/* Create Org Form */}
          <div className="card">
            <h2>➕ Create Organization</h2>
            {error && <div className="alert alert-error">{error}</div>}
            {successMsg && <div className="alert alert-success">{successMsg}</div>}
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Organization Name *</label>
                <input
                  type="text" required placeholder="Acme Corp"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows={3} placeholder="Optional description..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #ddd', fontSize: '0.95rem' }}
                />
              </div>
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Organization'}
              </button>
            </form>
          </div>

          {/* Stats */}
          <div className="card">
            <h2>📊 Overview</h2>
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: '3rem', fontWeight: 700, color: '#6c63ff' }}>{list.length}</div>
              <div style={{ color: '#666', marginTop: 8 }}>Total Organizations</div>
            </div>
            <div style={{ fontSize: '0.85rem', color: '#888', marginTop: 12 }}>
              <strong>Logged in as:</strong> {user?.email}
            </div>
          </div>
        </div>

        {/* Organizations Table */}
        <div className="card">
          <h2>🏢 Organizations ({list.length})</h2>
          {loading && <p style={{ color: '#888' }}>Loading...</p>}
          {list.length === 0 && !loading && (
            <p style={{ color: '#888', textAlign: 'center', padding: '20px 0' }}>
              No organizations yet. Create one above.
            </p>
          )}
          {list.length > 0 && (
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Slug</th>
                  <th>Description</th>
                  <th>Admins</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {list.map((org) => (
                  <tr key={org.id}>
                    <td><strong>{org.name}</strong></td>
                    <td><code style={{ background: '#f0f0f0', padding: '2px 6px', borderRadius: 4 }}>{org.slug}</code></td>
                    <td>{org.description || '—'}</td>
                    <td>{org.users?.filter(u => u.role === 'org_admin').length || 0}</td>
                    <td>
                      <span className={`badge ${org.isActive ? 'badge-active' : 'badge-inactive'}`}>
                        {org.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{new Date(org.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
};

export default DashboardPage;
