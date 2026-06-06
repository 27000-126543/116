import { CheckCircle } from 'lucide-react';
import { mockLandingPads, mockNoFlyZones } from '@/utils/mockData';

interface AirspaceMapProps {
  startPad: string;
  endPad: string;
  planned: boolean;
}

export default function AirspaceMap({ startPad, endPad, planned }: AirspaceMapProps) {
  const startPos = mockLandingPads.find((p) => p.id === startPad)?.position;
  const endPos = mockLandingPads.find((p) => p.id === endPad)?.position;

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-4 h-full">
      <h3 className="text-cyan-400 font-semibold mb-4">空域限制地图</h3>
      <div className="relative aspect-video bg-slate-950 rounded-lg overflow-hidden">
        <svg className="w-full h-full" viewBox="-80 -80 160 160">
          <defs>
            <pattern id="route-grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#1e293b" strokeWidth="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#route-grid)" />
          {mockNoFlyZones.map((zone) => (
            <circle
              key={zone.id}
              cx={zone.center.x}
              cy={zone.center.z}
              r={zone.radius}
              fill={zone.color}
              fillOpacity="0.2"
              stroke={zone.color}
              strokeWidth="0.5"
              strokeDasharray="2,2"
            />
          ))}
          {mockLandingPads.map((pad) => (
            <g key={pad.id}>
              <circle
                cx={pad.position.x}
                cy={pad.position.z}
                r="3"
                fill={
                  pad.id === startPad
                    ? '#22c55e'
                    : pad.id === endPad
                    ? '#ef4444'
                    : '#3b82f6'
                }
                opacity="0.8"
              />
              <text
                x={pad.position.x}
                y={pad.position.z + 6}
                fill="#94a3b8"
                fontSize="4"
                textAnchor="middle"
              >
                {pad.name.split('-')[0]}
              </text>
            </g>
          ))}
          {planned && startPos && endPos && (
            <path
              d={`M ${startPos.x} ${startPos.z} Q 0 -20 ${endPos.x} ${endPos.z}`}
              fill="none"
              stroke="#06b6d4"
              strokeWidth="1"
              strokeDasharray="4,2"
            />
          )}
        </svg>
        {planned && (
          <div className="absolute bottom-4 left-4 right-4 bg-green-500/10 border border-green-500/30 rounded-lg p-3 flex items-center gap-2">
            <CheckCircle size={16} className="text-green-400" />
            <span className="text-sm text-green-300">
              航线规划成功！预计飞行时间 12 分钟，距离 4.8 km
            </span>
          </div>
        )}
      </div>
      <div className="mt-4 flex gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          起飞点
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          降落点
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          可用起降坪
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/30 border border-red-500 border-dashed" />
          禁飞区
        </div>
      </div>
    </div>
  );
}
