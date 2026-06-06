import { useState, useEffect } from 'react';
import { Camera, User, Shield, Scan, LogIn, History } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { mockUsers } from '@/utils/mockData';
import { UserRole, LoginLog } from '@/types';
import { cn } from '@/lib/utils';

const roleLabels: Record<UserRole, string> = {
  pilot: '飞行员',
  operator: '运营员',
  atc: '空管员',
  city: '城市管理',
  technician: '技术人员',
};

function LoginLogItem({ log }: { log: LoginLog }) {
  const user = mockUsers.find((u) => u.id === log.userId);
  return (
    <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
      <div className={cn('w-2 h-2 rounded-full', log.success ? 'bg-green-500' : 'bg-red-500')} />
      <div className="flex-1">
        <div className="text-sm text-slate-300">{user?.name || '未知用户'}</div>
        <div className="text-xs text-slate-500">
          {new Date(log.timestamp).toLocaleString('zh-CN')}
        </div>
      </div>
      <span
        className={cn(
          'text-xs px-2 py-0.5 rounded',
          log.success ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
        )}
      >
        {log.success ? '成功' : '失败'}
      </span>
    </div>
  );
}

export default function Login() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const { loginWithFace, loginLogs, isLoading } = useAuthStore();

  useEffect(() => {
    if (isScanning && scanProgress < 100) {
      const timer = setTimeout(() => {
        setScanProgress((prev) => Math.min(prev + 5, 100));
      }, 50);
      return () => clearTimeout(timer);
    }
    if (scanProgress >= 100) {
      handleLoginComplete();
    }
  }, [isScanning, scanProgress]);

  const handleScan = () => {
    setIsScanning(true);
    setScanProgress(0);
  };

  const handleLoginComplete = async () => {
    const success = await loginWithFace();
    if (!success) {
      setTimeout(() => {
        setIsScanning(false);
        setScanProgress(0);
      }, 1000);
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setIsScanning(false);
    setScanProgress(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>
      <div className="relative w-full max-w-6xl flex gap-8">
        <div className="flex-1 max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              低空飞行器管控系统
            </h1>
            <p className="text-slate-400">Low Altitude Aircraft Control System</p>
          </div>
          <div className="bg-slate-900/80 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-cyan-400 mb-6 flex items-center gap-2">
              <Shield size={20} />
              人脸识别登录
            </h2>
            <div className="mb-6">
              <label className="text-sm text-slate-400 mb-3 block">选择角色</label>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(roleLabels) as UserRole[]).map((role) => (
                  <button
                    key={role}
                    onClick={() => handleRoleSelect(role)}
                    className={cn(
                      'p-3 rounded-lg border transition-all text-left',
                      selectedRole === role
                        ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300'
                        : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                    )}
                  >
                    <User size={16} className="mb-1" />
                    <span className="text-sm">{roleLabels[role]}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-6">
              <label className="text-sm text-slate-400 mb-3 block">
                摄像头
              </label>
              <div className="relative aspect-video bg-slate-800 rounded-xl overflow-hidden border-2 border-cyan-500/30">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Camera size={48} className="text-slate-600" />
                </div>
                {isScanning && (
                  <>
                    <div className="absolute inset-0 border-2 border-cyan-400 rounded-lg m-4 animate-pulse" />
                    <div
                      className="absolute left-4 right-4 h-0.5 bg-cyan-400"
                      style={{ top: `${20 + (scanProgress / 100) * 60}%` }}
                    />
                  </>
                )}
                {selectedRole && !isScanning && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-32 h-32 border-2 border-dashed border-cyan-500/50 rounded-full" />
                  </div>
                )}
              </div>
              {isScanning && (
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span className="flex items-center gap-1">
                      <Scan size={12} className="animate-spin" />
                      扫描中...
                    </span>
                    <span>{scanProgress}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-100"
                      style={{ width: `${scanProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={handleScan}
              disabled={!selectedRole || isScanning || isLoading}
              className={cn(
                'w-full py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2',
                selectedRole && !isScanning && !isLoading
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-400 hover:to-blue-400'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              )}
            >
              <LogIn size={18} />
              {isLoading ? '识别中...' : isScanning ? '扫描中...' : '开始人脸识别'}
            </button>
          </div>
        </div>
        <div className="flex-1 max-w-md">
          <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/30 rounded-2xl p-6 h-full">
            <h3 className="text-lg font-semibold text-slate-300 mb-4 flex items-center gap-2">
              <History size={18} />
              登录日志
            </h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {loginLogs.length === 0 ? (
                <div className="text-center text-slate-500 py-8">暂无登录记录</div>
              ) : (
                loginLogs.slice(0, 10).map((log) => <LoginLogItem key={log.id} log={log} />)
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
