import { create } from 'zustand';
import type { User, Goal, CheckIn } from './types';

// Mock Data
export const MOCK_USERS: User[] = [
  { id: 'admin1', name: 'Admin User', email: 'admin@atomquest.com', role: 'Admin', department: 'HR' },
  { id: 'mgr1', name: 'Sarah Manager', email: 'sarah@atomquest.com', role: 'Manager', department: 'Engineering' },
  { id: 'emp1', name: 'John Employee', email: 'john@atomquest.com', role: 'Employee', managerId: 'mgr1', department: 'Engineering' },
  { id: 'emp2', name: 'Alice Employee', email: 'alice@atomquest.com', role: 'Employee', managerId: 'mgr1', department: 'Engineering' }
];

export const MOCK_GOALS: Goal[] = [
  {
    id: 'g1',
    ownerId: 'emp1',
    thrustArea: 'Productivity',
    title: 'Deliver Module X',
    description: 'Complete the development of Module X',
    uom: 'Timeline',
    target: '2026-07-30',
    weightage: 40,
    status: 'Approved',
    isLocked: true,
    createdAt: '2026-05-01',
    checkIns: [
      { quarter: 'Q1', achievement: '2026-07-15', status: 'Completed', updatedAt: '2026-07-16', employeeComment: 'Delivered early' }
    ]
  },
  {
    id: 'g2',
    ownerId: 'emp1',
    thrustArea: 'Quality',
    title: 'Reduce Bugs',
    description: 'Maintain low bug count',
    uom: 'Numeric_Max',
    target: 5,
    weightage: 60,
    status: 'Pending_Approval',
    isLocked: false,
    createdAt: '2026-05-15',
    checkIns: []
  }
];

interface AppState {
  currentUser: User | null;
  users: User[];
  goals: Goal[];
  currentQuarter: 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'Setting';
  
  // Actions
  login: (userId: string) => void;
  logout: () => void;
  setCurrentQuarter: (q: 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'Setting') => void;
  
  // Goal Actions
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'status' | 'isLocked' | 'checkIns'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  submitGoals: (ownerId: string) => void;
  approveGoals: (ownerId: string) => void;
  returnGoals: (ownerId: string) => void;
  
  // Check-In Actions
  addCheckIn: (goalId: string, checkIn: CheckIn) => void;
  addManagerComment: (goalId: string, quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4', comment: string) => void;
  
  // Admin Actions
  pushSharedGoal: (goalData: any, department: string) => void;
}

export const useStore = create<AppState>((set, get) => ({
  currentUser: MOCK_USERS[2], // Default to employee
  users: MOCK_USERS,
  goals: MOCK_GOALS,
  currentQuarter: 'Setting',
  
  login: (userId) => {
    const user = get().users.find(u => u.id === userId);
    if (user) set({ currentUser: user });
  },
  
  logout: () => set({ currentUser: null }),
  
  setCurrentQuarter: (q) => set({ currentQuarter: q }),
  
  addGoal: (goalData) => set(state => ({
    goals: [...state.goals, {
      ...goalData,
      id: `g_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      status: 'Draft',
      isLocked: false,
      checkIns: []
    }]
  })),
  
  updateGoal: (id, updates) => set(state => ({
    goals: state.goals.map(g => g.id === id ? { ...g, ...updates } : g)
  })),
  
  deleteGoal: (id) => set(state => ({
    goals: state.goals.filter(g => g.id !== id)
  })),
  
  submitGoals: (ownerId) => set(state => {
    // Validate weightage = 100% and max 8 goals
    const userGoals = state.goals.filter(g => g.ownerId === ownerId);
    const totalWeight = userGoals.reduce((sum, g) => sum + g.weightage, 0);
    if (totalWeight !== 100) {
      alert(`Total weightage must be exactly 100%. Currently it is ${totalWeight}%.`);
      return state;
    }
    if (userGoals.length > 8) {
      alert('Maximum of 8 goals allowed.');
      return state;
    }
    
    return {
      goals: state.goals.map(g => g.ownerId === ownerId && g.status === 'Draft' ? { ...g, status: 'Pending_Approval' } : g)
    };
  }),
  
  approveGoals: (ownerId) => set(state => ({
    goals: state.goals.map(g => (g.ownerId === ownerId && g.status === 'Pending_Approval') ? { ...g, status: 'Approved', isLocked: true } : g)
  })),
  
  returnGoals: (ownerId) => set(state => ({
    goals: state.goals.map(g => (g.ownerId === ownerId && g.status === 'Pending_Approval') ? { ...g, status: 'Returned' } : g)
  })),
  
  addCheckIn: (goalId, checkIn) => set(state => ({
    goals: state.goals.map(g => {
      if (g.id !== goalId) return g;
      const existingIdx = g.checkIns.findIndex(c => c.quarter === checkIn.quarter);
      const newCheckIns = [...g.checkIns];
      if (existingIdx >= 0) {
        newCheckIns[existingIdx] = checkIn;
      } else {
        newCheckIns.push(checkIn);
      }
      return { ...g, checkIns: newCheckIns };
    })
  })),
  
  addManagerComment: (goalId, quarter, comment) => set(state => ({
    goals: state.goals.map(g => {
      if (g.id !== goalId) return g;
      return {
        ...g,
        checkIns: g.checkIns.map(c => c.quarter === quarter ? { ...c, managerComment: comment } : c)
      }
    })
  })),
  
  pushSharedGoal: (goalData, department) => set(state => {
    const targetUsers = state.users.filter(u => u.department === department && u.role === 'Employee');
    const newGoals = targetUsers.map(u => ({
      ...goalData,
      id: `sg_${Date.now()}_${u.id}`,
      ownerId: u.id,
      createdAt: new Date().toISOString().split('T')[0],
      status: 'Draft',
      isLocked: false,
      checkIns: [],
      sharedFromAdmin: true // Indicator that title/target is read-only
    }));
    return { goals: [...state.goals, ...newGoals] };
  })
}));
