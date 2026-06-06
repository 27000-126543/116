import { useState } from 'react';
import { Zap, Clock, MapPin, ChevronDown, ChevronUp } from 'lucide-react';
import { useAircraftStore } from '@/store/useAircraftStore';
import { cn } from '@/lib/utils';
import type { LandingPad, LandingPadStatus } from '@/types';

const statusConfig: Record<LandingPadStatus, { color: string; label: string; dotColor: string }> = {
  available: { color: 'text-green-400', label: '可用', dotColor: 'bg-green-400' },
  occupied: { color: 'text-yellow-400', label: '占用', dotColor: 'bg-yellow-400' },
  charging: { color: 'text-blue-400', label: '充电中', dotColor: 'bg-blue-400' },
  maintenance: { color: 'text-red-400', label: '维护', dotColor: 'bg-red-400' },
  reserved: { color: 'text-purple-400', label: '预留', dotColor: 'bg-purple-400' },
};

interface PadItemProps {
  pad: LandingPad;
  isSelected: boolean;
  onSelect: () => void;
}

function PadItem({ pad, isSelected, onSelect }: PadItemProps) {
  const [expanded, setExpanded] = useState(false);
  const config = statusConfig[pad.status];

  return (
    <div
      className={cn(
        'bg-slate-800/50 rounded-lg border transition-all cursor-pointer',
        isSelected ? 'border-cyan-500/60 shadow-lg shadow-cyan-500/10' : 'border-slate-700/50 hover:border-slate-600'
      )}
      onClick={onSelect}
    >
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn('w-3 h-3 rounded-full animate-pulse', config.dotColor)} />
          <div>
            <h4 className="text-white text-sm font-medium">{pad.name}</h4>
            <p className="text-slate-400 text-xs">ID: {pad.id}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={cn('text-sm font-medium', config.color)}>{config.label}</span>
          <button
            onClick={e => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="text-slate-400 hover:text-white transition-colors"
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-3 pb-3 border-t border-slate-700/50 mt-2 pt-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <Zap size={14} className="text-yellow-400" />
              <span className="text-slate-400">充电功率</span>
              <span className="text-white font-mono ml-auto">{pad.chargerPower}kW</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-cyan-400" />
              <span className="text-slate-400">预计空闲</span>
              <span className="text-white font-mono ml-auto">
                {pad.estimatedFreeTime > 0 ? `${pad.estimatedFreeTime}分钟` : '立即'}
              </span>
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <MapPin size={14} className="text-green-400" />
              <span className="text-slate-400">位置</span>
              <span className="text-white font-mono ml-auto">
                ({pad.position.x.toFixed(0)}, {pad.position.z.toFixed(0)})
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LandingPadPanel() {
  const { landingPads, aircraft } = useAircraftStore();
  const [selectedPadId, setSelectedPadId] = useState<string | null>(null);

  const selectedPad = landingPads.find(p => p.id === selectedPadId);
  const currentAircraft = selectedPad?.currentAircraftId
    ? aircraft.find(a => a.id === selectedPad.currentAircraftId)
    : null;

  return (
    <div className="w-80 bg-slate-900/90 backdrop-blur-sm border border-cyan-500/30 rounded-xl shadow-lg shadow-cyan-500/10 overflow-hidden">
      <div className="p-4 border-b border-slate-700/50 bg-gradient-to-r from-cyan-500/10 to-transparent">
        <h2 className="text-lg font-semibold text-cyan-400 flex items-center gap-2">
          <MapPin size={18} />
          起降坪状态
        </h2>
        <div className="flex gap-4 mt-2 text-xs">
          {Object.entries(statusConfig).map(([key, config]) => (
            <div key={key} className="flex items-center gap-1">
              <div className={cn('w-2 h-2 rounded-full', config.dotColor)} />
              <span className="text-slate-400">{config.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
        {landingPads.map(pad => (
          <PadItem
            key={pad.id}
            pad={pad}
            isSelected={selectedPadId === pad.id}
            onSelect={() => setSelectedPadId(selectedPadId === pad.id ? null : pad.id)}
          />
        ))}
      </div>

      {selectedPad && currentAircraft && (
        <div className="p-4 border-t border-slate-700/50 bg-slate-800/30">
          <h4 className="text-sm font-medium text-cyan-400 mb-2">当前飞行器</h4>
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">编号</span>
              <span className="text-white font-mono">{currentAircraft.number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">电量</span>
              <span className={cn(
                'font-mono',
                currentAircraft.battery > 50 ? 'text-green-400' :
                currentAircraft.battery > 20 ? 'text-yellow-400' : 'text-red-400'
              )}>
                {currentAircraft.battery}%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
