import {
  Aircraft,
  LandingPad,
  FlightTask,
  Approval,
  User,
  NoFlyZone,
  Weather,
  FlightRecord,
  RoutePoint,
  CollisionAlert,
  WorkOrder,
  AccidentRecord,
  StatisticsData,
} from '../types';

const generateId = () => Math.random().toString(36).substring(2, 11);

const generateRoutePoint = (baseX: number, baseZ: number, height: number): RoutePoint => ({
  x: baseX + (Math.random() - 0.5) * 20,
  y: height + Math.random() * 5,
  z: baseZ + (Math.random() - 0.5) * 20,
  timestamp: Date.now() + Math.random() * 60000,
});

const generateRoute = (startX: number, startZ: number, endX: number, endZ: number): RoutePoint[] => {
  const points: RoutePoint[] = [];
  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = startX + (endX - startX) * t + (Math.random() - 0.5) * 5;
    const z = startZ + (endZ - startZ) * t + (Math.random() - 0.5) * 5;
    const y = i === 0 || i === steps ? 2 : 15 + Math.sin(t * Math.PI) * 10;
    points.push({
      x,
      y,
      z,
      timestamp: Date.now() + t * 300000,
    });
  }
  return points;
};

export const mockUsers: User[] = [
  {
    id: 'user-001',
    name: '张伟',
    role: 'pilot',
    faceId: 'face-pilot-001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=pilot1',
    phone: '13800138001',
    email: 'zhangwei@airops.com',
  },
  {
    id: 'user-002',
    name: '李明',
    role: 'operator',
    faceId: 'face-operator-001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=operator1',
    phone: '13800138002',
    email: 'liming@airops.com',
  },
  {
    id: 'user-003',
    name: '王芳',
    role: 'atc',
    faceId: 'face-atc-001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=atc1',
    phone: '13800138003',
    email: 'wangfang@aircontrol.gov',
  },
  {
    id: 'user-004',
    name: '陈强',
    role: 'city',
    faceId: 'face-city-001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=city1',
    phone: '13800138004',
    email: 'chenqiang@city.gov',
  },
  {
    id: 'user-005',
    name: '刘洋',
    role: 'technician',
    faceId: 'face-tech-001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tech1',
    phone: '13800138005',
    email: 'liuyang@tech.com',
  },
];

export const mockLandingPads: LandingPad[] = [
  {
    id: 'pad-001',
    name: 'A1-中心广场',
    position: { x: -40, y: 0.1, z: -40 },
    status: 'available',
    chargerPower: 120,
    estimatedFreeTime: 0,
    currentAircraftId: null,
    reservedAircraftId: null,
  },
  {
    id: 'pad-002',
    name: 'A2-科技园',
    position: { x: 40, y: 0.1, z: -40 },
    status: 'occupied',
    chargerPower: 120,
    estimatedFreeTime: 15,
    currentAircraftId: 'ac-002',
    reservedAircraftId: null,
  },
  {
    id: 'pad-003',
    name: 'B1-商业中心',
    position: { x: -40, y: 0.1, z: 40 },
    status: 'available',
    chargerPower: 90,
    estimatedFreeTime: 0,
    currentAircraftId: null,
    reservedAircraftId: null,
  },
  {
    id: 'pad-004',
    name: 'B2-物流园',
    position: { x: 40, y: 0.1, z: 40 },
    status: 'charging',
    chargerPower: 150,
    estimatedFreeTime: 25,
    currentAircraftId: 'ac-004',
    reservedAircraftId: null,
  },
  {
    id: 'pad-005',
    name: 'C1-医院',
    position: { x: 0, y: 0.1, z: -60 },
    status: 'available',
    chargerPower: 120,
    estimatedFreeTime: 0,
    currentAircraftId: null,
    reservedAircraftId: null,
  },
  {
    id: 'pad-006',
    name: 'C2-火车站',
    position: { x: 0, y: 0.1, z: 60 },
    status: 'maintenance',
    chargerPower: 120,
    estimatedFreeTime: 120,
    currentAircraftId: null,
    reservedAircraftId: null,
  },
];

