import { SlidersHorizontal, Save } from 'lucide-react';
import { useState } from 'react';

const thresholds = [
  { key: 'minAltitude', label: '最低飞行高度', value: 10, unit: 'm', max: 200 },
  { key: 'maxAltitude', label: '最高飞行高度', value: 120, unit: 'm', max: 200 },
  { key: 'minDistance', label: '最小安全距离', value: 30, unit: 'm', max: 100 },
  { key: 'lowBattery', label: '低电量预警', value: 20, unit: '%', max: 100 },
  { key: 'criticalBattery', label: '紧急电量阈值', value: 10, unit: '%', max: 100 },
  { key: 'collisionWarning', label: '碰撞预警时间', value: 60, unit: 's', max: 100 },
];

export default function ThresholdSettings() {
  const [values, setValues] = useState(
    thresholds.reduce((acc, t) => ({ ...acc, [t.key]: t.value }), {} as Record<string, number>)
  );

  const handleChange = (key: string, value: number) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    alert('设置已保存');
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-cyan-400 font-semibold flex items-center gap-2">
          <SlidersHorizontal size={16} />
          阈值参数设置
        </h3>
        <button
          onClick={handleSave}
          className="flex items-center gap-1 text-sm bg-cyan-500/20 text-cyan-400 px-3 py-1.5 rounded-lg hover:bg-cyan-500/30 transition-colors"
        >
          <Save size={14} />
          保存设置
        </button>
      </div>
      <div className="space-y-4">
        {thresholds.map((threshold) => (
          <div
            key={threshold.key}
            className="flex items-center gap-4 p-3 bg-slate-800/50 rounded-lg"
          >
            <div className="flex-1">
              <label className="text-slate-300 text-sm">{threshold.label}</label>
              <div className="flex items-center gap-3 mt-2">
                <input
                  type="range"
                  min="0"
                  max={threshold.max}
                  value={values[threshold.key]}
                  onChange={(e) => handleChange(threshold.key, parseInt(e.target.value))}
                  className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
                <div className="w-20 text-right">
                  <span className="text-cyan-400 font-semibold">
                    {values[threshold.key]}
                  </span>
                  <span className="text-slate-400 text-sm ml-1">{threshold.unit}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
