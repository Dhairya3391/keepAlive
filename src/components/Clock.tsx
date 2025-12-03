'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';

function SlotDigit({ value }: { value: string }) {
  return (
    <div className="relative overflow-hidden inline-flex justify-center items-center">
      {/* Invisible spacer to dynamically size the container to the character's natural width */}
      <span className="opacity-0 select-none">{value}</span>
      
      <AnimatePresence mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: '-100%', filter: 'blur(5px)', opacity: 0 }}
          animate={{ y: '0%', filter: 'blur(0px)', opacity: 1 }}
          exit={{ y: '100%', filter: 'blur(5px)', opacity: 0 }}
          transition={{ 
            duration: 0.5, 
            ease: [0.32, 0.72, 0, 1]
          }}
          className="absolute inset-0 flex items-center justify-center bg-clip-text text-transparent bg-gradient-to-b from-zinc-100 to-zinc-500/50"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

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

  const timeString = time.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' });
  const chars = timeString.split('');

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
      <h1 className="flex items-center justify-center text-[8rem] md:text-[12rem] font-bold tracking-tighter leading-none drop-shadow-2xl font-[family-name:var(--font-geist-sans)]">
        {chars.map((char, i) => (
          char === ':' ? (
            <span key={i} className="w-[0.25em] text-center relative -top-[0.05em] bg-clip-text text-transparent bg-gradient-to-b from-zinc-100 to-zinc-500/50">:</span>
          ) : (
            <SlotDigit key={i} value={char} />
          )
        ))}
      </h1>
      <p className="text-zinc-500 text-xl md:text-2xl font-light tracking-[0.2em] uppercase font-[family-name:var(--font-geist-mono)] mt-4">
        {time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
      </p>
    </motion.div>
  );
}
