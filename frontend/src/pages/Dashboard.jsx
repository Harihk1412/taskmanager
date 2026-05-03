import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';

const StatCard = ({ label, value, color, icon }) => (
  <div className="card" style={{ borderTop: `4px solid ${color}`, textAlign: 'center' }}>
    <div style={{ fontSize: 28, marginBottom: 4 }}>{icon}</div>
    <div style={{ fontSize: 32, fontWeight: 700, color }}>{value}</div>
    <div style={{ fontSize: 13, color: '#888', marginTop: 4 }}>{label}</div>
  </div>
);

const statusBadge = (status) => {
  const map = {
    TODO: 'badge-todo',
    IN_PROGRESS: 'badge-inprogress',
    DONE: 'badge-done',
    OVERDUE: 'badge-overdue'
  };
  return <span className={`badge ${map[status] || 'badge-todo'}`}>{status?.replace('_', ' ')}</span>;
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard')
      .then(r => setStats(r.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <h1 style={{ fontSize: 26, marginBottom: 24 }}>Dashboard</h1>

        {loading ? (
          <p style={{ color: '#888' }}>Loading...</p>
        ) : stats ? (
          <>
            {/* Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16, marginBottom: 32 }}>
              <StatCard label="Projects" value={stats.projects} color="#4f6ef7" icon="📁" />
              <StatCard label="Total Tasks" value={stats.total} color="#6b7280" icon="📋" />
              <StatCard label="In Progress" value={stats.inProgress} color="#f59e0b" icon="🔄" />
              <StatCard label="Completed" value={stats.done} color="#10b981" icon="✅" />
              <StatCard label="Overdue" value={stats.overdue} color="#ef4444" icon="⚠️" />
            </div>

            {/* My Tasks */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontSize: 17 }}>My Tasks</h2>
                <button className="btn-primary" style={{ fontSize: 13, padding: '6px 14px' }}
                  onClick={() => navigate('/projects')}>
                  View Projects →
                </button>
              </div>

              {stats.myTasks?.length === 0 ? (
                <p style={{ color: '#aaa', fontSize: 14 }}>No tasks assigned to you yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {stats.myTasks.map(task => (
                    <div key={task.id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 14px',
                      border: '1px solid #f0f0f0',
                      borderRadius: 8,
                      cursor: 'pointer',
                      transition: 'background 0.15s'
                    }}
                    onClick={() => navigate(`/projects/${task.project?.id}`)}
                    onMouseEnter={e => e.currentTarget.style.background = '#f9f9f9'}
                    onMouseLeave={e => e.currentTarget.style.background = 'white'}
                    >
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 14 }}>{task.title}</div>
                        <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>
                          📁 {task.project?.name}
                          {task.dueDate && ` · Due ${new Date(task.dueDate).toLocaleDateString()}`}
                        </div>
                      </div>
                      {statusBadge(task.status)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
