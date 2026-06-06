import { Plane, AlertTriangle, Clock, Wind, Eye, Thermometer, Users, CheckCircle, XCircle } from 'lucide-react';
import { useAircraftStore } from '@/store/useAircraftStore';
import { useApprovalStore } from '@/store/useApprovalStore';
import { cn } from '@/lib/utils';

function CircularProgress({ value, label, color }: { value: number; label: string; color: string }) {
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-20 h-20">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="text-slate-700"
          />
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            className={color}
            style={{ strokeDasharray: circumference, strokeDashoffset: offset, transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold font-mono text-white">{value}%</span>
        </div>
      </div>
      <span className="text-xs text-slate-400 mt-1">{label}</span>
    </div>
  );
}

function StatCard({ icon: Icon, value, label, color }: { icon: typeof Plane; value: number; label: string; color: string }) {
  return (
    <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
      <div className="flex items-center gap-3">
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', color)}>
          <Icon size={20} className="text-white" />
        </div>
        <div>
          <div className="text-2xl font-bold font-mono text-white">{value}</div>
          <div className="text-xs text-slate-400">{label}</div>
        </div>
      </div>
    </div>
  );
}

export default function DispatchScreen() {
  const { aircraft, collisionAlerts, weather } = useAircraftStore();
  const { approvals } = useApprovalStore();

  const totalAircraft = aircraft.length;
  const flyingAircraft = aircraft.filter(a => a.status === 'flying').length;
  const pendingApprovals = approvals.filter(a => a.status !== 'approved' && a.status !== 'rejected').length;
  const activeAlerts = collisionAlerts.filter(a => !a.resolved).length;

  const operatorProgress = (approvals.filter(a => a.operatorApproval).length / Math.max(approvals.length, 1)) * 100;
  const atcProgress = (approvals.filter(a => a.atcApproval).length / Math.max(approvals.length, 1)) * 100;
  const cityProgress = (approvals.filter(a => a.cityApproval).length / Math.max(approvals.length, 1)) * 100;

  return (
    <div className="bg-slate-900/95 backdrop-blur-md min-h-screen p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <Plane className="text-cyan-400" />
          调度指挥中心
        </h1>

        <div className="grid grid-cols-4 gap-4">
          <StatCard icon={Plane} value={totalAircraft} label="飞行器总数" color="bg-cyan-500/20" />
          <StatCard icon={Users} value={flyingAircraft} label="飞行中" color="bg-green-500/20" />
          <StatCard icon={Clock} value={pendingApprovals} label="待审批" color="bg-yellow-500/20" />
          <StatCard icon={AlertTriangle} value={activeAlerts} label="告警数" color="bg-red-500/20" />
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 bg-slate-800/50 rounded-xl p-6 border border-slate-700/50">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <CheckCircle size={18} className="text-cyan-400" />
              审批进度
            </h2>
            <div className="flex justify-around">
              <CircularProgress value={Math.round(operatorProgress)} label="运营方审批" color="text-blue-400" />
              <CircularProgress value={Math.round(atcProgress)} label="空管审批" color="text-purple-400" />
              <CircularProgress value={Math.round(cityProgress)} label="城市审批" color="text-green-400" />
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700/50">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Wind size={18} className="text-cyan-400" />
              气象数据
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Wind size={16} className="text-blue-400" />
                  <span className="text-slate-400">风速</span>
                </div>
                <span className="text-white font-mono">{weather.windSpeed.toFixed(1)} m/s</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Eye size={16} className="text-green-400" />
                  <span className="text-slate-400">能见度</span>
                </div>
                <span className="text-white font-mono">{weather.visibility.toFixed(1)} km</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Thermometer size={16} className="text-red-400" />
                  <span className="text-slate-400">温度</span>
                </div>
                <span className="text-white font-mono">{weather.temperature.toFixed(1)}°C</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Wind size={16} className="text-purple-400" />
                  <span className="text-slate-400">湿度</span>
                </div>
                <span className="text-white font-mono">{weather.humidity.toFixed(0)}%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700/50">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <AlertTriangle size={18} className="text-red-400" />
            告警列表
          </h2>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {collisionAlerts.length > 0 ? (
              collisionAlerts.map(alert => (
                <div
                  key={alert.id}
                  className={cn(
                    'flex items-center justify-between p-4 rounded-lg border transition-all',
                    alert.resolved
                      ? 'bg-slate-700/30 border-slate-600/50'
                      : 'bg-red-500/10 border-red-500/30 animate-pulse'
                  )}
                >
                  <div className="flex items-center gap-4">
                    {alert.resolved ? (
                      <CheckCircle size={20} className="text-green-400" />
                    ) : (
                      <XCircle size={20} className="text-red-400" />
                    )}
                    <div>
                      <div className="text-white font-medium">
                        {alert.aircraftId1} ↔ {alert.aircraftId2}
                      </div>
                      <div className="text-sm text-slate-400">
                        冲突概率: <span className="text-red-400 font-mono">{Math.round(alert.probability * 100)}%</span>
                        {' | '}
                        预计时间: {new Date(alert.estimatedTime).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                  <span className={cn(
                    'px-3 py-1 rounded-full text-xs font-medium',
                    alert.resolved ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  )}>
                    {alert.resolved ? '已处理' : '待处理'}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-500">
                <CheckCircle size={40} className="mx-auto mb-2 text-green-500/50" />
                <p>暂无告警</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
