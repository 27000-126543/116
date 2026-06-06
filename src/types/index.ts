export interface Position3D {
  x: number;
  y: number;
  z: number;
}

export type AircraftStatus = 'idle' | 'flying' | 'charging' | 'landing' | 'emergency' | 'returning';

export interface RoutePoint {
  x: number;
  y: number;
  z: number;
  timestamp: number;
}

export interface FlightRecord {
  id: string;
  aircraftId: string;
  startTime: number;
  endTime: number;
  startPadId: string;
  endPadId: string;
  route: RoutePoint[];
  maxAltitude: number;
  avgSpeed: number;
  distance: number;
  status: 'completed' | 'interrupted' | 'emergency';
}

export interface Payload {
  type: string;
  weight: number;
  description: string;
}

export interface Aircraft {
  id: string;
  number: string;
  model: string;
  status: AircraftStatus;
  battery: number;
  position: Position3D;
  speed: number;
  altitude: number;
  heading: number;
  payload: Payload;
  route: RoutePoint[];
  history: FlightRecord[];
  currentTaskId: string | null;
  pilotId: string | null;
}

export type LandingPadStatus = 'available' | 'occupied' | 'charging' | 'maintenance' | 'reserved';

export interface LandingPad {
  id: string;
  name: string;
  position: Position3D;
  status: LandingPadStatus;
  chargerPower: number;
  estimatedFreeTime: number;
  currentAircraftId: string | null;
  reservedAircraftId: string | null;
}

export type ApprovalStatus = 'pending_operator' | 'pending_atc' | 'pending_city' | 'approved' | 'rejected';

export interface ApprovalStep {
  by: string;
  time: number;
  comment: string;
}

export interface Approval {
  id: string;
  flightTaskId: string;
  status: ApprovalStatus;
  operatorApproval: ApprovalStep | null;
  atcApproval: ApprovalStep | null;
  cityApproval: ApprovalStep | null;
  submittedAt: number;
}

export interface FlightTask {
  id: string;
  aircraftId: string;
  operatorId: string;
  startPadId: string;
  endPadId: string;
  plannedRoute: RoutePoint[];
  payload: Payload;
  priority: number;
  estimatedStartTime: number;
  estimatedEndTime: number;
  approvalId: string;
  status: 'waiting_approval' | 'approved' | 'in_progress' | 'completed' | 'cancelled';
}

export type UserRole = 'pilot' | 'operator' | 'atc' | 'city' | 'technician';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  faceId: string;
  avatar: string;
  phone: string;
  email: string;
}

export interface LoginLog {
  id: string;
  userId: string;
  timestamp: number;
  success: boolean;
  ip: string;
}

export interface NoFlyZone {
  id: string;
  center: Position3D;
  radius: number;
  reason: string;
  startTime: number;
  endTime: number;
  color: string;
}

export interface Weather {
  windSpeed: number;
  windDirection: number;
  visibility: number;
  temperature: number;
  humidity: number;
  timestamp: number;
}

export interface CollisionAlert {
  id: string;
  aircraftId1: string;
  aircraftId2: string;
  probability: number;
  estimatedTime: number;
  position: Position3D;
  createdAt: number;
  resolved: boolean;
  suggestion: string;
}

export interface WorkOrder {
  id: string;
  aircraftId: string;
  technicianId: string;
  type: 'emergency_landing' | 'maintenance' | 'fault_repair';
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  createdAt: number;
  priority: 'high' | 'medium' | 'low';
  position: Position3D;
}

export interface AccidentRecord {
  id: string;
  type: 'collision' | 'emergency_landing' | 'system_fault' | 'weather_incident';
  aircraftIds: string[];
  timestamp: number;
  position: Position3D;
  description: string;
  statusData: Array<{
    timestamp: number;
    aircraft: Aircraft[];
    weather: Weather;
  }>;
  report: string | null;
}

export interface AirspaceDensity {
  gridX: number;
  gridY: number;
  gridZ: number;
  count: number;
  density: number;
}

export interface StatisticsData {
  totalFlights: number;
  completedFlights: number;
  cancelledFlights: number;
  emergencyLandings: number;
  collisionIncidents: number;
  avgDelay: number;
  totalDistance: number;
  routeStats: Array<{
    route: string;
    flights: number;
    faults: number;
    avgDelay: number;
  }>;
}

export interface GuideArrow {
  aircraftId: string;
  targetPadId: string;
  active: boolean;
}
