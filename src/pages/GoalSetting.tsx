import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import type { UoM } from '../store/types';
import { Plus, Trash2, Send } from 'lucide-react';

const THRUST_AREAS = [
  'Financial Performance',
  'Operational Excellence',
  'Customer Satisfaction',
  'Innovation & Growth',
  'People & Culture'
];

const GoalSetting = () => {
  const { currentUser, goals, addGoal, updateGoal, deleteGoal, submitGoals, currentQuarter } = useStore();
  
  const [isAdding, setIsAdding] = useState(false);
  const [newGoal, setNewGoal] = useState({
    thrustArea: THRUST_AREAS[0],
    title: '',
    description: '',
    uom: 'Numeric_Max' as UoM,
    target: '',
    weightage: 10
  });

  const myGoals = goals.filter(g => g.ownerId === currentUser?.id);
  const isLocked = myGoals.some(g => g.isLocked || g.status === 'Pending_Approval');
  
  const totalWeight = myGoals.reduce((sum, g) => sum + g.weightage, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (myGoals.length >= 8) {
      alert("Maximum 8 goals allowed.");
      return;
    }
    if (newGoal.weightage < 10) {
      alert("Minimum weightage per goal is 10%.");
      return;
    }
    
    addGoal({
      ...newGoal,
      ownerId: currentUser!.id,
    });
    
    setIsAdding(false);
    setNewGoal({
      thrustArea: THRUST_AREAS[0],
      title: '',
      description: '',
      uom: 'Numeric_Max',
      target: '',
      weightage: 10
    });
  };

  const handleSubmit = () => {
    if (totalWeight !== 100) {
      alert(`Total weightage must be exactly 100%. Currently it is ${totalWeight}%.`);
      return;
    }
    submitGoals(currentUser!.id);
  };

  if (currentQuarter !== 'Setting' && isLocked) {
    return (
      <div className="glass-panel text-center py-8">
        <h2>Goal Setting is Locked</h2>
        <p>Your goals have been submitted for this period.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2>Goal Setting</h2>
          <p>Define your objectives for the year.</p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="badge badge-neutral" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
            Total Weight: <span style={{ color: totalWeight === 100 ? 'var(--success)' : 'var(--warning)', marginLeft: '0.5rem' }}>{totalWeight}%</span>
          </div>
          {!isLocked && (
            <button 
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={totalWeight !== 100 || myGoals.length === 0}
            >
              <Send size={16} /> Submit for Approval
            </button>
          )}
        </div>
      </div>

      <div className="flex-col gap-6">
        {myGoals.map((goal, idx) => (
          <div key={goal.id} className="glass-panel relative">
            {!isLocked && !goal.sharedFromAdmin && (
              <button 
                onClick={() => deleteGoal(goal.id)}
                className="absolute top-4 right-4 text-danger hover:text-red-400 bg-transparent border-none cursor-pointer"
                style={{ color: 'var(--danger)' }}
              >
                <Trash2 size={20} />
              </button>
            )}
            
            <div className="flex items-center gap-2 mb-4">
              <div className="avatar" style={{ width: '28px', height: '28px', fontSize: '0.75rem' }}>{idx + 1}</div>
              <h3 style={{ margin: 0 }}>{goal.title}</h3>
              {goal.sharedFromAdmin && <span className="badge badge-primary ml-2">Shared (Admin)</span>}
              <span className={`badge ml-auto mr-8 ${goal.status === 'Returned' ? 'badge-danger' : 'badge-neutral'}`}>
                {goal.status}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              <div className="form-group">
                <label className="form-label">Description</label>
                <p style={{ margin: 0, color: 'var(--text-primary)' }}>{goal.description || 'N/A'}</p>
              </div>
              <div className="form-group">
                <label className="form-label">Thrust Area</label>
                <p style={{ margin: 0, color: 'var(--text-primary)' }}>{goal.thrustArea}</p>
              </div>
              <div className="form-group">
                <label className="form-label">UoM / Target</label>
                <p style={{ margin: 0, color: 'var(--text-primary)' }}>{goal.uom} - {goal.target}</p>
              </div>
              <div className="form-group">
                <label className="form-label">Weightage (%)</label>
                {isLocked ? (
                  <p style={{ margin: 0, color: 'var(--text-primary)' }}>{goal.weightage}%</p>
                ) : (
                  <input 
                    type="number" 
                    className="form-control" 
                    value={goal.weightage}
                    onChange={(e) => updateGoal(goal.id, { weightage: Number(e.target.value) })}
                    min="10"
                    max="100"
                  />
                )}
              </div>
            </div>
          </div>
        ))}

        {!isLocked && !isAdding && myGoals.length < 8 && (
          <button 
            className="btn btn-secondary w-full py-4 border-dashed" 
            style={{ borderStyle: 'dashed' }}
            onClick={() => setIsAdding(true)}
          >
            <Plus size={20} /> Add New Goal
          </button>
        )}

        {isAdding && (
          <form className="glass-panel animate-fade-in" onSubmit={handleAdd} style={{ border: '1px solid var(--accent-primary)' }}>
            <h3 className="mb-4">Create New Goal</h3>
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Goal Title</label>
                <input required type="text" className="form-control" value={newGoal.title} onChange={e => setNewGoal({...newGoal, title: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Thrust Area</label>
                <select className="form-control" value={newGoal.thrustArea} onChange={e => setNewGoal({...newGoal, thrustArea: e.target.value})}>
                  {THRUST_AREAS.map(ta => <option key={ta} value={ta}>{ta}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={2} value={newGoal.description} onChange={e => setNewGoal({...newGoal, description: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Unit of Measurement (UoM)</label>
                <select className="form-control" value={newGoal.uom} onChange={e => setNewGoal({...newGoal, uom: e.target.value as UoM})}>
                  <option value="Numeric_Min">Numeric (Higher is better)</option>
                  <option value="Numeric_Max">Numeric (Lower is better)</option>
                  <option value="Percentage_Min">Percentage (Higher is better)</option>
                  <option value="Percentage_Max">Percentage (Lower is better)</option>
                  <option value="Timeline">Timeline</option>
                  <option value="Zero_Based">Zero Based</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Target</label>
                <input required type={newGoal.uom === 'Timeline' ? 'date' : 'number'} className="form-control" value={newGoal.target} onChange={e => setNewGoal({...newGoal, target: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Weightage (%) - Min 10%</label>
                <input required type="number" min="10" max="100" className="form-control" value={newGoal.weightage} onChange={e => setNewGoal({...newGoal, weightage: Number(e.target.value)})} />
              </div>
            </div>
            
            <div className="flex justify-end gap-4 mt-6">
              <button type="button" className="btn btn-secondary" onClick={() => setIsAdding(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Goal</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default GoalSetting;
