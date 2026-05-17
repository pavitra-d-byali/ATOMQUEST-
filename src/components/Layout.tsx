import { Outlet, NavLink } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { LayoutDashboard, Target, CheckSquare, Users, LogOut, Settings } from 'lucide-react';

const Layout = () => {
  const { currentUser, logout, currentQuarter } = useStore();

  if (!currentUser) return null;

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="mb-8 flex items-center gap-3">
          <div className="avatar" style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>AQ</div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 0 }}>AtomQuest</h2>
        </div>

        <nav className="flex-col" style={{ flex: 1 }}>
          <NavLink to="/" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`} end>
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>
          
          {(currentUser.role === 'Employee' || currentUser.role === 'Manager') && (
            <>
              <NavLink to="/goals" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
                <Target size={20} />
                Goal Setting
              </NavLink>
              <NavLink to="/check-in" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
                <CheckSquare size={20} />
                Quarterly Check-in
              </NavLink>
            </>
          )}

          {currentUser.role === 'Manager' && (
            <NavLink to="/review" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
              <Users size={20} />
              Team Review
            </NavLink>
          )}

          {currentUser.role === 'Admin' && (
            <NavLink to="/admin" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
              <Settings size={20} />
              Admin Panel
            </NavLink>
          )}
        </nav>

        <div className="mt-auto pt-6 border-t" style={{ borderColor: 'var(--border-color)' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="avatar">{currentUser.name.charAt(0)}</div>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>{currentUser.name}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{currentUser.role}</div>
            </div>
          </div>
          <button onClick={logout} className="nav-item w-full" style={{ background: 'transparent', border: 'none', cursor: 'pointer', justifyContent: 'flex-start' }}>
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar animate-fade-in">
          <div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Welcome back, {currentUser.name.split(' ')[0]}</h1>
            <p style={{ margin: 0, fontSize: '0.875rem' }}>Here's what's happening in your portal.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="badge badge-primary">
              Cycle: {currentQuarter === 'Setting' ? 'Goal Setting' : `${currentQuarter} Check-in`}
            </div>
          </div>
        </header>

        <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
