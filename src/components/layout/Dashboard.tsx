import { ReactNode, useState, useCallback, useEffect } from 'react';
import Sidebar from './Sidebar';
import { GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardProps {
  children?: ReactNode;
  leftPanel?: ReactNode;
  rightPanel?: ReactNode;
  selectedAircraftId?: string | null;
  onSelectAircraft?: (id: string | null) => void;
}

export default function Dashboard({
  children,
  leftPanel,
  rightPanel,
  selectedAircraftId,
  onSelectAircraft,
}: DashboardProps) {
  const [leftWidth, setLeftWidth] = useState(340);
  const [rightWidth, setRightWidth] = useState(360);
  const [isResizingLeft, setIsResizingLeft] = useState(false);
  const [isResizingRight, setIsResizingRight] = useState(false);

  const handleMouseDownLeft = useCallback(() => {
    setIsResizingLeft(true);
  }, []);

  const handleMouseDownRight = useCallback(() => {
    setIsResizingRight(true);
  }, []);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isResizingLeft) {
        const newWidth = e.clientX;
        setLeftWidth(Math.max(280, Math.min(450, newWidth)));
      }
      if (isResizingRight) {
        const newWidth = window.innerWidth - e.clientX;
        setRightWidth(Math.max(280, Math.min(450, newWidth)));
      }
    },
    [isResizingLeft, isResizingRight]
  );

  const handleMouseUp = useCallback(() => {
    setIsResizingLeft(false);
    setIsResizingRight(false);
  }, []);

  useEffect(() => {
    if (isResizingLeft || isResizingRight) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizingLeft, isResizingRight, handleMouseMove, handleMouseUp]);

  return (
    <div className="flex h-full w-full bg-slate-950 overflow-hidden">
      <div
        className={cn(
          'relative bg-slate-900/90 backdrop-blur-md border-r border-cyan-500/20 transition-none',
          isResizingLeft && 'select-none'
        )}
        style={{ width: leftWidth }}
      >
        <div
          className="absolute right-0 top-0 bottom-0 w-2 translate-x-1/2 cursor-col-resize flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity group z-10"
          onMouseDown={handleMouseDownLeft}
        >
          <div className="w-1 h-12 bg-cyan-500/50 rounded-full flex items-center justify-center group-hover:bg-cyan-400">
            <GripVertical size={12} className="text-slate-800" />
          </div>
        </div>
        <div className="h-full overflow-y-auto">
          {leftPanel || (
            <div className="p-4 text-center text-slate-500 mt-8">
              左侧面板
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 relative overflow-hidden">
        {children || (
          <div className="h-full flex items-center justify-center text-slate-500">
            3D场景区域
          </div>
        )}
      </div>

      <div
        className={cn(
          'relative bg-slate-900/90 backdrop-blur-md border-l border-cyan-500/20 transition-none',
          isResizingRight && 'select-none'
        )}
        style={{ width: rightWidth }}
      >
        <div
          className="absolute left-0 top-0 bottom-0 w-2 -translate-x-1/2 cursor-col-resize flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity group z-10"
          onMouseDown={handleMouseDownRight}
        >
          <div className="w-1 h-12 bg-cyan-500/50 rounded-full flex items-center justify-center group-hover:bg-cyan-400">
            <GripVertical size={12} className="text-slate-800" />
          </div>
        </div>
        <div className="h-full overflow-y-auto">
          {rightPanel || (
            <div className="p-4 text-center text-slate-500 mt-8">
              信息面板
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
