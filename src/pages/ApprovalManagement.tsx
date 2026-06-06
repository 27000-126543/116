import { useState } from 'react';
import {
  FileCheck,
  Search,
  Filter,
  Clock,
  CheckCircle,
  XCircle,
  User,
} from 'lucide-react';
import { mockApprovals, mockFlightTasks, mockUsers } from '@/utils/mockData';
import { ApprovalStatus } from '@/types';
import { cn } from '@/lib/utils';

const statusLabels: Record<ApprovalStatus, string> = {
  pending_operator: '待运营方审批',
  pending_atc: '待空管审批',
  pending_city: '待城市管理审批',
  approved: '已通过',
  rejected: '已拒绝',
};

const statusColors: Record<ApprovalStatus, string> = {
  pending_operator: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  pending_atc: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  pending_city: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  approved: 'bg-green-500/20 text-green-400 border-green-500/30',
  rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function ApprovalManagement() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApprovalStatus | 'all'>('all');

  const filtered = mockApprovals.filter((app) => {
    const task = mockFlightTasks.find((t) => t.id === app.flightTaskId);
    if (statusFilter !== 'all' && app.status !== statusFilter) return false;
    if (search && !task?.aircraftId.includes(search)) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <h1 className="text-2xl font-bold text-cyan-400 mb-6 flex items-center gap-2">
        <FileCheck size={24} />
        审批管理
      </h1>
      <div className="bg-slate-900/80 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-4 mb-6">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索飞行器ID..."
              className="w-full bg-slate-800 text-slate-200 rounded-lg pl-10 pr-4 py-2 border border-slate-700 focus:border-cyan-500 outline-none placeholder-slate-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ApprovalStatus | 'all')}
              className="bg-slate-800 text-slate-200 rounded-lg px-3 py-2 border border-slate-700 focus:border-cyan-500 outline-none"
            >
              <option value="all">全部状态</option>
              {(Object.keys(statusLabels) as ApprovalStatus[]).map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((approval) => {
          const task = mockFlightTasks.find((t) => t.id === approval.flightTaskId);
          const operator = mockUsers.find((u) => u.id === task?.operatorId);
          return (
            <div
              key={approval.id}
              className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-5 hover:border-cyan-500/30 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-slate-200 font-semibold">{approval.id}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    提交时间: {new Date(approval.submittedAt).toLocaleString('zh-CN')}
                  </p>
                </div>
                <span
                  className={cn(
                    'px-3 py-1 rounded-full text-xs font-medium border',
                    statusColors[approval.status]
                  )}
                >
                  {statusLabels[approval.status]}
                </span>
              </div>

              {task && (
                <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <div className="text-slate-400 text-xs mb-1">飞行器</div>
                    <div className="text-slate-200">{task.aircraftId}</div>
                  </div>
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <div className="text-slate-400 text-xs mb-1">优先级</div>
                    <div className="text-cyan-400">P{task.priority}</div>
                  </div>
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <div className="text-slate-400 text-xs mb-1">载荷</div>
                    <div className="text-slate-200">{task.payload.type}</div>
                  </div>
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <div className="text-slate-400 text-xs mb-1">重量</div>
                    <div className="text-slate-200">{task.payload.weight} kg</div>
                  </div>
                </div>
              )}

              {operator && (
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <User size={14} />
                  <span>申请人: {operator.name}</span>
                </div>
              )}

              <div className="flex gap-2 mt-4">
                {(approval.status === 'pending_operator' ||
                  approval.status === 'pending_atc' ||
                  approval.status === 'pending_city') && (
                  <>
                    <button className="flex-1 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors flex items-center justify-center gap-1 text-sm">
                      <CheckCircle size={14} />
                      通过
                    </button>
                    <button className="flex-1 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors flex items-center justify-center gap-1 text-sm">
                      <XCircle size={14} />
                      拒绝
                    </button>
                  </>
                )}
                {approval.status === 'approved' && (
                  <div className="flex-1 py-2 bg-green-500/10 text-green-400 rounded-lg flex items-center justify-center gap-1 text-sm">
                    <CheckCircle size={14} />
                    已通过审批
                  </div>
                )}
                {approval.status === 'rejected' && (
                  <div className="flex-1 py-2 bg-red-500/10 text-red-400 rounded-lg flex items-center justify-center gap-1 text-sm">
                    <XCircle size={14} />
                    已拒绝
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center text-slate-500 py-16">
          <Clock size={48} className="mx-auto mb-3 opacity-30" />
          <p>暂无审批记录</p>
        </div>
      )}
    </div>
  );
}
