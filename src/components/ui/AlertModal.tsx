import { useEffect, useState } from 'react';
import { AlertTriangle, Clock, Lightbulb, Check, X } from 'lucide-react';
import { useAircraftStore } from '@/store/useAircraftStore';
import { cn } from '@/lib/utils';
import type { CollisionAlert } from '@/types';

interface AlertModalProps {
  alert: CollisionAlert;
  onConfirm: () => void;
  onIgnore: () => void;
}

export default function AlertModal({ alert, onConfirm, onIgnore }: AlertModalProps) {
  const { aircraft } = useAircraftStore();
  const [countdown, setCountdown] = useState(60);

  const aircraft1 = aircraft.find(a => a.id === alert.aircraftId1);
  const aircraft2 = aircraft.find(a => a.id === alert.aircraftId2);

  useEffect(() => {
    if (countdown <= 0) {
      onIgnore();
      return;
    }
    const timer = setInterval(() => {
      setCountdown(c => c - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown, onIgnore]);

  const formatTime = (ms: number) => {
    const seconds = Math.max(0, Math.floor((ms - Date.now()) / 1000));
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div
        className={cn(
          'relative w-96 bg-slate-900 border-2 rounded-2xl overflow-hidden shadow-2xl',
          'border-red-500 shadow-red-500/30',
          'animate-pulse'
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-red-500/10 to-transparent pointer-events-none" />
        
        <div className="absolute top-0 left-0 right-0 h-1 bg-red-500">
          <div
            className="h-full bg-red-300 transition-all duration-1000"
            style={{ width: `${(countdown / 60) * 100}%` }}
          />
        </div>

        <div className="p-6 relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center animate-bounce">
              <AlertTriangle size={24} className="text-red-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-red-400">碰撞告警</h2>
              <p className="text-red-300/70 text-sm">高概率碰撞风险</p>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-4 mb-4 border border-red-500/30">
            <div className="flex items-center justify-between mb-4">
              <div className="text-center">
                <div className="text-white font-mono text-lg">{aircraft1?.number || alert.aircraftId1}</div>
                <div className="text-slate-400 text-xs">飞行器 1</div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-12 h-0.5 bg-red-500" />
                <AlertTriangle size={16} className="text-red-500" />
                <div className="w-12 h-0.5 bg-red-500" />
              </div>
              <div className="text-center">
                <div className="text-white font-mono text-lg">{aircraft2?.number || alert.aircraftId2}</div>
                <div className="text-slate-400 text-xs">飞行器 2</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">冲突概率</span>
                <span className="text-red-400 font-mono font-bold text-lg">
                  {Math.round(alert.probability * 100)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1">
                  <Clock size={14} /> 预计碰撞
                </span>
                <span className="text-yellow-400 font-mono font-bold">
                  {formatTime(alert.estimatedTime)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/30 rounded-xl p-4 mb-6 border border-slate-700/50">
            <h3 className="text-cyan-400 font-medium mb-2 flex items-center gap-2">
              <Lightbulb size={16} /> 优化建议
            </h3>
            <p className="text-slate-300 text-sm">{alert.suggestion}</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onConfirm}
              className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-medium transition-all"
            >
              <Check size={18} /> 确认并执行
            </button>
            <button
              onClick={onIgnore}
              className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-xl font-medium transition-all"
            >
              <X size={18} /> 忽略 ({countdown}s)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function useAlertModal() {
  const { collisionAlerts, resolveCollisionAlert } = useAircraftStore();
  const [visibleAlert, setVisibleAlert] = useState<CollisionAlert | null>(null);

  useEffect(() => {
    const highRiskAlert = collisionAlerts.find(
      alert => !alert.resolved && alert.probability > 0.8
    );
    if (highRiskAlert && !visibleAlert) {
      setVisibleAlert(highRiskAlert);
    }
  }, [collisionAlerts, visibleAlert]);

  const handleConfirm = () => {
    if (visibleAlert) {
      resolveCollisionAlert(visibleAlert.id);
      setVisibleAlert(null);
    }
  };

  const handleIgnore = () => {
    setVisibleAlert(null);
  };

  return {
    visibleAlert,
    AlertModalComponent: visibleAlert ? (
      <AlertModal
        alert={visibleAlert}
        onConfirm={handleConfirm}
        onIgnore={handleIgnore}
      />
    ) : null,
  };
}
