import { create } from 'zustand';
import { User, LoginLog } from '../types';
import { mockUsers } from '../utils/mockData';

interface AuthState {
  currentUser: User | null;
  loginLogs: LoginLog[];
  isFaceRecognitionMode: boolean;
  isLoading: boolean;
  login: (userId: string, password?: string) => Promise<boolean>;
  loginWithFace: () => Promise<boolean>;
  logout: () => void;
  addLoginLog: (userId: string, success: boolean) => void;
  toggleFaceRecognitionMode: () => void;
}

const generateId = () => Math.random().toString(36).substring(2, 11);

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: null,
  loginLogs: [],
  isFaceRecognitionMode: false,
  isLoading: false,

  login: async (userId: string, password?: string) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const user = mockUsers.find(u => u.id === userId);
    if (user) {
      set({ currentUser: user, isLoading: false });
      get().addLoginLog(userId, true);
      return true;
    }
    
    set({ isLoading: false });
    get().addLoginLog(userId, false);
    return false;
  },

  loginWithFace: async () => {
    set({ isLoading: true, isFaceRecognitionMode: true });
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const success = Math.random() > 0.2;
    if (success) {
      const user = mockUsers[0];
      set({ currentUser: user, isLoading: false, isFaceRecognitionMode: false });
      get().addLoginLog(user.id, true);
      return true;
    }
    
    set({ isLoading: false, isFaceRecognitionMode: false });
    get().addLoginLog('unknown', false);
    return false;
  },

  logout: () => {
    set({ currentUser: null });
  },

  addLoginLog: (userId: string, success: boolean) => {
    const log: LoginLog = {
      id: generateId(),
      userId,
      timestamp: Date.now(),
      success,
      ip: '127.0.0.1',
    };
    set(state => ({ loginLogs: [log, ...state.loginLogs].slice(0, 50) }));
  },

  toggleFaceRecognitionMode: () => {
    set(state => ({ isFaceRecognitionMode: !state.isFaceRecognitionMode }));
  },
}));
