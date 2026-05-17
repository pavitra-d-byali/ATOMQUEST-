import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store/useStore';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import GoalSetting from './pages/GoalSetting';
import ManagerReview from './pages/ManagerReview';
import CheckIn from './pages/CheckIn';
import AdminPanel from './pages/AdminPanel';

function App() {
  const { currentUser } = useStore();

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: 'var(--bg-primary)' }}>
        <div className="glass-panel" style={{ width: '400px', textAlign: 'center' }}>
          <h2 className="mb-4">AtomQuest Portal</h2>
          <p className="mb-6">Please log in to continue</p>
          <div className="flex-col gap-4">
            <LoginButton role="Admin" id="admin1" label="Log in as Admin" />
            <LoginButton role="Manager" id="mgr1" label="Log in as Manager" />
            <LoginButton role="Employee" id="emp1" label="Log in as Employee" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="goals" element={<GoalSetting />} />
          <Route path="review" element={currentUser.role === 'Manager' ? <ManagerReview /> : <Navigate to="/" />} />
          <Route path="check-in" element={<CheckIn />} />
          <Route path="admin" element={currentUser.role === 'Admin' ? <AdminPanel /> : <Navigate to="/" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

const LoginButton = ({ role, id, label }: { role: string, id: string, label: string }) => {
  const login = useStore(s => s.login);
  return (
    <button 
      className={`btn w-full mb-4 ${role === 'Admin' ? 'btn-danger' : role === 'Manager' ? 'btn-success' : 'btn-primary'}`}
      onClick={() => login(id)}
    >
      {label}
    </button>
  );
};

export default App;
