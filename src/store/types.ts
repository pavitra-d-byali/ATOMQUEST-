export type Role = 'Employee' | 'Manager' | 'Admin';

export type UoM = 'Numeric_Min' | 'Numeric_Max' | 'Percentage_Min' | 'Percentage_Max' | 'Timeline' | 'Zero_Based';

export type GoalStatus = 'Draft' | 'Pending_Approval' | 'Approved' | 'Returned';
export type ProgressStatus = 'Not Started' | 'On Track' | 'Completed';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  managerId?: string | null;
  department: string;
}

export interface CheckIn {
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  achievement: number | string;
  employeeComment?: string;
  managerComment?: string;
  status: ProgressStatus;
  updatedAt: string;
}

export interface Goal {
  id: string;
  ownerId: string;
  thrustArea: string;
  title: string;
  description: string;
  uom: UoM;
  target: number | string;
  weightage: number;
  status: GoalStatus;
  sharedFromAdmin?: boolean;
  checkIns: CheckIn[];
  createdAt: string;
  isLocked: boolean;
}

// Compute progress score function based on UoM
export const calculateProgress = (goal: Goal, achievement: number | string): number => {
  if (achievement === undefined || achievement === null || achievement === '') return 0;
  
  const ach = Number(achievement);
  const tgt = Number(goal.target);
  
  switch (goal.uom) {
    case 'Numeric_Min':
    case 'Percentage_Min':
      // Higher is better: Achievement / Target
      return Math.min(100, Math.max(0, (ach / tgt) * 100));
    case 'Numeric_Max':
    case 'Percentage_Max':
      // Lower is better: Target / Achievement
      if (ach === 0) return 100; // prevent divide by zero, if target is >0 and ach is 0, it's very good
      return Math.min(100, Math.max(0, (tgt / ach) * 100));
    case 'Zero_Based':
      // 0 = 100%, else 0%
      return ach === 0 ? 100 : 0;
    case 'Timeline':
      // Simplified: Just returning a fixed value or using a specific date logic. 
      // For demo, if achievement date <= target date -> 100%, else 0% or partial
      const achDate = new Date(achievement);
      const tgtDate = new Date(goal.target);
      return achDate.getTime() <= tgtDate.getTime() ? 100 : 0;
    default:
      return 0;
  }
};
