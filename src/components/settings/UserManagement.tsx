import { Users, Plus, Edit2, Trash2 } from 'lucide-react';
import { mockUsers } from '@/utils/mockData';
import { UserRole } from '@/types';

const roleLabels: Record<UserRole, string> = {
  pilot: '飞行员',
  operator: '运营员',
  atc: '空管员',
  city: '城市管理',
  technician: '技术人员',
};

export default function UserManagement() {
  return (
    <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-cyan-400 font-semibold flex items-center gap-2">
          <Users size={16} />
          用户列表
        </h3>
        <button className="flex items-center gap-1 text-sm bg-cyan-500/20 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/30 transition-colors">
          <Plus size={14} />
          添加用户
        </button>
      </div>
      <div className="space-y-2">
        {mockUsers.map((user) => (
          <div
            key={user.id}
            className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
            <div className="flex-1">
              <div className="text-slate-200 font-medium">{user.name}</div>
              <div className="text-xs text-slate-400">
                {roleLabels[user.role]} · {user.email}
              </div>
            </div>
            <div className="flex gap-2">
              <button className="p-2 text-slate-400 hover:text-cyan-400 transition-colors">
                <Edit2 size={14} />
              </button>
              <button className="p-2 text-slate-400 hover:text-red-400 transition-colors">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
