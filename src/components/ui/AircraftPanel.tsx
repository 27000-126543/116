import { Battery, Navigation, Gauge, Package, Clock, MapPin } from 'lucide-react';
import { useAircraftStore } from '@/store/useAircraftStore';
import { useSceneStore } from '@/store/useSceneStore';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  flying: 'text-green-400',
  idle: 'text-gray-400',
  charging: 'text-yellow-400',
  landing: 'text-blue-400',
  emergency: 'text-red-400',
  returning: 'text-purple-400',
};

const statusLabels: Record<string, string> = {
  flying: '飞行中',
  idle: '待命',
  charging: '充电中',
  landing: '降落中',
  emergency: '紧急状态',
  returning: '返航中',
};

export default function AircraftPanel() {
  const { selectedAircraftId } = useSceneStore();
  const { aircraft } = useAircraftStore();

  const selectedAircraft = aircraft.find(a => a.id === selectedAircraftId);

  if (!selectedAircraft) {
    return (
      <div className="w-80 bg-slate-900/90 backdrop-blur-sm border border-cyan-500/30 rounded-xl p-6 shadow-lg shadow-cyan-500/10">
        <p className="text-slate-400 text-center">请选择一架飞行器</p>
      </div>
    );
  }

  const batteryColor = selectedAircraft.battery > 50 ? 'bg-green-500' : selectedAircraft.battery > 20 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="w-80 bg-slate-900/90 backdrop-blur-sm border border-cyan-500/30 rounded-xl shadow-lg shadow-cyan-500/10 overflow-hidden">
      <div className="p-4 border-b border-slate-700/50 bg-gradient-to-r from-cyan-500/10 to-transparent">
        <h2 className="text-lg font-semibold text-cyan-400 flex items-center gap-2">
          <MapPin size={18} />
          飞行器信息
        </h2>
      </div>

      <div className="p-4 space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-slate-400">编号</span>
          <span className="text-white font-mono">{selectedAircraft.number}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-slate-400">状态</span>
          <span className={cn('font-medium', statusColors[selectedAircraft.status])}>
            {statusLabels[selectedAircraft.status]}
          </span>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-400 flex items-center gap-2">
              <Battery size={14} /> 电量
            </span>
            <span className="text-white font-mono">{selectedAircraft.battery}%</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all duration-500', batteryColor)}
              style={{ width: `${selectedAircraft.battery}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-800/50 rounded-lg p-3 text-center">
            <Gauge size={16} className="mx-auto text-cyan-400 mb-1" />
            <div className="text-xs text-slate-400">速度</div>
            <div className="text-white font-mono text-sm">{selectedAircraft.speed} m/s</div>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-3 text-center">
            <Navigation size={16} className="mx-auto text-cyan-400 mb-1" />
            <div className="text-xs text-slate-400">高度</div>
            <div className="text-white font-mono text-sm">{selectedAircraft.altitude} m</div>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-3 text-center">
            <Navigation size={16} className="mx-auto text-cyan-400 mb-1" />
            <div className="text-xs text-slate-400">航向</div>
            <div className="text-white font-mono text-sm">{selectedAircraft.heading}°</div>
          </div>
        </div>

        <div className="border-t border-slate-700/50 pt-4">
          <h3 className="text-sm font-medium text-cyan-400 mb-3 flex items-center gap-2">
            <Package size={14} /> 载荷详情
          </h3>
          <div className="bg-slate-800/50 rounded-lg p-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">类型</span>
              <span className="text-white">{selectedAircraft.payload.type}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">重量</span>
              <span className="text-white font-mono">{selectedAircraft.payload.weight} kg</span>
            </div>
            <div className="text-sm">
              <span className="text-slate-400">描述：</span>
              <span className="text-slate-300">{selectedAircraft.payload.description}</span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-700/50 pt-4">
          <h3 className="text-sm font-medium text-cyan-400 mb-3 flex items-center gap-2">
            <Clock size={14} /> 历史航线
          </h3>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {selectedAircraft.history.length > 0 ? (
              selectedAircraft.history.map(record => (
                <div key={record.id} className="bg-slate-800/50 rounded-lg p-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">
                      {new Date(record.startTime).toLocaleDateString()}
                    </span>
                    <span className={cn(
                      record.status === 'completed' ? 'text-green-400' :
                      record.status === 'emergency' ? 'text-red-400' : 'text-yellow-400'
                    )}>
                      {record.status === 'completed' ? '完成' : record.status === 'emergency' ? '紧急' : '中断'}
                    </span>
                  </div>
                  <div className="text-slate-300 text-xs mt-1">
                    距离: {record.distance}km | 最高: {record.maxAltitude}m
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-sm text-center">暂无历史记录</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
