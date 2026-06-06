import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plane, Zap, AlertTriangle } from 'lucide-react';
import { useAircraftStore } from '@/store/useAircraftStore';
import { cn } from '@/lib/utils';
import { AircraftStatus } from '@/types';

const statusColors: Record<AircraftStatus, string> = {
  idle: 'bg-slate-400',
  flying: 'bg-green-500',
  charging: 'bg-yellow-500',
  landing: 'bg-blue-500',
  emergency: 'bg-red-500 animate-pulse',
  returning: 'bg-purple-500',
};

const statusLabels: Record<AircraftStatus, string> = {
  idle: '待命',
  flying: '飞行中',
  charging: '充电中',
  landing: '降落中',
  emergency: '紧急',
  returning: '返航',
};

interface SidebarProps {
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

export default function Sidebar({ selectedId, onSelect }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { aircraft } = useAircraftStore();

  return (
    <div
      className={cn(
        'relative h-full bg-slate-900/90 backdrop-blur-md border-r border-cyan-500/30 transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="p-3 border-b border-cyan-500/20 flex items-center justify-between">
        {!collapsed && (
          <h2 className="text-cyan-400 font-semibold text-sm">飞行器列表</h2>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-cyan-400 transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <div className="overflow-y-auto h-[calc(100%-52px)]">
        {aircraft.map((ac) => (
          <div
            key={ac.id}
            onClick={() => onSelect?.(ac.id)}
            className={cn(
              'p-3 border-b border-slate-800/50 cursor-pointer transition-all duration-200',
              selectedId === ac.id
                ? 'bg-cyan-500/10 border-l-2 border-l-cyan-500'
                : 'hover:bg-slate-800/50 border-l-2 border-l-transparent'
            )}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <div
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center',
                    selectedId === ac.id ? 'bg-cyan-500/20' : 'bg-slate-800'
                  )}
                >
                  <Plane
                    size={16}
                    className={cn(
                      'transition-transform',
                      ac.status === 'flying' && 'animate-bounce',
                      selectedId === ac.id ? 'text-cyan-400' : 'text-slate-400'
                    )}
                  />
                </div>
                <div
                  className={cn(
                    'absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-slate-900',
                    statusColors[ac.status]
                  )}
                />
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'text-sm font-medium truncate',
                        selectedId === ac.id ? 'text-cyan-400' : 'text-slate-300'
                      )}
                    >
                      {ac.number}
                    </span>
                    {ac.status === 'emergency' && (
                      <AlertTriangle size={14} className="text-red-500 flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-slate-500">
                      {statusLabels[ac.status]}
                    </span>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Zap size={10} />
                      {ac.battery}%
                    </div>
                  </div>
                  <div className="mt-1.5 h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-500',
                        ac.battery > 50
                          ? 'bg-green-500'
                          : ac.battery > 20
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      )}
                      style={{ width: `${ac.battery}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
