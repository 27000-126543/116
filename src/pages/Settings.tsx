import { useState } from 'react';
import { Settings as SettingsIcon, Users, Shield, SlidersHorizontal, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import UserManagement from '@/components/settings/UserManagement';
import RoleConfig from '@/components/settings/RoleConfig';
import ThresholdSettings from '@/components/settings/ThresholdSettings';
import PermissionMatrix from '@/components/settings/PermissionMatrix';

type TabType = 'users' | 'roles' | 'thresholds' | 'permissions';

export default function Settings() {
  const [activeTab, setActiveTab] = useState<TabType>('users');

  const tabs = [
    { id: 'users' as TabType, label: '用户管理', icon: Users },
    { id: 'roles' as TabType, label: '角色配置', icon: Shield },
    { id: 'thresholds' as TabType, label: '阈值参数', icon: SlidersHorizontal },
    { id: 'permissions' as TabType, label: '权限管理', icon: Lock },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'users':
        return <UserManagement />;
      case 'roles':
        return <RoleConfig />;
      case 'thresholds':
        return <ThresholdSettings />;
      case 'permissions':
        return <PermissionMatrix />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <h1 className="text-2xl font-bold text-cyan-400 mb-6 flex items-center gap-2">
        <SettingsIcon size={24} />
        系统设置
      </h1>
      <div className="flex gap-6">
        <div className="w-56">
          <div className="bg-slate-900/80 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors',
                  activeTab === tab.id
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                )}
              >
                <tab.icon size={18} />
                <span className="text-sm">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1">{renderContent()}</div>
      </div>
    </div>
  );
}
