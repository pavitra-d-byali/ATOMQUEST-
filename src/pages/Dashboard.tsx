import { useStore } from '../store/useStore';
import { Target, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { calculateProgress } from '../store/types';

const Dashboard = () => {
  const { currentUser, goals, currentQuarter } = useStore();

  const myGoals = goals.filter(g => g.ownerId === currentUser?.id);
  const totalGoals = myGoals.length;
  const approvedGoals = myGoals.filter(g => g.status === 'Approved').length;
  const pendingGoals = myGoals.filter(g => g.status === 'Pending_Approval').length;

  let averageProgress = 0;
  if (myGoals.length > 0 && currentQuarter !== 'Setting') {
    let totalScore = 0;
    let totalWeight = 0;
    
    myGoals.forEach(g => {
      if (g.status === 'Approved') {
        const lastCheckIn = g.checkIns.find(c => c.quarter === currentQuarter);
        const ach = lastCheckIn?.achievement || 0;
        const score = calculateProgress(g, ach);
        totalScore += score * (g.weightage / 100);
        totalWeight += g.weightage;
      }
    });
    
    if (totalWeight > 0) {
      averageProgress = (totalScore / totalWeight) * 100;
    }
  }

  return (
    <div>
      <div className="stat-grid">
        <div className="glass-panel stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="stat-title">Total Goals</h3>
            <div className="p-2 rounded-full" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent-primary)' }}>
              <Target size={20} />
            </div>
          </div>
          <div className="stat-value">{totalGoals}</div>
          <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
            Max allowed: 8
          </p>
        </div>

        <div className="glass-panel stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="stat-title">Approved</h3>
            <div className="p-2 rounded-full" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
              <CheckCircle size={20} />
            </div>
          </div>
          <div className="stat-value">{approvedGoals}</div>
          <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
            Locked goals
          </p>
        </div>

        <div className="glass-panel stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="stat-title">Pending Review</h3>
            <div className="p-2 rounded-full" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
              <Clock size={20} />
            </div>
          </div>
          <div className="stat-value">{pendingGoals}</div>
          <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
            Awaiting manager
          </p>
        </div>

        <div className="glass-panel stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="stat-title">{currentQuarter} Progress</h3>
            <div className="p-2 rounded-full" style={{ background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-secondary)' }}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <div className="stat-value">{averageProgress.toFixed(0)}%</div>
          <div className="progress-container mt-4">
            <div className="progress-bar" style={{ width: `${averageProgress}%` }}></div>
          </div>
        </div>
      </div>

      <div className="glass-panel">
        <h3 className="mb-4">Recent Goals</h3>
        {myGoals.length === 0 ? (
          <div className="text-center py-8">
            <Target size={48} color="var(--text-muted)" className="mx-auto mb-4" />
            <p>You haven't set any goals yet.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Thrust Area</th>
                  <th>Weightage</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {myGoals.map(goal => (
                  <tr key={goal.id}>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{goal.title}</td>
                    <td>{goal.thrustArea}</td>
                    <td>{goal.weightage}%</td>
                    <td>
                      <span className={`badge ${
                        goal.status === 'Approved' ? 'badge-success' :
                        goal.status === 'Pending_Approval' ? 'badge-warning' :
                        goal.status === 'Returned' ? 'badge-danger' : 'badge-neutral'
                      }`}>
                        {goal.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
