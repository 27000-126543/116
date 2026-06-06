import { create } from 'zustand';
import { Approval, FlightTask, ApprovalStep, ApprovalStatus } from '../types';
import { mockApprovals, mockFlightTasks } from '../utils/mockData';

type ApprovalType = 'operator' | 'atc' | 'city';

interface ApprovalState {
  approvals: Approval[];
  flightTasks: FlightTask[];
  submitApproval: (taskId: string) => void;
  approve: (approvalId: string, type: ApprovalType, comment: string) => void;
  reject: (approvalId: string, type: ApprovalType, comment: string) => void;
  getApprovalByTaskId: (taskId: string) => Approval | undefined;
  getTasksByStatus: (status: FlightTask['status']) => FlightTask[];
  updateTaskStatus: (taskId: string, status: FlightTask['status']) => void;
  createFlightTask: (task: Omit<FlightTask, 'id' | 'status'>) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 11);

const getNextStatus = (current: ApprovalStatus, type: ApprovalType): ApprovalStatus => {
  if (type === 'operator' && current === 'pending_operator') return 'pending_atc';
  if (type === 'atc' && current === 'pending_atc') return 'pending_city';
  if (type === 'city' && current === 'pending_city') return 'approved';
  return current;
};

export const useApprovalStore = create<ApprovalState>((set, get) => ({
  approvals: mockApprovals,
  flightTasks: mockFlightTasks,

  submitApproval: taskId => {
    const newApproval: Approval = {
      id: generateId(),
      flightTaskId: taskId,
      status: 'pending_operator',
      operatorApproval: null,
      atcApproval: null,
      cityApproval: null,
      submittedAt: Date.now(),
    };
    set(state => ({ approvals: [...state.approvals, newApproval] }));
    get().updateTaskStatus(taskId, 'waiting_approval');
  },

  approve: (approvalId, type, comment) => {
    const currentUser = { id: 'user-001', name: '张伟' };
    const step: ApprovalStep = { by: currentUser.id, time: Date.now(), comment };

    set(state => {
      let nextStatus: ApprovalStatus = 'pending_operator';
      const approvals = state.approvals.map(a => {
        if (a.id !== approvalId) return a;
        nextStatus = getNextStatus(a.status, type);
        return {
          ...a,
          [`${type}Approval`]: step,
          status: nextStatus,
        } as Approval;
      });

      const approval = approvals.find(a => a.id === approvalId);
      const tasks = state.flightTasks.map(t => {
        if (t.id !== approval?.flightTaskId) return t;
        if (nextStatus === 'approved') return { ...t, status: 'approved' as const };
        return t;
      });

      return { approvals, flightTasks: tasks };
    });
  },

  reject: (approvalId, type, comment) => {
    const currentUser = { id: 'user-001', name: '张伟' };
    const step: ApprovalStep = { by: currentUser.id, time: Date.now(), comment };

    set(state => {
      const approvals = state.approvals.map(a => {
        if (a.id !== approvalId) return a;
        return {
          ...a,
          [`${type}Approval`]: step,
          status: 'rejected' as const,
        } as Approval;
      });

      const approval = approvals.find(a => a.id === approvalId);
      const tasks = state.flightTasks.map(t => {
        if (t.id !== approval?.flightTaskId) return t;
        return { ...t, status: 'cancelled' as const };
      });

      return { approvals, flightTasks: tasks };
    });
  },

  getApprovalByTaskId: taskId => {
    return get().approvals.find(a => a.flightTaskId === taskId);
  },

  getTasksByStatus: status => {
    return get().flightTasks.filter(t => t.status === status);
  },

  updateTaskStatus: (taskId, status) => {
    set(state => ({
      flightTasks: state.flightTasks.map(t => (t.id === taskId ? { ...t, status } : t)),
    }));
  },

  createFlightTask: task => {
    const newTask: FlightTask = {
      ...task,
      id: generateId(),
      status: 'waiting_approval',
    };
    set(state => ({ flightTasks: [...state.flightTasks, newTask] }));
    get().submitApproval(newTask.id);
  },
}));
