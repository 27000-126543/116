import { Lock } from 'lucide-react';
import { UserRole } from '@/types';
import { cn } from '@/lib/utils';

const roleLabels: Record<UserRole, string> = {
  pilot: '飞行员',
  operator: '运营员',
  atc: '空管员',
  city: '城市管理',
  technician: '技术人员',
};

const features = ['查看飞行器', '航线规划', '任务调度', '审批管理', '数据统计', '系统设置'];

export default function PermissionMatrix() {
  return (
    <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-4">
      <h3 className="text-cyan-400 font-semibold mb-4 flex items-center gap-2">
        <Lock size={16} />
        权限矩阵
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-slate-400 text-sm border-b border-slate-700">
              <th className="pb-3 font-medium">功能</th>
              {(Object.keys(roleLabels) as UserRole[]).map((role) => (
                <th key={role} className="pb-3 font-medium text-center">
                  {roleLabels[role]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {features.map((func, i) => (
              <tr key={func} className="text-sm border-b border-slate-800/50">
                <td className="py-3 text-slate-300">{func}</td>
                {(Object.keys(roleLabels) as UserRole[]).map((role, j) => (
                  <td key={role} className="py-3 text-center">
                    <div
                      className={cn(
                        'w-5 h-5 rounded mx-auto flex items-center justify-center',
                        (i + j) % 2 === 0 || i >= 4
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-slate-700/50 text-slate-500'
                      )}
                    >
                      {(i + j) % 2 === 0 || i >= 4 ? '✓' : '✗'}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
