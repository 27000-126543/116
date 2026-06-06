import { Shield } from 'lucide-react';
import { UserRole } from '@/types';

const roleLabels: Record<UserRole, string> = {
  pilot: '飞行员',
  operator: '运营员',
  atc: '空管员',
  city: '城市管理',
  technician: '技术人员',
};

const rolePermissions: Record<UserRole, string[]> = {
  pilot: ['查看飞行器', '执行飞行任务'],
  operator: ['航线规划', '任务调度', '审批申请'],
  atc: ['空域管理', '冲突处理', '二级审批'],
  city: ['城市规划', '禁飞区设置', '三级审批'],
  technician: ['设备维护', '工单处理', '系统监控'],
};

export default function RoleConfig() {
  return (
    <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-4">
      <h3 className="text-cyan-400 font-semibold mb-4 flex items-center gap-2">
        <Shield size={16} />
        角色配置
      </h3>
      <div className="grid grid-cols-2 gap-4">
        {(Object.keys(roleLabels) as UserRole[]).map((role) => (
          <div
            key={role}
            className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50"
          >
            <h4 className="text-slate-200 font-medium mb-2">{roleLabels[role]}</h4>
            <div className="space-y-1">
              {rolePermissions[role].map((perm, i) => (
                <div key={i} className="text-xs text-slate-400 flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                  {perm}
                </div>
              ))}
            </div>
            <button className="mt-3 text-xs text-cyan-400 hover:text-cyan-300">
              编辑权限
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
