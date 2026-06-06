import { useState, useEffect } from 'react';
import { History } from 'lucide-react';
import { mockAccidentRecords } from '@/utils/mockData';
import AccidentList from '@/components/accident/AccidentList';
import ReplayScene from '@/components/accident/ReplayScene';
import AccidentDetails from '@/components/accident/AccidentDetails';

export default function AccidentReplay() {
  const [selectedId, setSelectedId] = useState(mockAccidentRecords[0]?.id || '');
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [duration] = useState(120);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => (prev + 0.1 * speed >= duration ? 0 : prev + 0.1 * speed));
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying, speed, duration]);

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <h1 className="text-2xl font-bold text-cyan-400 mb-6 flex items-center gap-2">
        <History size={24} />
        事故回放
      </h1>
      <div className="grid grid-cols-4 gap-6">
        <div className="col-span-1">
          <AccidentList selectedId={selectedId} onSelect={setSelectedId} />
        </div>
        <div className="col-span-3">
          <ReplayScene
            currentTime={currentTime}
            selectedId={selectedId}
            isPlaying={isPlaying}
            speed={speed}
            duration={duration}
            onTimeChange={setCurrentTime}
            onPlayToggle={() => setIsPlaying(!isPlaying)}
            onSkip={(s) => setCurrentTime(Math.max(0, Math.min(duration, currentTime + s)))}
            onReset={() => setCurrentTime(0)}
            onSpeedChange={setSpeed}
          />
          <AccidentDetails selectedId={selectedId} />
        </div>
      </div>
    </div>
  );
}
