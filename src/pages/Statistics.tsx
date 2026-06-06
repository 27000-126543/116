import { useState } from 'react';
import { BarChart3, Calendar, Download, TrendingUp, Users, Plane, AlertTriangle, Zap } from 'lucide-react';
import StatisticsChart from '@/components/charts/StatisticsChart';
import Heatmap from '@/components/charts/Heatmap';
import { mockStatistics } from '@/utils/mockData';
import { exportAirspaceStatistics } from '@/utils/excelExporter';
import { cn } from '@/lib/utils';

export default function Statistics() {
  const [dateRange, setDateRange] = useState('week');

  const stats = [
    { label: '总航班数', value: mockStatistics.totalFlights, icon: Plane, color: 'text-cyan-400', bg: 'bg-cyan-500/20' },
    { label: '完成航班', value: mockStatistics.completedFlights, icon: TrendingUp, color: 'text-green-400', bg: 'bg-green-500/20' },
    { label: '取消航班', value: mockStatistics.cancelledFlights, icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
    { label: '紧急降落', value: mockStatistics.emergencyLandings, icon: Zap, color: 'text-red-400', bg: 'bg-red-500/20' },
  ];

  const handleExport = () => {
    const now = Date.now();
    exportAirspaceStatistics(now - 7 * 24 * 60 * 60 * 1000, now, mockStatistics);
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-cyan-400 flex items-center gap-2">
          <BarChart3 size={24} />
          统计分析
        </h1>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-2">
            <Calendar size={16} className="text-slate-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-transparent text-slate-200 outline-none text-sm"
            >
              <option value="week">本周</option>
              <option value="month">本月</option>
              <option value="quarter">本季度</option>
              <option value="year">本年</option>
            </select>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 bg-cyan-500/20 text-cyan-400 px-4 py-2 rounded-lg hover:bg-cyan-500/30 transition-colors border border-cyan-500/30"
          >
            <Download size={16} />
            <span className="text-sm">导出Excel</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-4 hover:border-cyan-500/30 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">{stat.label}</p>
                <p className={cn('text-2xl font-bold mt-1', stat.color)}>{stat.value}</p>
              </div>
              <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center', stat.bg)}>
                <stat.icon size={24} className={stat.color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="h-96">
          <StatisticsChart />
        </div>
        <div className="h-96">
          <Heatmap />
        </div>
      </div>

      <div className="mt-6 bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-4">
        <h3 className="text-cyan-400 font-semibold mb-4 flex items-center gap-2">
          <Users size={16} />
          航线统计
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-slate-400 text-sm border-b border-slate-700">
                <th className="pb-3 font-medium">航线</th>
                <th className="pb-3 font-medium text-center">航班数</th>
                <th className="pb-3 font-medium text-center">故障数</th>
                <th className="pb-3 font-medium text-center">平均延误(min)</th>
                <th className="pb-3 font-medium text-center">准点率</th>
              </tr>
            </thead>
            <tbody>
              {mockStatistics.routeStats.map((route, index) => (
                <tr key={index} className="text-slate-300 text-sm border-b border-slate-800/50">
                  <td className="py-3">{route.route}</td>
                  <td className="py-3 text-center">{route.flights}</td>
                  <td className="py-3 text-center">
                    <span className={route.faults > 0 ? 'text-red-400' : 'text-green-400'}>
                      {route.faults}
                    </span>
                  </td>
                  <td className="py-3 text-center">{route.avgDelay}</td>
                  <td className="py-3 text-center">
                    <span className="text-green-400">
                      {(100 - (route.faults / route.flights) * 100).toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
