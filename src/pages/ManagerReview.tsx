import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Goal } from '../store/types';
import { Check, X, Edit3, ChevronDown, ChevronUp } from 'lucide-react';

const ManagerReview = () => {
  const { currentUser, users, goals, approveGoals, returnGoals, updateGoal } = useStore();
  
  const myTeam = users.filter(u => u.managerId === currentUser?.id);
  const [expandedUser, setExpandedUser] = useState<string | null>(myTeam.length > 0 ? myTeam[0].id : null);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ target: '', weightage: 0 });

  const getTeamGoals = (userId: string) => goals.filter(g => g.ownerId === userId);

  const handleEditClick = (goal: Goal) => {
    setEditingGoalId(goal.id);
    setEditForm({ target: goal.target.toString(), weightage: goal.weightage });
  };

  const handleSaveEdit = (goalId: string) => {
    updateGoal(goalId, { 
      target: editForm.target, 
      weightage: Number(editForm.weightage) 
    });
    setEditingGoalId(null);
  };

  if (myTeam.length === 0) {
    return <div className="glass-panel text-center">You have no direct reports.</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h2>Team Review</h2>
        <p>Review and approve your team's goals.</p>
      </div>

      <div className="flex-col gap-4">
        {myTeam.map(member => {
          const memberGoals = getTeamGoals(member.id);
          const isPending = memberGoals.some(g => g.status === 'Pending_Approval');
          const isExpanded = expandedUser === member.id;
          const totalWeight = memberGoals.reduce((sum, g) => sum + g.weightage, 0);

          return (
            <div key={member.id} className="glass-panel" style={{ padding: '0' }}>
              <div 
                className="flex items-center justify-between p-4 cursor-pointer"
                onClick={() => setExpandedUser(isExpanded ? null : member.id)}
                style={{ background: isExpanded ? 'var(--bg-hover)' : 'transparent', borderBottom: isExpanded ? '1px solid var(--border-color)' : 'none' }}
              >
                <div className="flex items-center gap-4">
                  <div className="avatar">{member.name.charAt(0)}</div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>{member.name}</h3>
                    <p style={{ margin: 0, fontSize: '0.875rem' }}>{memberGoals.length} Goals • Total Weight: {totalWeight}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {isPending && <span className="badge badge-warning">Action Required</span>}
                  {isExpanded ? <ChevronUp /> : <ChevronDown />}
                </div>
              </div>

              {isExpanded && (
                <div className="p-4">
                  {memberGoals.length === 0 ? (
                    <p className="text-center py-4">No goals submitted yet.</p>
                  ) : (
                    <>
                      <div className="table-container mb-4">
                        <table>
                          <thead>
                            <tr>
                              <th>Title</th>
                              <th>UoM</th>
                              <th>Target</th>
                              <th>Weightage</th>
                              <th>Status</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {memberGoals.map(goal => (
                              <tr key={goal.id}>
                                <td>{goal.title}</td>
                                <td>{goal.uom.replace('_', ' ')}</td>
                                <td>
                                  {editingGoalId === goal.id ? (
                                    <input 
                                      type={goal.uom === 'Timeline' ? 'date' : 'text'} 
                                      className="form-control" 
                                      value={editForm.target}
                                      onChange={e => setEditForm({...editForm, target: e.target.value})}
                                      style={{ padding: '0.25rem', height: 'auto' }}
                                    />
                                  ) : goal.target}
                                </td>
                                <td>
                                  {editingGoalId === goal.id ? (
                                    <input 
                                      type="number" 
                                      className="form-control" 
                                      value={editForm.weightage}
                                      onChange={e => setEditForm({...editForm, weightage: Number(e.target.value)})}
                                      style={{ padding: '0.25rem', height: 'auto', width: '80px' }}
                                    />
                                  ) : `${goal.weightage}%`}
                                </td>
                                <td>
                                  <span className={`badge ${goal.status === 'Pending_Approval' ? 'badge-warning' : 'badge-success'}`}>
                                    {goal.status.replace('_', ' ')}
                                  </span>
                                </td>
                                <td>
                                  {goal.status === 'Pending_Approval' && (
                                    <>
                                      {editingGoalId === goal.id ? (
                                        <div className="flex gap-2">
                                          <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleSaveEdit(goal.id)}>Save</button>
                                          <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => setEditingGoalId(null)}>Cancel</button>
                                        </div>
                                      ) : (
                                        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleEditClick(goal)}>
                                          <Edit3 size={16} /> Edit
                                        </button>
                                      )}
                                    </>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {isPending && (
                        <div className="flex justify-end gap-4 mt-4">
                          <button className="btn btn-danger" onClick={() => returnGoals(member.id)}>
                            <X size={16} /> Return for Rework
                          </button>
                          <button className="btn btn-success" onClick={() => approveGoals(member.id)}>
                            <Check size={16} /> Approve & Lock
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ManagerReview;
