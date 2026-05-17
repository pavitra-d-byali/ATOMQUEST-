import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Settings, Send, BarChart2 } from 'lucide-react';
import type { UoM } from '../store/types';

const AdminPanel = () => {
  const { currentQuarter, setCurrentQuarter, users, goals, pushSharedGoal } = useStore();
  
  const [sharedGoal, setSharedGoal] = useState({
    title: '',
    description: '',
    thrustArea: 'Operational Excellence',
    uom: 'Numeric_Max' as UoM,
    target: '',
    weightage: 10,
    department: 'Engineering'
  });

  const totalEmployees = users.filter(u => u.role === 'Employee').length;
  const employeesWithGoals = new Set(goals.filter(g => g.status === 'Approved').map(g => g.ownerId)).size;
  const completionRate = totalEmployees > 0 ? (employeesWithGoals / totalEmployees) * 100 : 0;

  const handlePushSharedGoal = (e: React.FormEvent) => {
    e.preventDefault();
    pushSharedGoal(sharedGoal, sharedGoal.department);
    alert(`Shared goal pushed to all employees in ${sharedGoal.department}`);
    setSharedGoal({ ...sharedGoal, title: '', description: '', target: '' });
  };

  return (
    <div>
      <div className="mb-6">
        <h2>Admin & HR Panel</h2>
        <p>Manage system cycles and push organizational KPIs.</p>
      </div>

      <div className="grid gap-6" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr' }}>
        <div className="flex-col gap-6">
          <div className="glass-panel">
            <h3 className="flex items-center gap-2 mb-4"><Settings size={20} /> System Cycle Control</h3>
            <p className="text-sm text-secondary mb-4">
              Switching cycles controls what actions employees and managers can perform.
            </p>
            
            <div className="flex-col gap-2">
              {['Setting', 'Q1', 'Q2', 'Q3', 'Q4'].map(cycle => (
                <button
                  key={cycle}
                  className={`btn w-full justify-start ${currentQuarter === cycle ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setCurrentQuarter(cycle as any)}
                >
                  {cycle === 'Setting' ? 'Phase 1: Goal Setting (May)' : `${cycle} Check-in Window`}
                </button>
              ))}
            </div>
            <div className="mt-4 p-3 bg-black/20 rounded text-sm text-muted">
              <strong>Current Active:</strong> {currentQuarter === 'Setting' ? 'Goal Setting' : `${currentQuarter} Check-in`}
            </div>
          </div>

          <div className="glass-panel">
            <div className="flex justify-between items-center mb-4">
              <h3 className="flex items-center gap-2 m-0"><BarChart2 size={20} /> Compliance Dashboard</h3>
              <button 
                className="btn btn-secondary" 
                style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}
                onClick={() => {
                  const rows = [
                    ['Employee', 'Department', 'Goal Title', 'Status', 'Weightage', 'Target', 'Q1 Achieved', 'Q2 Achieved', 'Q3 Achieved', 'Q4 Achieved']
                  ];
                  goals.forEach(g => {
                    const emp = users.find(u => u.id === g.ownerId);
                    if(emp) {
                      const q1 = g.checkIns.find(c => c.quarter === 'Q1')?.achievement || '';
                      const q2 = g.checkIns.find(c => c.quarter === 'Q2')?.achievement || '';
                      const q3 = g.checkIns.find(c => c.quarter === 'Q3')?.achievement || '';
                      const q4 = g.checkIns.find(c => c.quarter === 'Q4')?.achievement || '';
                      rows.push([emp.name, emp.department, g.title, g.status, `${g.weightage}%`, String(g.target), String(q1), String(q2), String(q3), String(q4)]);
                    }
                  });
                  const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
                  const encodedUri = encodeURI(csvContent);
                  const link = document.createElement("a");
                  link.setAttribute("href", encodedUri);
                  link.setAttribute("download", "achievement_report.csv");
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
              >
                Export CSV
              </button>
            </div>
            <div className="mb-4">
              <div className="flex justify-between mb-1 text-sm">
                <span>Goal Approval Rate</span>
                <span>{completionRate.toFixed(0)}%</span>
              </div>
              <div className="progress-container">
                <div className="progress-bar" style={{ width: `${completionRate}%`, background: 'var(--success)' }}></div>
              </div>
            </div>
            <p className="text-sm text-muted text-center mt-2">
              {employeesWithGoals} out of {totalEmployees} employees have locked goals.
            </p>
          </div>
        </div>

        <div className="glass-panel">
          <h3 className="flex items-center gap-2 mb-4"><Send size={20} /> Push Shared Goal (KPI)</h3>
          <p className="text-sm text-secondary mb-6">
            Push a top-down goal to all employees in a specific department. Employees can only edit the weightage, not the target or title.
          </p>

          <form onSubmit={handlePushSharedGoal}>
            <div className="grid gap-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Goal Title</label>
                <input required type="text" className="form-control" value={sharedGoal.title} onChange={e => setSharedGoal({...sharedGoal, title: e.target.value})} />
              </div>
              
              <div className="form-group">
                <label className="form-label">Target Department</label>
                <select className="form-control" value={sharedGoal.department} onChange={e => setSharedGoal({...sharedGoal, department: e.target.value})}>
                  <option value="Engineering">Engineering</option>
                  <option value="HR">HR</option>
                  <option value="Sales">Sales</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Thrust Area</label>
                <select className="form-control" value={sharedGoal.thrustArea} onChange={e => setSharedGoal({...sharedGoal, thrustArea: e.target.value})}>
                  <option value="Financial Performance">Financial Performance</option>
                  <option value="Operational Excellence">Operational Excellence</option>
                  <option value="Customer Satisfaction">Customer Satisfaction</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">UoM</label>
                <select className="form-control" value={sharedGoal.uom} onChange={e => setSharedGoal({...sharedGoal, uom: e.target.value as UoM})}>
                  <option value="Numeric_Min">Numeric (Higher is better)</option>
                  <option value="Numeric_Max">Numeric (Lower is better)</option>
                  <option value="Percentage_Min">Percentage (Higher is better)</option>
                  <option value="Zero_Based">Zero Based</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Target</label>
                <input required type="text" className="form-control" value={sharedGoal.target} onChange={e => setSharedGoal({...sharedGoal, target: e.target.value})} />
              </div>

              <div className="form-group">
                <label className="form-label">Default Weightage (%)</label>
                <input required type="number" min="10" max="100" className="form-control" value={sharedGoal.weightage} onChange={e => setSharedGoal({...sharedGoal, weightage: Number(e.target.value)})} />
                <span className="text-xs text-muted mt-1">Employees can adjust this later.</span>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button type="submit" className="btn btn-primary">
                <Send size={16} /> Deploy Shared Goal
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