export const mockAircraft: Aircraft[] = [
  {
    id: 'ac-001',
    number: 'UAV-A001',
    model: 'DJI Matrice 300',
    status: 'flying',
    battery: 65,
    position: { x: -10, y: 18, z: 10 },
    speed: 12.5,
    altitude: 18,
    heading: 45,
    payload: { type: '医疗物资', weight: 5.2, description: '急救药品和血液样本' },
    route: generateRoute(-40, -40, 0, -60),
    history: [],
    currentTaskId: 'task-001',
    pilotId: 'user-001',
  },
  {
    id: 'ac-002',
    number: 'UAV-B002',
    model: 'DJI Inspire 3',
    status: 'charging',
    battery: 35,
    position: { x: 40, y: 2, z: -40 },
    speed: 0,
    altitude: 2,
    heading: 0,
    payload: { type: '快递包裹', weight: 3.5, description: '普通快递' },
    route: [],
    history: [],
    currentTaskId: null,
    pilotId: null,
  },
  {
    id: 'ac-003',
    number: 'UAV-C003',
    model: 'Autel EVO Max',
    status: 'flying',
    battery: 45,
    position: { x: 15, y: 22, z: -20 },
    speed: 15.2,
    altitude: 22,
    heading: 120,
    payload: { type: '航拍设备', weight: 2.8, description: '城市规划航拍' },
    route: generateRoute(-40, 40, 40, 40),
    history: [],
    currentTaskId: 'task-002',
    pilotId: 'user-001',
  },
  {
    id: 'ac-004',
    number: 'UAV-D004',
    model: 'Skydio X2',
    status: 'charging',
    battery: 18,
    position: { x: 40, y: 2, z: 40 },
    speed: 0,
    altitude: 2,
    heading: 90,
    payload: { type: '巡检设备', weight: 4.1, description: '电力线路巡检' },
    route: [],
    history: [],
    currentTaskId: null,
    pilotId: null,
  },
  {
    id: 'ac-005',
    number: 'UAV-E005',
    model: 'Freefly Alta X',
    status: 'flying',
    battery: 78,
    position: { x: -25, y: 28, z: -15 },
    speed: 18.3,
    altitude: 28,
    heading: 30,
    payload: { type: '重型货物', weight: 12.5, description: '建筑材料运输' },
    route: generateRoute(40, -40, -40, 40),
    history: [],
    currentTaskId: 'task-003',
    pilotId: 'user-001',
  },
  {
    id: 'ac-006',
    number: 'UAV-F006',
    model: 'Parrot Anafi USA',
    status: 'flying',
    battery: 15,
    position: { x: 20, y: 15, z: 30 },
    speed: 8.5,
    altitude: 15,
    heading: 200,
    payload: { type: '侦察设备', weight: 1.2, description: '公共安全监控' },
    route: generateRoute(0, 60, 0, -60),
    history: [],
    currentTaskId: 'task-004',
    pilotId: 'user-001',
  },
  {
    id: 'ac-007',
    number: 'UAV-G007',
    model: 'DJI M300 RTK',
    status: 'emergency',
    battery: 25,
    position: { x: 5, y: 8, z: 5 },
    speed: 2.1,
    altitude: 8,
    heading: 270,
    payload: { type: '应急物资', weight: 3.0, description: '应急救援物资' },
    route: generateRoute(0, -60, 40, 40),
    history: [],
    currentTaskId: 'task-005',
    pilotId: 'user-001',
  },
  {
    id: 'ac-008',
    number: 'UAV-H008',
    model: 'WingtraOne Gen II',
    status: 'idle',
    battery: 95,
    position: { x: -40, y: 2, z: 40 },
    speed: 0,
    altitude: 2,
    heading: 180,
    payload: { type: '测绘设备', weight: 4.5, description: '地形测绘' },
    route: [],
    history: [],
    currentTaskId: null,
    pilotId: null,
  },
];

