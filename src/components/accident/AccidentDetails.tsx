import { FileText } from 'lucide-react';
import { mockAccidentRecords, mockAircraft } from '@/utils/mockData';

const typeLabels: Record<string, string> = {
  collision: '碰撞事故',
  emergency_landing: '紧急降落',
  system_fault: '系统故障',
  weather_incident: '天气事件',
};

interface AccidentDetailsProps {
  selectedId: string;
}

export default function AccidentDetails({ selectedId }: AccidentDetailsProps) {
  const selected = mockAccidentRecords.find((a) => a.id === selectedId);
  const aircraft = selected?.aircraftIds
    .map((id) => mockAircraft.find((ac) => ac.id === id))
    .filter(Boolean);

  if (!selected) return null;

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-slate-200 font-semibold">事故详情</h3>
        <button className="flex items-center gap-1 text-cyan-400 text-sm hover:text-cyan-300 transition-colors">
          <FileText size={14} />
          生成报告
        </button>
      </div>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-slate-400">类型: </span>
          <span className="text-red-400">{typeLabels[selected.type]}</span>
        </div>
        <div>
          <span className="text-slate-400">时间: </span>
          <span className="text-slate-200">
            {new Date(selected.timestamp).toLocaleString('zh-CN')}
          </span>
        </div>
        <div className="col-span-2">
          <span className="text-slate-400">描述: </span>
          <span className="text-slate-200">{selected.description}</span>
        </div>
        <div className="col-span-2">
          <span className="text-slate-400">涉及: </span>
          <span className="text-slate-200">
            {aircraft?.map((a) => a?.number).join(', ')}
          </span>
        </div>
      </div>
    </div>
  );
}
