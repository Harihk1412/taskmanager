import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';

const statusOptions = ['TODO', 'IN_PROGRESS', 'DONE', 'OVERDUE'];
const statusColors = {
  TODO: '#6b7280',
  IN_PROGRESS: '#f59e0b',
  DONE: '#10b981',
  OVERDUE: '#ef4444'
};
const badgeClass = {
  TODO: 'badge-todo',
  IN_PROGRESS: 'badge-inprogress',
  DONE: 'badge-done',
  OVERDUE: 'badge-overdue'
};

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [project, setProject] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  // Modals
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const [taskForm, setTaskForm] = useState({ title: '', description: '', assigneeId: '', dueDate: '', status: 'TODO' });
  const [memberForm, setMemberForm] = useState({ userId: '', role: 'MEMBER' });
  const [error, setError] = useState('');

  const fetchProject = () => {
    return api.get(`/projects/${id}`).then(r => setProject(r.data));
  };

  useEffect(() => {
    Promise.all([
      fetchProject(),
      api.get('/users').then(r => setAllUsers(r.data))
    ]).finally(() => setLoading(false));
  }, [id]);

  const openCreateTask = () => {
    setEditTask(null);
    setTaskForm({ title: '', description: '', assigneeId: '', dueDate: '', status: 'TODO' });
    setError('');
    setShowTaskModal(true);
  };

  const openEditTask = (task) => {
    setEditTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      assigneeId: task.assigneeId || '',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      status: task.status
    });
    setError('');
    setShowTaskModal(true);
  };

  const submitTask = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...taskForm,
        projectId: id,
        assigneeId: taskForm.assigneeId || null,
        dueDate: taskForm.dueDate || null
      };
      if (editTask) {
        await api.put(`/tasks/${editTask.id}`, payload);
      } else {
        await api.post('/tasks', payload);
      }
      setShowTaskModal(false);
      fetchProject();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save task');
    }
  };

  const deleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    await api.delete(`/tasks/${taskId}`);
    fetchProject();
  };

  const updateStatus = async (taskId, status) => {
    await api.patch(`/tasks/${taskId}/status`, { status });
    fetchProject();
  };

  const addMember = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/projects/${id}/members`, memberForm);
      setShowMemberModal(false);
      setMemberForm({ userId: '', role: 'MEMBER' });
      fetchProject();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add member');
    }
  };

  const removeMember = async (userId) => {
    if (!confirm('Remove this member?')) return;
    await api.delete(`/projects/${id}/members/${userId}`);
    fetchProject();
  };

  const filteredTasks = project?.tasks?.filter(t =>
    filter === 'ALL' || t.status === filter
  ) || [];

  if (loading) return <div><Navbar /><div className="page-container"><p>Loading...</p></div></div>;
  if (!project) return <div><Navbar /><div className="page-container"><p>Project not found</p></div></div>;

  const isAdmin = user.role === 'ADMIN';

  return (
    <div>
      <Navbar />
      <div className="page-container">
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <button onClick={() => navigate('/projects')}
            style={{ background: 'none', border: 'none', color: '#4f6ef7', padding: 0, marginBottom: 10, fontSize: 14, cursor: 'pointer' }}>
            ← Back to Projects
          </button>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 style={{ fontSize: 26 }}>{project.name}</h1>
              {project.description && <p style={{ color: '#666', marginTop: 4 }}>{project.description}</p>}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {isAdmin && (
                <button className="btn-secondary" style={{ fontSize: 13 }}
                  onClick={() => { setError(''); setShowMemberModal(true); }}>
                  + Add Member
                </button>
              )}
              <button className="btn-primary" style={{ fontSize: 13 }} onClick={openCreateTask}>
                + New Task
              </button>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24 }}>
          {/* Tasks Section */}
          <div>
            {/* Filter */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              {['ALL', ...statusOptions].map(s => (
                <button key={s}
                  onClick={() => setFilter(s)}
                  style={{
                    padding: '5px 14px',
                    fontSize: 13,
                    borderRadius: 20,
                    border: '1px solid',
                    borderColor: filter === s ? '#4f6ef7' : '#ddd',
                    background: filter === s ? '#4f6ef7' : 'white',
                    color: filter === s ? 'white' : '#555',
                    cursor: 'pointer'
                  }}
                >
                  {s.replace('_', ' ')}
                </button>
              ))}
            </div>

            {filteredTasks.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 40 }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>📋</div>
                <p style={{ color: '#aaa' }}>No tasks found. Create one!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredTasks.map(task => (
                  <div key={task.id} className="card" style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                          <span style={{ fontWeight: 600, fontSize: 15 }}>{task.title}</span>
                          <span className={`badge ${badgeClass[task.status]}`}>
                            {task.status.replace('_', ' ')}
                          </span>
                        </div>
                        {task.description && (
                          <p style={{ fontSize: 13, color: '#666', marginBottom: 6 }}>{task.description}</p>
                        )}
                        <div style={{ fontSize: 12, color: '#999', display: 'flex', gap: 12 }}>
                          {task.assignee && <span>👤 {task.assignee.name}</span>}
                          {task.dueDate && (
                            <span style={{ color: new Date(task.dueDate) < new Date() && task.status !== 'DONE' ? '#ef4444' : '#999' }}>
                              📅 {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 6, marginLeft: 12 }}>
                        <select
                          value={task.status}
                          onChange={e => updateStatus(task.id, e.target.value)}
                          style={{ fontSize: 12, padding: '4px 8px',
                            borderColor: statusColors[task.status], color: statusColors[task.status] }}
                        >
                          {statusOptions.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                        </select>
                        <button onClick={() => openEditTask(task)}
                          style={{ background: '#f1f5ff', color: '#4f6ef7', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer' }}>
                          Edit
                        </button>
                        {isAdmin && (
                          <button onClick={() => deleteTask(task.id)}
                            style={{ background: '#fff1f1', color: '#ef4444', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer' }}>
                            Del
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Members Sidebar */}
          <div>
            <div className="card">
              <h3 style={{ fontSize: 15, marginBottom: 14 }}>👥 Team Members</h3>

              {/* Owner */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{project.owner?.name}</div>
                  <div style={{ fontSize: 12, color: '#888' }}>{project.owner?.email}</div>
                </div>
                <span className="badge badge-admin">Owner</span>
              </div>

              {project.members?.map(m => (
                <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{m.user?.name}</div>
                    <div style={{ fontSize: 12, color: '#888' }}>{m.user?.email}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className={`badge badge-${m.role?.toLowerCase()}`}>{m.role}</span>
                    {isAdmin && (
                      <button onClick={() => removeMember(m.userId)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>
                        ×
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {project.members?.length === 0 && (
                <p style={{ fontSize: 13, color: '#bbb', marginTop: 8 }}>No members added yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{editTask ? 'Edit Task' : 'New Task'}</h3>
            <form onSubmit={submitTask}>
              <div className="form-group">
                <label>Title *</label>
                <input type="text" placeholder="Task title"
                  value={taskForm.title}
                  onChange={e => setTaskForm({ ...taskForm, title: e.target.value })}
                  required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows={2} placeholder="Optional description"
                  value={taskForm.description}
                  onChange={e => setTaskForm({ ...taskForm, description: e.target.value })}
                  style={{ width: '100%', resize: 'vertical' }} />
              </div>
              <div className="form-group">
                <label>Assign To</label>
                <select value={taskForm.assigneeId}
                  onChange={e => setTaskForm({ ...taskForm, assigneeId: e.target.value })}>
                  <option value="">Unassigned</option>
                  {allUsers.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Due Date</label>
                  <input type="date" value={taskForm.dueDate}
                    onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={taskForm.status}
                    onChange={e => setTaskForm({ ...taskForm, status: e.target.value })}>
                    {statusOptions.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </div>
              </div>
              {error && <p className="error-msg">{error}</p>}
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  {editTask ? 'Update Task' : 'Create Task'}
                </button>
                <button type="button" className="btn-secondary" style={{ flex: 1 }}
                  onClick={() => { setShowTaskModal(false); setError(''); }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showMemberModal && (
        <div className="modal-overlay" onClick={() => setShowMemberModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Add Team Member</h3>
            <form onSubmit={addMember}>
              <div className="form-group">
                <label>Select User *</label>
                <select value={memberForm.userId}
                  onChange={e => setMemberForm({ ...memberForm, userId: e.target.value })}
                  required>
                  <option value="">-- Select a user --</option>
                  {allUsers.filter(u => u.id !== project.ownerId &&
                    !project.members?.some(m => m.userId === u.id))
                    .map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                    ))}
                </select>
              </div>
              <div className="form-group">
                <label>Role</label>
                <select value={memberForm.role}
                  onChange={e => setMemberForm({ ...memberForm, role: e.target.value })}>
                  <option value="MEMBER">Member</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              {error && <p className="error-msg">{error}</p>}
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Add Member</button>
                <button type="button" className="btn-secondary" style={{ flex: 1 }}
                  onClick={() => { setShowMemberModal(false); setError(''); }}>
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
