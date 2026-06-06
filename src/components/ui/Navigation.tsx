import { useState } from 'react';
import {
  Plane,
  LayoutDashboard,
  Route,
  FileCheck,
  BarChart3,
  History,
  Settings,
  LogOut,
  User,
  ChevronDown,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

const roleLabels: Record<UserRole, string> = {
  pilot: '飞行员',
  operator: '运营方',
  atc: '空管员',
  city: '城市管理',
  technician: '技术人员',
};

const menuItems = [
  { key: 'dashboard', label: '主控制台', icon: LayoutDashboard },
  { key: 'route', label: '航线规划', icon: Route },
  { key: 'approval', label: '审批管理', icon: FileCheck },
  { key: 'stats', label: '统计分析', icon: BarChart3 },
  { key: 'replay', label: '事故回放', icon: History },
  { key: 'settings', label: '系统设置', icon: Settings },
];

export default function Navigation() {
  const { currentUser, logout } = useAuthStore();
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <nav className="bg-slate-900/95 backdrop-blur-md border-b border-slate-700/50 sticky top-0 z-40">
      <div className="max-w-full mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
              <Plane size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">低空飞行调度系统</h1>
              <p className="text-xs text-slate-400">Low Altitude Flight Dispatch System</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {menuItems.map(item => (
              <button
                key={item.key}
                onClick={() => setActiveMenu(item.key)}
                className={cn(
                  'relative px-4 py-2 flex items-center gap-2 text-sm font-medium transition-all group',
                  activeMenu === item.key
                    ? 'text-cyan-400'
                    : 'text-slate-400 hover:text-white'
                )}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
                <span
                  className={cn(
                    'absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 transition-all duration-300',
                    activeMenu === item.key ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
                  )}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors"
              >
                {currentUser ? (
                  <>
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-8 h-8 rounded-full bg-slate-700"
                    />
                    <div className="text-left">
                      <p className="text-sm text-white font-medium">{currentUser.name}</p>
                      <p className="text-xs text-slate-400">
                        {roleLabels[currentUser.role]}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                    <User size={16} className="text-slate-400" />
                  </div>
                )}
                <ChevronDown size={16} className={cn(
                  'text-slate-400 transition-transform',
                  userMenuOpen && 'rotate-180'
                )} />
              </button>

              {userMenuOpen && currentUser && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-slate-800 border border-slate-700 rounded-xl shadow-xl overflow-hidden">
                  <div className="p-4 border-b border-slate-700/50">
                    <p className="text-sm text-slate-400">账号信息</p>
                    <p className="text-white font-medium">{currentUser.name}</p>
                    <p className="text-sm text-cyan-400">{currentUser.email}</p>
                    <p className="text-xs text-slate-500 font-mono mt-1">{currentUser.phone}</p>
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      setUserMenuOpen(false);
                    }}
                    className="w-full px-4 py-3 flex items-center gap-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut size={16} />
                    退出登录
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
