'use client';

import { VisualMode } from './VisualLayer';
import { Monitor, Image as ImageIcon, Zap, Maximize2, Lock, Unlock, Timer } from 'lucide-react';
import { clsx } from 'clsx';

interface ControlsProps {
  mode: VisualMode;
  setMode: (mode: VisualMode) => void;
  isLocked: boolean;
  toggleLock: () => void;
  duration: number | null; // null = infinity, number = minutes
  setDuration: (duration: number | null) => void;
}

export function Controls({ mode, setMode, isLocked, toggleLock, duration, setDuration }: ControlsProps) {
  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const cycleDuration = () => {
    if (duration === null) setDuration(15);
    else if (duration === 15) setDuration(30);
    else if (duration === 30) setDuration(60);
    else setDuration(null);
  };

  return (
    <div className="flex items-center gap-4 p-4 rounded-full bg-zinc-900/50 backdrop-blur-md border border-zinc-800/50 shadow-2xl">
      {/* Wake Lock Toggle */}
      <button
        type="button"
        onClick={toggleLock}
        className={clsx(
          "p-3 rounded-full transition-all duration-300 active:scale-95",
          isLocked 
            ? "bg-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.3)]" 
            : "bg-zinc-800/50 text-zinc-500 hover:text-zinc-300"
        )}
        title={isLocked ? "Screen Awake" : "Screen Normal"}
      >
        {isLocked ? <Lock size={20} /> : <Unlock size={20} />}
      </button>

      <div className="w-px h-8 bg-zinc-800" />

      {/* Timer Control */}
      <button
        type="button"
        onClick={cycleDuration}
        className={clsx(
          "flex items-center gap-2 px-3 py-2 rounded-full transition-colors font-mono text-sm active:scale-95",
          duration !== null ? "text-amber-400 bg-amber-500/10" : "text-zinc-500 hover:text-zinc-300"
        )}
        title="Set Timer"
      >
        <Timer size={18} />
        {duration !== null && <span>{duration}m</span>}
      </button>

      <div className="w-px h-8 bg-zinc-800" />

      {/* Mode Switchers */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode('minimal')}
          className={clsx(
            "p-2 rounded-full transition-colors active:scale-95",
            mode === 'minimal' ? "text-white bg-zinc-700" : "text-zinc-500 hover:text-zinc-300"
          )}
          title="Minimal Mode"
        >
          <Monitor size={18} />
        </button>
        <button
          type="button"
          onClick={() => setMode('abstract')}
          className={clsx(
            "p-2 rounded-full transition-colors active:scale-95",
            mode === 'abstract' ? "text-white bg-zinc-700" : "text-zinc-500 hover:text-zinc-300"
          )}
          title="Abstract Mode"
        >
          <Zap size={18} />
        </button>
        <button
          type="button"
          onClick={() => setMode('image')}
          className={clsx(
            "p-2 rounded-full transition-colors active:scale-95",
            mode === 'image' ? "text-white bg-zinc-700" : "text-zinc-500 hover:text-zinc-300"
          )}
          title="Image Mode"
        >
          <ImageIcon size={18} />
        </button>
      </div>

      <div className="w-px h-8 bg-zinc-800" />

      <button
        type="button"
        onClick={toggleFullScreen}
        className="p-2 text-zinc-500 hover:text-zinc-300 transition-colors active:scale-95"
        title="Fullscreen"
      >
        <Maximize2 size={18} />
      </button>
    </div>
  );
}
