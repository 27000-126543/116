import { useState } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { TrendingUp, BarChart3 } from 'lucide-react';
import { mockStatistics } from '@/utils/mockData';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

type ChartType = 'line' | 'bar';
type MetricType = 'flights' | 'distance' | 'delay';

export default function StatisticsChart() {
  const [chartType, setChartType] = useState<ChartType>('line');
  const [metric, setMetric] = useState<MetricType>('flights');

  const labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  const lineData = {
    labels,
    datasets: [
      {
        label: metric === 'flights' ? '航班数' : metric === 'distance' ? '飞行距离(km)' : '平均延误(min)',
        data: [45, 52, 48, 61, 55, 38, 42],
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: '#0f172a',
        pointBorderWidth: 2,
        pointRadius: 4,
      },
      {
        label: '同比上周',
        data: [38, 45, 42, 53, 48, 35, 38],
        borderColor: '#6366f1',
        backgroundColor: 'transparent',
        tension: 0.4,
        borderDash: [5, 5],
        pointBackgroundColor: '#6366f1',
        pointBorderColor: '#0f172a',
        pointBorderWidth: 2,
        pointRadius: 3,
      },
    ],
  };

  const barData = {
    labels: mockStatistics.routeStats.map((r) => r.route),
    datasets: [
      {
        label: '航班量',
        data: mockStatistics.routeStats.map((r) => r.flights),
        backgroundColor: 'rgba(6, 182, 212, 0.7)',
        borderColor: '#06b6d4',
        borderWidth: 1,
        borderRadius: 4,
      },
      {
        label: '故障数',
        data: mockStatistics.routeStats.map((r) => r.faults),
        backgroundColor: 'rgba(239, 68, 68, 0.7)',
        borderColor: '#ef4444',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#9ca3af', font: { size: 11 } },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.1)' },
        ticks: { color: '#9ca3af' },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.1)' },
        ticks: { color: '#9ca3af' },
      },
    },
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-4 h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-cyan-400 font-semibold flex items-center gap-2">
          {chartType === 'line' ? <TrendingUp size={16} /> : <BarChart3 size={16} />}
          数据统计
        </h3>
        <div className="flex gap-2">
          <div className="flex bg-slate-800 rounded p-0.5">
            <button
              onClick={() => setChartType('line')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                chartType === 'line' ? 'bg-cyan-500/30 text-cyan-300' : 'text-slate-400 hover:text-white'
              }`}
            >
              折线
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                chartType === 'bar' ? 'bg-cyan-500/30 text-cyan-300' : 'text-slate-400 hover:text-white'
              }`}
            >
              柱状
            </button>
          </div>
          {chartType === 'line' && (
            <select
              value={metric}
              onChange={(e) => setMetric(e.target.value as MetricType)}
              className="bg-slate-800 text-slate-300 text-xs rounded px-2 py-1 border border-slate-700 focus:border-cyan-500 outline-none"
            >
              <option value="flights">航班数</option>
              <option value="distance">飞行距离</option>
              <option value="delay">平均延误</option>
            </select>
          )}
        </div>
      </div>
      <div className="h-64">
        {chartType === 'line' ? (
          <Line data={lineData} options={chartOptions} />
        ) : (
          <Bar data={barData} options={chartOptions} />
        )}
      </div>
    </div>
  );
}