export const mockApprovals: Approval[] = [
  {
    id: 'app-001',
    flightTaskId: 'task-001',
    status: 'approved',
    operatorApproval: { by: 'user-002', time: Date.now() - 3600000, comment: '物资紧急，同意执行' },
    atcApproval: { by: 'user-003', time: Date.now() - 3000000, comment: '航线清晰，无冲突' },
    cityApproval: { by: 'user-004', time: Date.now() - 2400000, comment: '医疗优先，批准' },
    submittedAt: Date.now() - 7200000,
  },
  {
    id: 'app-002',
    flightTaskId: 'task-002',
    status: 'pending_city',
    operatorApproval: { by: 'user-002', time: Date.now() - 1800000, comment: '航拍任务正常' },
    atcApproval: { by: 'user-003', time: Date.now() - 1200000, comment: '避开了主要航线' },
    cityApproval: null,
    submittedAt: Date.now() - 3600000,
  },
  {
    id: 'app-003',
    flightTaskId: 'task-003',
    status: 'pending_atc',
    operatorApproval: { by: 'user-002', time: Date.now() - 600000, comment: '重型运输，已检查载荷' },
    atcApproval: null,
    cityApproval: null,
    submittedAt: Date.now() - 1800000,
  },
  {
    id: 'app-004',
    flightTaskId: 'task-004',
    status: 'pending_operator',
    operatorApproval: null,
    atcApproval: null,
    cityApproval: null,
    submittedAt: Date.now() - 600000,
  },
];

export const mockFlightTasks: FlightTask[] = [
  {
    id: 'task-001',
    aircraftId: 'ac-001',
    operatorId: 'user-002',
    startPadId: 'pad-001',
    endPadId: 'pad-005',
    plannedRoute: generateRoute(-40, -40, 0, -60),
    payload: { type: '医疗物资', weight: 5.2, description: '急救药品和血液样本' },
    priority: 1,
    estimatedStartTime: Date.now() - 600000,
    estimatedEndTime: Date.now() + 600000,
    approvalId: 'app-001',
    status: 'in_progress',
  },
  {
    id: 'task-002',
    aircraftId: 'ac-003',
    operatorId: 'user-002',
    startPadId: 'pad-003',
    endPadId: 'pad-004',
    plannedRoute: generateRoute(-40, 40, 40, 40),
    payload: { type: '航拍设备', weight: 2.8, description: '城市规划航拍' },
    priority: 3,
    estimatedStartTime: Date.now() - 300000,
    estimatedEndTime: Date.now() + 900000,
    approvalId: 'app-002',
    status: 'in_progress',
  },
  {
    id: 'task-003',
    aircraftId: 'ac-005',
    operatorId: 'user-002',
    startPadId: 'pad-002',
    endPadId: 'pad-003',
    plannedRoute: generateRoute(40, -40, -40, 40),
    payload: { type: '重型货物', weight: 12.5, description: '建筑材料运输' },
    priority: 2,
    estimatedStartTime: Date.now() + 300000,
    estimatedEndTime: Date.now() + 1500000,
    approvalId: 'app-003',
    status: 'approved',
  },
  {
    id: 'task-004',
    aircraftId: 'ac-006',
    operatorId: 'user-002',
    startPadId: 'pad-006',
    endPadId: 'pad-005',
    plannedRoute: generateRoute(0, 60, 0, -60),
    payload: { type: '侦察设备', weight: 1.2, description: '公共安全监控' },
    priority: 2,
    estimatedStartTime: Date.now() + 600000,
    estimatedEndTime: Date.now() + 1800000,
    approvalId: 'app-004',
    status: 'waiting_approval',
  },
];

