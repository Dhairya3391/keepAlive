'use client';

import { useState, useEffect, useCallback } from 'react';
import { useWakeLock } from '@/hooks/use-wake-lock';
import { VisualLayer, VisualMode } from '@/components/VisualLayer';
import { ContentTicker } from '@/components/ContentTicker';
import { Controls } from '@/components/Controls';
import { Clock } from '@/components/Clock';
import { clsx } from 'clsx';

// Default fallback image
const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1477346611705-65d1883cee1e?q=80&w=2070&auto=format&fit=crop";

export default function Home() {
  const [mode, setMode] = useState<VisualMode>('image');
  const { isLocked, toggleLock, releaseLock, requestLock, error } = useWakeLock();
  const [isUiVisible, setIsUiVisible] = useState(true);
  
  // Timer Logic
  const [duration, setDuration] = useState<number | null>(null); // minutes
  const [timeLeft, setTimeLeft] = useState<number | null>(null); // seconds
  
  // Visual Layer Logic
  const [currentImage, setCurrentImage] = useState(DEFAULT_IMAGE);

  const fetchUnsplashImage = useCallback(async () => {
    const apiKey = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY;
    if (!apiKey) {
        console.warn("No Unsplash Access Key found.");
        return;
    }

    // Rotate themes to avoid repetitive "leaf/nature" images
    const themes = [
      'cyberpunk city', 
      'dark architecture', 
      'deep space nebula', 
      'abstract dark 3d', 
      'moody foggy forest', 
      'neon noir rain', 
      'minimalist black textured',
      'futuristic hud'
    ];
    const randomTheme = themes[Math.floor(Math.random() * themes.length)];

    try {
      // Add timestamp to prevent caching
      const res = await fetch(`https://api.unsplash.com/photos/random?query=${encodeURIComponent(randomTheme)}&orientation=landscape&t=${new Date().getTime()}`, {
        headers: {
          Authorization: `Client-ID ${apiKey}`
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        // Use raw URL with parameters for 2.5K resolution and high quality
        const highResUrl = `${data.urls.raw}&w=2560&q=90&fm=jpg&fit=crop`;
        
        // Preload image before setting state to ensure smooth transition
        const img = new Image();
        img.src = highResUrl;
        img.onload = () => {
          setCurrentImage(highResUrl);
        };
      } else {
        console.error("Unsplash API error:", res.status);
      }
    } catch (err) {
      console.error("Failed to fetch image", err);
    }
  }, []);

  // Fetch initial image on mount
  useEffect(() => {
    fetchUnsplashImage();
  }, [fetchUnsplashImage]);

  const handleSetMode = useCallback((newMode: VisualMode) => {
    // If switching TO image mode, OR clicking image mode again while already active
    if (newMode === 'image') {
       fetchUnsplashImage();
    }
    setMode(newMode);
  }, [fetchUnsplashImage]);

  const handleSetDuration = useCallback((newDuration: number | null) => {
    setDuration(newDuration);
    if (newDuration) {
      setTimeLeft(newDuration * 60);
      if (!isLocked) requestLock();
    } else {
      setTimeLeft(null);
    }
  }, [isLocked, requestLock]);

  // Countdown
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) {
      if (timeLeft === 0) {
        // Use timeout to avoid synchronous state update during render cycle
        setTimeout(() => {
          releaseLock();
          setDuration(null);
          setTimeLeft(null);
        }, 0);
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, releaseLock]);

  // Auto-hide UI on inactivity
  useEffect(() => {
    let timeout: NodeJS.Timeout;

    const resetTimer = () => {
      setIsUiVisible(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setIsUiVisible(false), 3000);
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('click', resetTimer);
    window.addEventListener('keydown', resetTimer);
    
    // Initial timer
    resetTimer();

    return () => {
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('click', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      clearTimeout(timeout);
    };
  }, []);

  const formatTimeLeft = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <main className="relative w-full h-screen overflow-hidden bg-transparent text-zinc-100">
      
      {/* Background Visuals */}
      <VisualLayer mode={mode} currentImage={currentImage} />

      {/* Main Content Area */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-4">
        
        {/* Clock & Facts - Always centered */}
        <div className="flex flex-col items-center gap-8 mb-12">
          <Clock />
          
          {/* Show Timer Countdown if active, else Facts */}
          {timeLeft !== null ? (
             <div className="text-4xl font-mono text-amber-400 tracking-widest drop-shadow-lg">
                -{formatTimeLeft(timeLeft)}
             </div>
          ) : (
            <ContentTicker />
          )}
        </div>

      </div>

      {/* Controls - Bottom Center (Fades out) */}
      <div 
        className={clsx(
          "fixed bottom-8 left-1/2 -translate-x-1/2 z-50 transition-all duration-700 ease-in-out",
          isUiVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        )}
      >
        <Controls 
          mode={mode} 
          setMode={handleSetMode} 
          isLocked={isLocked} 
          toggleLock={toggleLock}
          duration={duration}
          setDuration={handleSetDuration}
        />
      </div>

      {/* Error Toast (if WakeLock fails) */}
      {error && isUiVisible && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-full text-sm backdrop-blur-sm">
          {error}
        </div>
      )}

      {/* Status Indicator (Subtle dot in corner) */}
      <div className={clsx(
          "fixed top-6 right-6 w-2 h-2 rounded-full transition-colors duration-500",
          isLocked ? "bg-emerald-500 shadow-[0_0_10px_#10b981]" : "bg-zinc-800"
      )} />

    </main>
  );
}
