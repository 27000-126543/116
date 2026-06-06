import { useState } from 'react';
import { MapPin, Package, Navigation, Play, RefreshCw } from 'lucide-react';
import { mockLandingPads } from '@/utils/mockData';
import { cn } from '@/lib/utils';
import AirspaceMap from '@/components/route/AirspaceMap';

export default function RoutePlanning() {
  const [startPad, setStartPad] = useState('');
  const [endPad, setEndPad] = useState('');
  const [payloadType, setPayloadType] = useState('');
  const [payloadWeight, setPayloadWeight] = useState('');
  const [isPlanning, setIsPlanning] = useState(false);
  const [planned, setPlanned] = useState(false);

  const handlePlan = () => {
    setIsPlanning(true);
    setTimeout(() => {
      setIsPlanning(false);
      setPlanned(true);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <h1 className="text-2xl font-bold text-cyan-400 mb-6 flex items-center gap-2">
        <Navigation size={24} />
        航线规划
      </h1>
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-1 space-y-4">
          <div className="bg-slate-900/80 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-4">
            <h3 className="text-cyan-400 font-semibold mb-4 flex items-center gap-2">
              <MapPin size={16} />
              起降点选择
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-2 block">起飞点</label>
                <select
                  value={startPad}
                  onChange={(e) => setStartPad(e.target.value)}
                  className="w-full bg-slate-800 text-slate-200 rounded-lg px-3 py-2 border border-slate-700 focus:border-cyan-500 outline-none"
                >
                  <option value="">请选择起飞点</option>
                  {mockLandingPads
                    .filter((p) => p.status === 'available')
                    .map((pad) => (
                      <option key={pad.id} value={pad.id}>
                        {pad.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">降落点</label>
                <select
                  value={endPad}
                  onChange={(e) => setEndPad(e.target.value)}
                  className="w-full bg-slate-800 text-slate-200 rounded-lg px-3 py-2 border border-slate-700 focus:border-cyan-500 outline-none"
                >
                  <option value="">请选择降落点</option>
                  {mockLandingPads
                    .filter((p) => p.id !== startPad)
                    .map((pad) => (
                      <option key={pad.id} value={pad.id}>
                        {pad.name} ({pad.status})
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-4">
            <h3 className="text-cyan-400 font-semibold mb-4 flex items-center gap-2">
              <Package size={16} />
              载荷信息
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-2 block">载荷类型</label>
                <input
                  type="text"
                  value={payloadType}
                  onChange={(e) => setPayloadType(e.target.value)}
                  placeholder="如：医疗物资、快递包裹"
                  className="w-full bg-slate-800 text-slate-200 rounded-lg px-3 py-2 border border-slate-700 focus:border-cyan-500 outline-none placeholder-slate-500"
                />
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-2 block">载荷重量 (kg)</label>
                <input
                  type="number"
                  value={payloadWeight}
                  onChange={(e) => setPayloadWeight(e.target.value)}
                  placeholder="最大20kg"
                  className="w-full bg-slate-800 text-slate-200 rounded-lg px-3 py-2 border border-slate-700 focus:border-cyan-500 outline-none placeholder-slate-500"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handlePlan}
            disabled={!startPad || !endPad || isPlanning}
            className={cn(
              'w-full py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2',
              startPad && endPad && !isPlanning
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-400 hover:to-blue-400'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            )}
          >
            {isPlanning ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <Play size={18} />
            )}
            {isPlanning ? '规划中...' : '自动规划航线'}
          </button>
        </div>

        <div className="col-span-2">
          <AirspaceMap startPad={startPad} endPad={endPad} planned={planned} />
        </div>
      </div>
    </div>
  );
}
