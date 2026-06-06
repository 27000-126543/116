import { useState } from 'react';
import { Clock, Package, Check, X, User, Calendar, Flag, Plane } from 'lucide-react';
import { useApprovalStore } from '@/store/useApprovalStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useAircraftStore } from '@/store/useAircraftStore';
import { cn } from '@/lib/utils';
import type { Approval, FlightTask, UserRole } from '@/types';

const approvalSteps: { key: UserRole | 'operator'; label: string }[] = [
  { key: 'operator', label: '运营方' },
  { key: 'atc', label: '空管' },
  { key: 'city', label: '城市管理' },
];

const statusConfig: Record<string, { color: string; bgColor: string; label: string }> = {
  pending_operator: { color: 'text-yellow-400', bgColor: 'bg-yellow-400', label: '待运营方审批' },
  pending_atc: { color: 'text-blue-400', bgColor: 'bg-blue-400', label: '待空管审批' },
  pending_city: { color: 'text-purple-400', bgColor: 'bg-purple-400', label: '待城市审批' },
  approved: { color: 'text-green-400', bgColor: 'bg-green-400', label: '已批准' },
  rejected: { color: 'text-red-400', bgColor: 'bg-red-400', label: '已驳回' },
};

const priorityColors: Record<number, string> = {
  1: 'text-red-400',
  2: 'text-yellow-400',
  3: 'text-blue-400',
};

interface ApprovalCardProps {
  task: FlightTask;
  approval: Approval;
}

export default function ApprovalCard({ task, approval }: ApprovalCardProps) {
  const [comment, setComment] = useState('');
  const { approve, reject } = useApprovalStore();
  const { currentUser } = useAuthStore();
  const { aircraft } = useAircraftStore();

  const taskAircraft = aircraft.find(a => a.id === task.aircraftId);
  const status = statusConfig[approval.status];
  const overallProgress = [approval.operatorApproval, approval.atcApproval, approval.cityApproval].filter(Boolean).length;

  const canApprove = () => {
    if (!currentUser) return false;
    if (approval.status === 'approved' || approval.status === 'rejected') return false;
    const roleMap: Record<string, string> = {
      operator: 'pending_operator',
      atc: 'pending_atc',
      city: 'pending_city',
    };
    return roleMap[currentUser.role] === approval.status;
  };

  const handleApprove = () => {
    if (!currentUser) return;
    const type = currentUser.role as 'operator' | 'atc' | 'city';
    approve(approval.id, type, comment || '同意执行');
    setComment('');
  };

  const handleReject = () => {
    if (!currentUser) return;
    const type = currentUser.role as 'operator' | 'atc' | 'city';
    reject(approval.id, type, comment || '驳回申请');
    setComment('');
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-sm border border-slate-700/50 rounded-xl overflow-hidden hover:border-cyan-500/30 transition-all">
      <div className="p-4 border-b border-slate-700/50">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Plane size={18} className="text-cyan-400" />
              <h3 className="text-white font-semibold">{taskAircraft?.number || '未知飞行器'}</h3>
            </div>
            <p className="text-slate-400 text-sm mt-1">任务ID: {task.id}</p>
          </div>
          <div className="flex items-center gap-2">
            <Flag size={14} className={priorityColors[task.priority]} />
            <span className={cn('text-sm font-medium', priorityColors[task.priority])}>
              P{task.priority}
            </span>
            <span className={cn('px-2 py-1 rounded text-xs font-medium', status.bgColor + '/20', status.color)}>
              {status.label}
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center gap-3 text-sm">
          <User size={14} className="text-slate-400" />
          <span className="text-slate-400">提交时间</span>
          <span className="text-white font-mono ml-auto">
            {new Date(approval.submittedAt).toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <Calendar size={14} className="text-slate-400" />
          <span className="text-slate-400">预计时间</span>
          <span className="text-white font-mono ml-auto">
            {new Date(task.estimatedStartTime).toLocaleTimeString()} - {new Date(task.estimatedEndTime).toLocaleTimeString()}
          </span>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <Package size={14} className="text-slate-400" />
          <span className="text-slate-400">载荷</span>
          <span className="text-white ml-auto">
            {task.payload.type} ({task.payload.weight}kg)
          </span>
        </div>

        <div className="pt-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400 flex items-center gap-2">
              <Clock size={14} /> 审批进度
            </span>
            <span className="text-sm text-cyan-400 font-mono">{overallProgress}/3</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 rounded-full transition-all duration-500"
              style={{ width: `${(overallProgress / 3) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            {approvalSteps.map((step, index) => {
              const stepApproval = step.key === 'operator' ? approval.operatorApproval :
                                   step.key === 'atc' ? approval.atcApproval : approval.cityApproval;
              return (
                <div key={step.key} className="flex flex-col items-center">
                  <div className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs',
                    stepApproval ? 'bg-green-500 text-white' :
                    index < overallProgress ? 'bg-green-500 text-white' : 'bg-slate-700 text-slate-400'
                  )}>
                    {stepApproval ? <Check size={12} /> : index + 1}
                  </div>
                  <span className="text-xs text-slate-400 mt-1">{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {canApprove() && (
          <div className="pt-4 border-t border-slate-700/50 space-y-3">
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="输入审批意见..."
              className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-none"
              rows={2}
            />
            <div className="flex gap-3">
              <button
                onClick={handleApprove}
                className="flex-1 flex items-center justify-center gap-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 py-2 rounded-lg border border-green-500/30 transition-all"
              >
                <Check size={16} /> 批准
              </button>
              <button
                onClick={handleReject}
                className="flex-1 flex items-center justify-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 py-2 rounded-lg border border-red-500/30 transition-all"
              >
                <X size={16} /> 驳回
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
