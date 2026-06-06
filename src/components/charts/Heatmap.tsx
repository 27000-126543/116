import { useMemo } from 'react';
import { generateAirspaceDensity } from '@/utils/mockData';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Heatmap() {
  const gridSize = 11;

  const dataMatrix = useMemo(() => {
    const densityData = generateAirspaceDensity();
    const matrix: number[][] = [];
    for (let x = 0; x < gridSize; x++) {
      matrix[x] = [];
      for (let z = 0; z < gridSize; z++) {
        const slice = densityData.filter(
          (_, i) => i % gridSize === z && Math.floor(i / gridSize) % gridSize === x
        );
        matrix[x][z] = slice.reduce((sum, d) => sum + d.count, 0);
      }
    }
    return matrix;
  }, []);

  const maxValue = useMemo(() => {
    return Math.max(...dataMatrix.flat(), 1);
  }, [dataMatrix]);

  const getColor = (value: number) => {
    const alpha = Math.min(value / maxValue, 1);
    return `rgba(0, 255, 255, ${alpha * 0.8})`;
  };

  const labels = Array.from({ length: gridSize }, (_, i) => `${(i - 5) * 15}`);

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-4 h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-cyan-400 font-semibold flex items-center gap-2">
          <Clock size={16} />
          空域密度热力图
        </h3>
        <div className="flex gap-1">
          {['00:00', '06:00', '12:00', '18:00'].map((t, i) => (
            <button
              key={t}
              className={cn(
                'px-2 py-1 text-xs rounded transition-colors',
                i === 2 ? 'bg-cyan-500/30 text-cyan-300' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="relative h-64">
        <div className="flex h-full">
          <div className="flex flex-col justify-between pr-2 text-xs text-slate-500">
            {labels.slice(0, 6).map((label, i) => (
              <div key={i} className="h-0 flex items-center justify-end">
                {labels[labels.length - 1 - i * 2]}
              </div>
            ))}
          </div>
          <div className="flex-1 flex flex-col">
            <div className="flex-1 grid gap-0.5" style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}>
              {dataMatrix.map((row, x) =>
                row.map((value, z) => (
                  <div
                    key={`${x}-${z}`}
                    className="rounded-sm transition-all hover:ring-1 hover:ring-cyan-400 cursor-pointer"
                    style={{ backgroundColor: getColor(value) }}
                    title={`飞行器数量: ${value}`}
                  />
                ))
              )}
            </div>
            <div className="flex justify-between mt-1 text-xs text-slate-500">
              {labels.slice(0, 6).map((label, i) => (
                <span key={i}>{labels[i * 2]}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-between mt-3 text-xs text-slate-400">
        <span>低密度</span>
        <div className="flex gap-0.5">
          {[0.2, 0.4, 0.6, 0.8, 1].map((alpha) => (
            <div
              key={alpha}
              className="w-4 h-4 rounded-sm"
              style={{ backgroundColor: `rgba(0, 255, 255, ${alpha * 0.8})` }}
            />
          ))}
        </div>
        <span>高密度</span>
      </div>
    </div>
  );
}
