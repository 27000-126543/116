## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["3D渲染引擎"]
        C["UI组件库"]
        D["状态管理"]
        E["路由管理"]
    end
    
    subgraph "3D引擎层"
        F["Three.js"]
        G["@react-three/fiber"]
        H["@react-three/drei"]
        I["@react-three/postprocessing"]
    end
    
    subgraph "数据层"
        J["Zustand 状态管理"]
        K["Mock 数据模拟"]
        L["本地存储"]
    end
    
    subgraph "工具层"
        M["Chart.js 图表"]
        N["xlsx Excel导出"]
        O["lucide-react 图标"]
    end
    
    A --> F
    A --> G
    A --> H
    A --> I
    A --> J
    A --> M
    A --> N
    A --> O
    B --> F
    C --> A
    D --> J
    E --> A
    J --> K
    J --> L
```

## 2. 技术选型

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **3D引擎**：Three.js + @react-three/fiber + @react-three/drei
- **后处理**：@react-three/postprocessing
- **状态管理**：Zustand
- **路由管理**：react-router-dom
- **样式方案**：TailwindCSS 3
- **图表库**：Chart.js + react-chartjs-2
- **Excel导出**：xlsx (SheetJS)
- **图标库**：lucide-react
- **UI组件**：Radix UI (基础组件)

## 3. 项目初始化命令

```bash
npm init vite-init@latest -y . -- --template react-ts --force
```

## 4. 目录结构

```
/
├── src/
│   ├── components/
│   │   ├── 3d/              # 3D场景相关组件
│   │   │   ├── City.tsx          # 城市建筑群
│   │   │   ├── Aircraft.tsx        # 飞行器模型
│   │   │   ├── LandingPad.tsx      # 起降坪模型
│   │   │   ├── AirCorridor.tsx   # 空中走廊
│   │   │   ├── ControlCenter.tsx # 管制中心
│   │   │   ├── NoFlyZone.tsx    # 禁飞区域
│   │   │   ├── RouteTrail.tsx     # 航线轨迹
│   │   │   └── Scene.tsx         # 主场景
│   │   ├── ui/              # UI组件
│   │   │   ├── AircraftPanel.tsx     # 飞行器信息面板
│   │   │   ├── LandingPadPanel.tsx # 起降坪面板
│   │   │   ├── DispatchScreen.tsx  # 调度大屏
│   │   │   ├── ApprovalCard.tsx      # 审批卡片
│   │   │   ├── AlertModal.tsx     # 告警弹窗
│   │   │   └── Navigation.tsx    # 导航栏
│   │   ├── charts/          # 图表组件
│   │   │   ├── Heatmap.tsx        # 热力图
│   │   │   ├── StatisticsChart.tsx # 统计图表
│   │   │   └── ApprovalProgress.tsx # 审批进度
│   │   └── layout/          # 布局组件
│   │       ├── Sidebar.tsx         # 侧边栏
│   │       └── Dashboard.tsx       # 仪表板布局
│   ├── pages/             # 页面组件
│   │   ├── Login.tsx           # 登录页
│   │   ├── MainConsole.tsx     # 主控制台
│   │   ├── RoutePlanning.tsx  # 航线规划
│   │   ├── ApprovalManagement.tsx # 审批管理
│   │   ├── Statistics.tsx     # 统计分析
│   │   ├── AccidentReplay.tsx  # 事故回放
│   │   └── Settings.tsx       # 系统设置
│   ├── store/             # 状态管理
│   │   ├── useAircraftStore.ts  # 飞行器状态
│   │   ├── useApprovalStore.ts # 审批状态
│   │   ├── useAuthStore.ts     # 认证状态
│   │   └── useSceneStore.ts    # 场景状态
│   ├── hooks/             # 自定义Hooks
│   │   ├── useFlightSimulation.ts # 飞行模拟
│   │   ├── useCollisionDetection.ts # 冲突检测
│   │   ├── useRoutePlanning.ts   # 航线规划
│   │   └── useWeatherMonitor.ts  # 气象监控
│   ├── utils/             # 工具函数
│   │   ├── routePlanner.ts      # 航线规划算法
│   │   ├── collisionDetector.ts # 碰撞检测算法
│   │   ├── excelExporter.ts   # Excel导出
│   │   └── mockData.ts       # Mock数据生成
│   ├── types/             # 类型定义
│   │   ├── aircraft.ts       # 飞行器类型
│   │   ├── approval.ts       # 审批类型
│   │   └── index.ts          # 综合类型
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## 5. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| /login | Login | 人脸识别登录 |
| / | MainConsole | 主控制台（3D场景） |
| /planning | RoutePlanning | 航线规划 |
| /approval | ApprovalManagement | 审批管理 |
| /statistics | Statistics | 统计分析 |
| /replay | AccidentReplay | 事故回放 |
| /settings | Settings | 系统设置 |

