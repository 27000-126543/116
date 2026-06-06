import {
  PlayCircle,
  PauseCircle,
  SkipBack,
  SkipForward,
  Gauge,
  Clock,
} from 'lucide-react';
import { mockAccidentRecords, mockAircraft } from '@/utils/mockData';
import { cn } from '@/lib/utils';

const fmt = (s: number) =>
  `${Math.floor(s / 60).toString().padStart(2, '0')}:${Math.floor(s % 60).toString().padStart(2, '0')}`;

interface ReplaySceneProps {
  currentTime: number;
  selectedId: string;
  isPlaying: boolean;
  speed: number;
  duration: number;
  onTimeChange: (t: number) => void;
  onPlayToggle: () => void;
  onSkip: (s: number) => void;
  onReset: () => void;
  onSpeedChange: (s: number) => void;
}

export default function ReplayScene({
  currentTime,
  selectedId,
  isPlaying,
  speed,
  duration,
  onTimeChange,
  onPlayToggle,
  onSkip,
  onReset,
  onSpeedChange,
}: ReplaySceneProps) {
  const selected = mockAccidentRecords.find((a) => a.id === selectedId);
  const aircraft = selected?.aircraftIds
    .map((id) => mockAircraft.find((ac) => ac.id === id))
    .filter(Boolean);

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-4 mb-4">
      <div className="relative aspect-video bg-slate-950 rounded-lg overflow-hidden mb-4">
        <svg className="w-full h-full" viewBox="-80 -80 160 160">
          <defs>
            <pattern id="rg" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#1e293b" strokeWidth="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#rg)" />
          {selected && (
            <circle
              cx={selected.position.x}
              cy={selected.position.z}
              r={5 + Math.sin(currentTime) * 2}
              fill="#ef4444"
              opacity={0.3 + Math.sin(currentTime * 3) * 0.2}
            />
          )}
          {aircraft?.map((ac, i) => (
            <g key={ac?.id}>
              <circle
                cx={ac?.position.x + Math.sin(currentTime + i) * 5}
                cy={ac?.position.z + Math.cos(currentTime + i) * 5}
                r="3"
                fill="#ef4444"
              />
              <text
                x={ac?.position.x + Math.sin(currentTime + i) * 5}
                y={ac?.position.z + Math.cos(currentTime + i) * 5 + 8}
                fill="#94a3b8"
                fontSize="4"
                textAnchor="middle"
              >
                {ac?.number}
              </text>
            </g>
          ))}
        </svg>
        <div className="absolute top-4 left-4 bg-red-500/20 border border-red-500/30 rounded px-2 py-1">
          <span className="text-red-400 text-xs font-medium flex items-center gap-1">
            <Clock size={12} />
            {fmt(currentTime)}
          </span>
        </div>
      </div>
      <input
        type="range"
        min="0"
        max={duration}
        step="0.1"
        value={currentTime}
        onChange={(e) => onTimeChange(parseFloat(e.target.value))}
        className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500 mb-4"
      />
      <div className="flex items-center justify-center gap-3">
        <button onClick={onReset} className="p-2 text-slate-400 hover:text-cyan-400 transition-colors">
          <SkipBack size={20} />
        </button>
        <button onClick={() => onSkip(-5)} className="p-2 text-slate-400 hover:text-cyan-400 transition-colors">
          <SkipBack size={24} />
        </button>
        <button
          onClick={onPlayToggle}
          className="p-3 bg-cyan-500/20 text-cyan-400 rounded-full hover:bg-cyan-500/30 transition-colors"
        >
          {isPlaying ? <PauseCircle size={32} /> : <PlayCircle size={32} />}
        </button>
        <button onClick={() => onSkip(5)} className="p-2 text-slate-400 hover:text-cyan-400 transition-colors">
          <SkipForward size={24} />
        </button>
        <div className="flex items-center gap-1 ml-4">
          <Gauge size={16} className="text-slate-400" />
          {[0.5, 1, 2, 4].map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              className={cn(
                'px-2 py-1 text-xs rounded transition-colors',
                speed === s ? 'bg-cyan-500/30 text-cyan-300' : 'text-slate-400 hover:text-white'
              )}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
