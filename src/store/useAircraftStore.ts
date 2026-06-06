import { create } from 'zustand';
import {
  Aircraft,
  LandingPad,
  Weather,
  CollisionAlert,
  WorkOrder,
  AccidentRecord,
  Position3D,
  NoFlyZone,
} from '../types';
import {
  mockAircraft,
  mockLandingPads,
  mockWeather,
  mockCollisionAlerts,
  mockWorkOrders,
  mockAccidentRecords,
  mockNoFlyZones,
} from '../utils/mockData';

interface AircraftState {
  aircraft: Aircraft[];
  landingPads: LandingPad[];
  weather: Weather;
  collisionAlerts: CollisionAlert[];
  workOrders: WorkOrder[];
  accidentRecords: AccidentRecord[];
  noFlyZones: NoFlyZone[];
  updateAircraftPosition: (id: string, position: Position3D) => void;
  updateAircraftStatus: (id: string, status: Aircraft['status']) => void;
  addCollisionAlert: (alert: Omit<CollisionAlert, 'id' | 'createdAt'>) => void;
  resolveCollisionAlert: (alertId: string) => void;
  addWorkOrder: (order: Omit<WorkOrder, 'id' | 'createdAt'>) => void;
  updateWorkOrderStatus: (id: string, status: WorkOrder['status']) => void;
  addAccidentRecord: (record: Omit<AccidentRecord, 'id' | 'timestamp'>) => void;
  updateWeather: () => void;
}

const generateId = () => Math.random().toString(36).substring(2, 11);

export const useAircraftStore = create<AircraftState>((set, get) => ({
  aircraft: mockAircraft,
  landingPads: mockLandingPads,
  weather: mockWeather,
  collisionAlerts: mockCollisionAlerts,
  workOrders: mockWorkOrders,
  accidentRecords: mockAccidentRecords,
  noFlyZones: mockNoFlyZones,

  updateAircraftPosition: (id, position) => {
    set(state => ({
      aircraft: state.aircraft.map(a =>
        a.id === id ? { ...a, position, altitude: position.y } : a
      ),
    }));
  },

  updateAircraftStatus: (id, status) => {
    set(state => ({
      aircraft: state.aircraft.map(a => (a.id === id ? { ...a, status } : a)),
    }));
  },

  addCollisionAlert: alert => {
    const newAlert: CollisionAlert = {
      ...alert,
      id: generateId(),
      createdAt: Date.now(),
    };
    set(state => ({ collisionAlerts: [newAlert, ...state.collisionAlerts] }));
  },

  resolveCollisionAlert: alertId => {
    set(state => ({
      collisionAlerts: state.collisionAlerts.map(a =>
        a.id === alertId ? { ...a, resolved: true } : a
      ),
    }));
  },

  addWorkOrder: order => {
    const newOrder: WorkOrder = {
      ...order,
      id: generateId(),
      createdAt: Date.now(),
    };
    set(state => ({ workOrders: [newOrder, ...state.workOrders] }));
  },

  updateWorkOrderStatus: (id, status) => {
    set(state => ({
      workOrders: state.workOrders.map(w => (w.id === id ? { ...w, status } : w)),
    }));
  },

  addAccidentRecord: record => {
    const newRecord: AccidentRecord = {
      ...record,
      id: generateId(),
      timestamp: Date.now(),
    };
    set(state => ({ accidentRecords: [newRecord, ...state.accidentRecords] }));
  },

  updateWeather: () => {
    const current = get().weather;
    set({
      weather: {
        ...current,
        windSpeed: current.windSpeed + (Math.random() - 0.5) * 2,
        temperature: current.temperature + (Math.random() - 0.5) * 0.5,
        visibility: Math.max(0.5, current.visibility + (Math.random() - 0.5) * 0.3),
        timestamp: Date.now(),
      },
    });
  },
}));