## 6. 数据模型

### 6.1 实体关系图

```mermaid
erDiagram
    USER ||--o{ AIRCRAFT : operates
    USER ||--o{ FLIGHT_TASK : creates
    AIRCRAFT ||--o{ FLIGHT_TASK : executes
    FLIGHT_TASK ||--|| APPROVAL : has
    FLIGHT_TASK ||--o{ ROUTE : follows
    LANDING_PAD ||--o{ FLIGHT_TASK : start_at
    LANDING_PAD ||--o{ FLIGHT_TASK : end_at
    WEATHER ||--o{ FLIGHT_TASK : affects
```

### 6.2 核心数据类型

```typescript
// 飞行器类型
interface Aircraft {
  id: string;
  number: string;
  model: string;
  status: 'idle' | 'flying' | 'charging' | 'landing' | 'emergency';
  battery: number;
  position: { x: number; y: number; z: number };
  speed: number;
  altitude: number;
  altitude: number;
  heading: number;
  payload: {
    type: string;
    weight: number;
    description: string;
  };
  route: RoutePoint[];
  history: FlightRecord[];
}

// 起降坪类型
interface LandingPad {
  id: string;
  name: string;
  position: { x: number; y: number; z: number };
  status: 'available' | 'occupied' | 'maintenance';
  chargerPower: number;
  estimatedFreeTime: number;
  currentAircraftId: string | null;
}

// 航线点
interface RoutePoint {
  x: number;
  y: number;
  z: number;
  timestamp: number;
}

// 审批类型
interface Approval {
  id: string;
  flightTaskId: string;
  status: 'pending_operator' | 'pending_atc' | 'pending_city' | 'approved' | 'rejected';
  operatorApproval: { by: string; time: number; comment: string } | null;
  atcApproval: { by: string; time: number; comment: string } | null;
  cityApproval: { by: string; time: number; comment: string } | null;
}

// 飞行任务
interface FlightTask {
  id: string;
  aircraftId: string;
  startPadId: string;
  endPadId: string;
  plannedRoute: RoutePoint[];
  payload: { type: string; weight: number };
  priority: number;
  estimatedStartTime: number;
  estimatedEndTime: number;
}

// 用户类型
interface User {
  id: string;
  name: string;
  role: 'pilot' | 'operator' | 'atc' | 'city';
  faceId: string;
}

// 气象数据
interface Weather {
  windSpeed: number;
  visibility: number;
  temperature: number;
  noFlyZones: NoFlyZone[];
}

// 禁飞区域
interface NoFlyZone {
  id: string;
  center: { x: number; y: number; z: number };
  radius: number;
  reason: string;
  startTime: number;
  endTime: number;
}
```

## 7. 核心算法

### 7.1 航线规划算法 (A*)
- 考虑空域限制、障碍物、其他飞行器
- 优化目标：最短路径、最低能耗、最小冲突风险

### 7.2 冲突检测算法
- 基于时空立方体碰撞检测
- 预测未来5秒飞行轨迹
- 计算冲突概率，超过80%触发告警

### 7.3 密度热力图算法
- 基于核密度估计 (KDE)
- 网格化空域，计算单位空间内飞行器密度
- 颜色映射：蓝→绿→黄→红表示密度递增

## 8. 性能优化

- 3D场景使用实例化渲染减少Draw Call
- 飞行器使用LOD技术根据距离切换细节
- 状态更新采用requestAnimationFrame批量处理
- 大数据量图表采用虚拟滚动
- Web Worker处理复杂计算（航线规划、冲突检测）