export const mockNoFlyZones: NoFlyZone[] = [
  {
    id: 'nfz-001',
    center: { x: 0, y: 30, z: 0 },
    radius: 25,
    reason: '政府机关上空临时管制',
    startTime: Date.now(),
    endTime: Date.now() + 7200000,
    color: '#ff4757',
  },
  {
    id: 'nfz-002',
    center: { x: -60, y: 20, z: 0 },
    radius: 15,
    reason: '学校上空永久禁飞',
    startTime: Date.now() - 86400000,
    endTime: Date.now() + 86400000 * 365,
    color: '#ff6b6b',
  },
];

export const mockWeather: Weather = {
  windSpeed: 8.5,
  windDirection: 135,
  visibility: 4.2,
  temperature: 22,
  humidity: 65,
  timestamp: Date.now(),
};

export const mockCollisionAlerts: CollisionAlert[] = [
  {
    id: 'alert-001',
    aircraftId1: 'ac-001',
    aircraftId2: 'ac-003',
    probability: 0.85,
    estimatedTime: Date.now() + 45000,
    position: { x: 0, y: 20, z: 0 },
    createdAt: Date.now() - 10000,
    resolved: false,
    suggestion: '建议UAV-A001提升高度5米，UAV-C003降低高度5米',
  },
];

export const mockWorkOrders: WorkOrder[] = [
  {
    id: 'wo-001',
    aircraftId: 'ac-007',
    technicianId: 'user-005',
    type: 'emergency_landing',
    description: '飞行器动力系统异常，已触发紧急降落程序',
    status: 'in_progress',
    createdAt: Date.now() - 300000,
    priority: 'high',
    position: { x: 5, y: 8, z: 5 },
  },
];

export const mockFlightRecords: FlightRecord[] = [
  {
    id: 'record-001',
    aircraftId: 'ac-001',
    startTime: Date.now() - 86400000,
    endTime: Date.now() - 85800000,
    startPadId: 'pad-001',
    endPadId: 'pad-002',
    route: generateRoute(-40, -40, 40, -40),
    maxAltitude: 35,
    avgSpeed: 14.2,
    distance: 5.8,
    status: 'completed',
  },
  {
    id: 'record-002',
    aircraftId: 'ac-002',
    startTime: Date.now() - 172800000,
    endTime: Date.now() - 172600000,
    startPadId: 'pad-003',
    endPadId: 'pad-001',
    route: generateRoute(-40, 40, -40, -40),
    maxAltitude: 28,
    avgSpeed: 12.8,
    distance: 4.2,
    status: 'completed',
  },
];

export const mockAccidentRecords: AccidentRecord[] = [
  {
    id: 'accident-001',
    type: 'emergency_landing',
    aircraftIds: ['ac-007'],
    timestamp: Date.now() - 300000,
    position: { x: 5, y: 8, z: 5 },
    description: 'UAV-G007在执行应急物资运输任务时，动力系统出现异常，触发紧急降落程序',
    statusData: [],
    report: null,
  },
];

export const mockStatistics: StatisticsData = {
  totalFlights: 156,
  completedFlights: 142,
  cancelledFlights: 8,
  emergencyLandings: 3,
  collisionIncidents: 1,
  avgDelay: 2.5,
  totalDistance: 892.5,
  routeStats: [
    { route: '中心广场→医院', flights: 28, faults: 0, avgDelay: 1.2 },
    { route: '科技园→物流园', flights: 35, faults: 1, avgDelay: 3.1 },
    { route: '商业中心→火车站', flights: 22, faults: 0, avgDelay: 0.8 },
    { route: '物流园→中心广场', flights: 18, faults: 2, avgDelay: 4.5 },
  ],
};

export const generateAirspaceDensity = () => {
  const density: Array<{ x: number; y: number; z: number; count: number; density: number }> = [];
  for (let x = -5; x <= 5; x++) {
    for (let z = -5; z <= 5; z++) {
      for (let y = 0; y <= 4; y++) {
        const count = Math.floor(Math.random() * 5);
        density.push({
          x: x * 15,
          y: y * 10 + 5,
          z: z * 15,
          count,
          density: count / 5,
        });
      }
    }
  }
  return density;
};
