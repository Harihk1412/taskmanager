import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchProjects = () => {
    api.get('/projects')
      .then(r => setProjects(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProjects(); }, []);

  const createProject = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/projects', form);
      setShowModal(false);
      setForm({ name: '', description: '' });
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create project');
    }
  };

  const deleteProject = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Delete this project and all its tasks?')) return;
    await api.delete(`/projects/${id}`);
    fetchProjects();
  };

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h1 style={{ fontSize: 26 }}>Projects</h1>
          {user.role === 'ADMIN' && (
            <button className="btn-primary" onClick={() => setShowModal(true)}>
              + New Project
            </button>
          )}
        </div>

        {loading ? (
          <p style={{ color: '#888' }}>Loading projects...</p>
        ) : projects.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📁</div>
            <p style={{ color: '#888' }}>No projects yet.{user.role === 'ADMIN' ? ' Create one to get started!' : ' Ask an admin to create a project.'}</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {projects.map(project => (
              <div
                key={project.id}
                className="card"
                style={{ cursor: 'pointer', transition: 'box-shadow 0.2s', borderLeft: '4px solid #4f6ef7' }}
                onClick={() => navigate(`/projects/${project.id}`)}
                onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(79,110,247,0.15)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3 style={{ fontSize: 16, marginBottom: 6 }}>{project.name}</h3>
                  {user.role === 'ADMIN' && (
                    <button
                      className="btn-danger"
                      style={{ padding: '4px 10px', fontSize: 12 }}
                      onClick={(e) => deleteProject(project.id, e)}
                    >
                      Delete
                    </button>
                  )}
                </div>

                {project.description && (
                  <p style={{ fontSize: 13, color: '#666', marginBottom: 12 }}>{project.description}</p>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#888', marginTop: 12 }}>
                  <span>👥 {project.members?.length || 0} members</span>
                  <span>📋 {project._count?.tasks || 0} tasks</span>
                  <span>👤 {project.owner?.name}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>New Project</h3>
            <form onSubmit={createProject}>
              <div className="form-group">
                <label>Project Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Website Redesign"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows={3}
                  placeholder="What is this project about?"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  style={{ width: '100%', resize: 'vertical' }}
                />
              </div>
              {error && <p className="error-msg">{error}</p>}
              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Create Project</button>
                <button type="button" className="btn-secondary" style={{ flex: 1 }}
                  onClick={() => { setShowModal(false); setError(''); }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
