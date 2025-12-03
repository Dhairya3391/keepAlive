'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export function Clock() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    // Delay initial update to next tick to avoid synchronous set-state warning
    const timeout = setTimeout(() => setTime(new Date()), 0);
    
    const timer = setInterval(() => setTime(new Date()), 1000);
    
    return () => {
      clearTimeout(timeout);
      clearInterval(timer);
    };
  }, []);

  if (!time) return null; // Avoid hydration mismatch

  return (
    <motion.div 
      className="flex flex-col items-center justify-center select-none"
      initial={{ opacity: 0, y: 20 }}
      animate={{ 
        opacity: 1, 
        y: [0, -10, 0] 
      }}
      transition={{
        opacity: { duration: 1.5, ease: "easeOut" },
        y: { duration: 6, repeat: Infinity, ease: "easeInOut" }
      }}
    >
      <h1 className="text-[8rem] md:text-[12rem] font-bold tracking-tighter leading-none text-transparent bg-clip-text bg-gradient-to-b from-zinc-100 to-zinc-500/50 drop-shadow-2xl font-[family-name:var(--font-geist-sans)]">
        {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </h1>
      <p className="text-zinc-500 text-xl md:text-2xl font-light tracking-[0.2em] uppercase font-[family-name:var(--font-geist-mono)]">
        {time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
      </p>
    </motion.div>
  );
}
