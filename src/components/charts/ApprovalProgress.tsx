import { useEffect, useState } from 'react';
import { Approval, ApprovalStatus } from '@/types';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';

interface ApprovalProgressProps {
  approval: Approval;
}

const steps: { key: ApprovalStatus; label: string }[] = [
  { key: 'pending_operator', label: '运营方' },
  { key: 'pending_atc', label: '空管' },
  { key: 'pending_city', label: '城市管理' },
];

export default function ApprovalProgress({ approval }: ApprovalProgressProps) {
  const [progress, setProgress] = useState(0);

  const getStepIndex = (status: ApprovalStatus): number => {
    if (status === 'approved') return 3;
    if (status === 'rejected') return 0;
    return steps.findIndex((s) => s.key === status);
  };

  const currentStep = getStepIndex(approval.status);

  useEffect(() => {
    const target = (currentStep / 3) * 100;
    const timer = setTimeout(() => setProgress(target), 100);
    return () => clearTimeout(timer);
  }, [currentStep]);

  const getStepStatus = (index: number) => {
    if (approval.status === 'rejected') return 'rejected';
    if (index < currentStep) return 'completed';
    if (index === currentStep) return 'current';
    return 'pending';
  };

  const getApprovalData = (index: number) => {
    if (index === 0) return approval.operatorApproval;
    if (index === 1) return approval.atcApproval;
    return approval.cityApproval;
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-4">
      <h3 className="text-cyan-400 font-semibold mb-4">审批进度</h3>
      <div className="relative flex justify-center mb-6">
        <svg className="w-40 h-40" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke="#334155"
            strokeWidth="8"
          />
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke={approval.status === 'rejected' ? '#ef4444' : '#06b6d4'}
            strokeWidth="8"
            strokeDasharray={`${progress * 3.14}, 314`}
            strokeLinecap="round"
            transform="rotate(-90 60 60)"
            className="transition-all duration-1000 ease-out"
          />
          <text
            x="60"
            y="55"
            textAnchor="middle"
            fill={approval.status === 'rejected' ? '#ef4444' : '#06b6d4'}
            fontSize="24"
            fontWeight="bold"
          >
            {Math.round(progress)}%
          </text>
          <text
            x="60"
            y="75"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="12"
          >
            {approval.status === 'approved'
              ? '已通过'
              : approval.status === 'rejected'
              ? '已拒绝'
              : '审批中'}
          </text>
        </svg>
      </div>
      <div className="space-y-3">
        {steps.map((step, index) => {
          const status = getStepStatus(index);
          const data = getApprovalData(index);
          return (
            <div
              key={step.key}
              className={`flex items-center gap-3 p-2 rounded-lg transition-all duration-300 ${
                status === 'current' ? 'bg-cyan-500/10 border border-cyan-500/30' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  status === 'completed'
                    ? 'bg-green-500/20 text-green-400'
                    : status === 'current'
                    ? 'bg-cyan-500/20 text-cyan-400 animate-pulse'
                    : status === 'rejected'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-slate-700 text-slate-500'
                }`}
              >
                {status === 'completed' ? (
                  <CheckCircle2 size={16} />
                ) : status === 'rejected' ? (
                  <XCircle size={16} />
                ) : status === 'current' ? (
                  <Clock size={16} />
                ) : (
                  <span className="text-sm">{index + 1}</span>
                )}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <span
                    className={`text-sm font-medium ${
                      status === 'completed'
                        ? 'text-green-400'
                        : status === 'current'
                        ? 'text-cyan-400'
                        : status === 'rejected'
                        ? 'text-red-400'
                        : 'text-slate-500'
                    }`}
                  >
                    {step.label}
                  </span>
                  {data && (
                    <span className="text-xs text-slate-500">
                      {formatTime(data.time)}
                    </span>
                  )}
                </div>
                {data && (
                  <p className="text-xs text-slate-400 mt-0.5 truncate">
                    {data.comment}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
