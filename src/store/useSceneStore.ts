import { create } from 'zustand';
import { Position3D } from '../types';

export type CameraMode = 'free' | 'follow' | 'orbit' | 'top-down';

export type TimeOfDay = 'day' | 'sunset' | 'night';

interface DisplayOptions {
  showAircraft: boolean;
  showLandingPads: boolean;
  showRoutes: boolean;
  showNoFlyZones: boolean;
  showWeather: boolean;
  showCollisionAlerts: boolean;
  showLabels: boolean;
  showGrid: boolean;
}

interface TimelineState {
  isPlaying: boolean;
  currentTime: number;
  startTime: number;
  endTime: number;
  speed: number;
}

interface SceneState {
  selectedAircraftId: string | null;
  cameraMode: CameraMode;
  cameraTarget: Position3D;
  timeOfDay: TimeOfDay;
  displayOptions: DisplayOptions;
  timeline: TimelineState;
  isGuideArrowActive: boolean;
  setSelectedAircraft: (aircraftId: string | null) => void;
  setCameraMode: (mode: CameraMode) => void;
  setCameraTarget: (target: Position3D) => void;
  setTimeOfDay: (time: TimeOfDay) => void;
  toggleDisplayOption: (key: keyof DisplayOptions) => void;
  setDisplayOption: (key: keyof DisplayOptions, value: boolean) => void;
  playTimeline: () => void;
  pauseTimeline: () => void;
  setTimelineTime: (time: number) => void;
  setTimelineSpeed: (speed: number) => void;
  resetTimeline: () => void;
  toggleGuideArrow: () => void;
}

const now = Date.now();

export const useSceneStore = create<SceneState>((set, get) => ({
  selectedAircraftId: null,
  cameraMode: 'orbit',
  cameraTarget: { x: 0, y: 10, z: 0 },
  timeOfDay: 'day',
  displayOptions: {
    showAircraft: true,
    showLandingPads: true,
    showRoutes: true,
    showNoFlyZones: true,
    showWeather: false,
    showCollisionAlerts: true,
    showLabels: true,
    showGrid: true,
  },
  timeline: {
    isPlaying: false,
    currentTime: now,
    startTime: now - 3600000,
    endTime: now + 3600000,
    speed: 1,
  },
  isGuideArrowActive: true,

  setSelectedAircraft: aircraftId => {
    set({ selectedAircraftId: aircraftId });
    if (aircraftId) {
      set({ cameraMode: 'follow' });
    }
  },

  setCameraMode: mode => {
    set({ cameraMode: mode });
  },

  setCameraTarget: target => {
    set({ cameraTarget: target });
  },

  setTimeOfDay: time => {
    set({ timeOfDay: time });
  },

  toggleDisplayOption: key => {
    set(state => ({
      displayOptions: {
        ...state.displayOptions,
        [key]: !state.displayOptions[key],
      },
    }));
  },

  setDisplayOption: (key, value) => {
    set(state => ({
      displayOptions: { ...state.displayOptions, [key]: value },
    }));
  },

  playTimeline: () => {
    set(state => ({ timeline: { ...state.timeline, isPlaying: true } }));
  },

  pauseTimeline: () => {
    set(state => ({ timeline: { ...state.timeline, isPlaying: false } }));
  },

  setTimelineTime: time => {
    const { timeline } = get();
    const clampedTime = Math.max(timeline.startTime, Math.min(timeline.endTime, time));
    set(state => ({ timeline: { ...state.timeline, currentTime: clampedTime } }));
  },

  setTimelineSpeed: speed => {
    set(state => ({ timeline: { ...state.timeline, speed } }));
  },

  resetTimeline: () => {
    set(state => ({
      timeline: { ...state.timeline, currentTime: state.timeline.startTime, isPlaying: false },
    }));
  },

  toggleGuideArrow: () => {
    set(state => ({ isGuideArrowActive: !state.isGuideArrowActive }));
  },
}));
