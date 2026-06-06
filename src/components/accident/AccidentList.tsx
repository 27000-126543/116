import { AlertTriangle } from 'lucide-react';
import { mockAccidentRecords } from '@/utils/mockData';
import { cn } from '@/lib/utils';

const typeLabels: Record<string, string> = {
  collision: '碰撞事故',
  emergency_landing: '紧急降落',
  system_fault: '系统故障',
  weather_incident: '天气事件',
};

interface AccidentListProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function AccidentList({ selectedId, onSelect }: AccidentListProps) {
  return (
    <div className="bg-slate-900/80 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-4">
      <h3 className="text-cyan-400 font-semibold mb-4">事故列表</h3>
      <div className="space-y-2 max-h-[500px] overflow-y-auto">
        {mockAccidentRecords.map((acc) => (
          <div
            key={acc.id}
            onClick={() => onSelect(acc.id)}
            className={cn(
              'p-3 rounded-lg cursor-pointer transition-all border',
              selectedId === acc.id
                ? 'bg-cyan-500/10 border-cyan-500/50'
                : 'bg-slate-800/50 border-transparent hover:border-slate-600'
            )}
          >
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle size={14} className="text-red-400" />
              <span className="text-sm font-medium text-slate-200">
                {typeLabels[acc.type]}
              </span>
            </div>
            <p className="text-xs text-slate-400 line-clamp-2">{acc.description}</p>
            <p className="text-xs text-slate-500 mt-1">
              {new Date(acc.timestamp).toLocaleString('zh-CN')}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
