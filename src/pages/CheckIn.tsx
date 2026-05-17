import { useState } from 'react';
import { useStore } from '../store/useStore';
import { calculateProgress } from '../store/types';
import { MessageSquare, Save } from 'lucide-react';

const CheckIn = () => {
  const { currentUser, users, goals, currentQuarter, addCheckIn, addManagerComment } = useStore();
  const [activeTab, setActiveTab] = useState<'Mine' | 'Team'>('Mine');
  const [selectedMember, setSelectedMember] = useState<string | null>(null);

  // Forms states
  const [achievements, setAchievements] = useState<Record<string, string>>({});
  const [employeeComments, setEmployeeComments] = useState<Record<string, string>>({});
  const [statuses, setStatuses] = useState<Record<string, any>>({});
  const [managerComments, setManagerComments] = useState<Record<string, string>>({});

  const myTeam = users.filter(u => u.managerId === currentUser?.id);
  const isManager = currentUser?.role === 'Manager';

  const handleSaveEmployeeCheckIn = (goalId: string) => {
    addCheckIn(goalId, {
      quarter: currentQuarter as 'Q1' | 'Q2' | 'Q3' | 'Q4',
      achievement: achievements[goalId] || '',
      employeeComment: employeeComments[goalId] || '',
      status: statuses[goalId] || 'On Track',
      updatedAt: new Date().toISOString()
    });
    alert('Check-in saved successfully');
  };

  const handleSaveManagerComment = (goalId: string) => {
    addManagerComment(goalId, currentQuarter as 'Q1' | 'Q2' | 'Q3' | 'Q4', managerComments[goalId] || '');
    alert('Manager feedback saved');
  };

  if (currentQuarter === 'Setting') {
    return (
      <div className="glass-panel text-center py-8">
        <h2>Check-in Window Closed</h2>
        <p>The current cycle is Goal Setting. Quarterly check-ins will open in July.</p>
      </div>
    );
  }

  const renderEmployeeView = () => {
    const myGoals = goals.filter(g => g.ownerId === currentUser?.id && g.status === 'Approved');
    
    if (myGoals.length === 0) return <p>No approved goals found for check-in.</p>;

    return (
      <div className="flex-col gap-6">
        {myGoals.map(goal => {
          const currentCheckIn = goal.checkIns.find(c => c.quarter === currentQuarter);
          const ach = achievements[goal.id] !== undefined ? achievements[goal.id] : (currentCheckIn?.achievement || '');
          const score = calculateProgress(goal, ach);

          return (
            <div key={goal.id} className="glass-panel">
              <div className="flex justify-between mb-4">
                <h3 style={{ margin: 0 }}>{goal.title}</h3>
                <span className="badge badge-primary">{goal.uom.replace('_', ' ')} • Target: {goal.target}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-6" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                <div className="flex-col gap-4">
                  <div className="form-group">
                    <label className="form-label">Actual Achievement</label>
                    <input 
                      type={goal.uom === 'Timeline' ? 'date' : 'number'}
                      className="form-control"
                      value={achievements[goal.id] !== undefined ? achievements[goal.id] : (currentCheckIn?.achievement || '')}
                      onChange={e => setAchievements({...achievements, [goal.id]: e.target.value})}
                      placeholder="Enter actual value"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Progress Status</label>
                    <select 
                      className="form-control"
                      value={statuses[goal.id] !== undefined ? statuses[goal.id] : (currentCheckIn?.status || 'On Track')}
                      onChange={e => setStatuses({...statuses, [goal.id]: e.target.value})}
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="On Track">On Track</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">My Comments</label>
                    <textarea 
                      className="form-control"
                      rows={2}
                      value={employeeComments[goal.id] !== undefined ? employeeComments[goal.id] : (currentCheckIn?.employeeComment || '')}
                      onChange={e => setEmployeeComments({...employeeComments, [goal.id]: e.target.value})}
                    />
                  </div>
                  <button className="btn btn-primary" onClick={() => handleSaveEmployeeCheckIn(goal.id)}>
                    <Save size={16} /> Save Check-in
                  </button>
                </div>

                <div className="p-4" style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--border-radius-sm)' }}>
                  <h4 className="mb-4">Calculated Score</h4>
                  <div className="text-center mb-4">
                    <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                      {score.toFixed(0)}%
                    </div>
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>Progress</p>
                  </div>
                  
                  <div className="mt-6 border-t pt-4" style={{ borderColor: 'var(--border-color)' }}>
                    <h4 className="flex items-center gap-2 mb-2"><MessageSquare size={16} /> Manager Feedback</h4>
                    {currentCheckIn?.managerComment ? (
                      <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>"{currentCheckIn.managerComment}"</p>
                    ) : (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No feedback yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderTeamView = () => {
    if (!selectedMember) {
      return (
        <div className="grid gap-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          {myTeam.map(member => (
            <div key={member.id} className="glass-panel cursor-pointer hover:bg-white/5" onClick={() => setSelectedMember(member.id)}>
              <div className="avatar mb-2 mx-auto">{member.name.charAt(0)}</div>
              <div className="text-center font-medium">{member.name}</div>
            </div>
          ))}
        </div>
      );
    }

    const memberGoals = goals.filter(g => g.ownerId === selectedMember && g.status === 'Approved');

    return (
      <div>
        <button className="btn btn-secondary mb-6" onClick={() => setSelectedMember(null)}>← Back to Team</button>
        
        <div className="flex-col gap-6">
          {memberGoals.map(goal => {
            const currentCheckIn = goal.checkIns.find(c => c.quarter === currentQuarter);
            
            return (
              <div key={goal.id} className="glass-panel">
                <div className="flex justify-between mb-4">
                  <h3 style={{ margin: 0 }}>{goal.title}</h3>
                  <span className="badge badge-primary">Target: {goal.target}</span>
                </div>
                
                <div className="grid gap-6" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                  <div>
                    <h4 className="mb-2 text-sm text-secondary">Employee Update</h4>
                    {currentCheckIn ? (
                      <div className="p-4 bg-black/20 rounded">
                        <div className="flex justify-between mb-2">
                          <span>Achievement: <strong>{currentCheckIn.achievement}</strong></span>
                          <span className="badge badge-neutral">{currentCheckIn.status}</span>
                        </div>
                        <p className="text-sm italic text-muted">"{currentCheckIn.employeeComment || 'No comments provided'}"</p>
                      </div>
                    ) : (
                      <div className="p-4 bg-black/20 rounded text-muted text-sm text-center">
                        Employee has not checked in yet for {currentQuarter}.
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <h4 className="mb-2 text-sm text-secondary">Manager Feedback</h4>
                    <textarea 
                      className="form-control mb-4"
                      rows={3}
                      placeholder="Enter feedback for this quarter..."
                      value={managerComments[goal.id] !== undefined ? managerComments[goal.id] : (currentCheckIn?.managerComment || '')}
                      onChange={e => setManagerComments({...managerComments, [goal.id]: e.target.value})}
                    />
                    <button 
                      className="btn btn-success" 
                      onClick={() => handleSaveManagerComment(goal.id)}
                      disabled={!currentCheckIn}
                    >
                      <Save size={16} /> Save Feedback
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2>{currentQuarter} Check-in</h2>
          <p>Update your progress and achievements.</p>
        </div>
        {isManager && (
          <div className="flex gap-2 p-1 rounded-lg" style={{ background: 'var(--bg-glass)' }}>
            <button 
              className={`btn ${activeTab === 'Mine' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ border: 'none' }}
              onClick={() => setActiveTab('Mine')}
            >
              My Goals
            </button>
            <button 
              className={`btn ${activeTab === 'Team' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ border: 'none' }}
              onClick={() => { setActiveTab('Team'); setSelectedMember(null); }}
            >
              Team Check-ins
            </button>
          </div>
        )}
      </div>

      {activeTab === 'Mine' ? renderEmployeeView() : renderTeamView()}
    </div>
  );
};

export default CheckIn;
