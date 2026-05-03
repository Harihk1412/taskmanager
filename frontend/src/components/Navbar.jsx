import { useNavigate, Link } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav style={{
      background: 'white',
      borderBottom: '1px solid #eee',
      padding: '0 24px',
      height: 58,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <Link to="/" style={{ fontWeight: 700, fontSize: 18, color: '#4f6ef7', textDecoration: 'none' }}>
          ⚡ TaskFlow
        </Link>
        <Link to="/" style={{ fontSize: 14, color: '#555', textDecoration: 'none' }}>Dashboard</Link>
        <Link to="/projects" style={{ fontSize: 14, color: '#555', textDecoration: 'none' }}>Projects</Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 13, color: '#888' }}>
          <span className={`badge badge-${user.role?.toLowerCase()}`}>{user.role}</span>
          {' '}{user.name}
        </span>
        <button onClick={logout} className="btn-secondary" style={{ padding: '6px 14px', fontSize: 13 }}>
          Logout
        </button>
      </div>
    </nav>
  );
}
