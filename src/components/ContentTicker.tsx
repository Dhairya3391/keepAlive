'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface FactData {
  fact: string;
  length: number;
}

export function ContentTicker() {
  const [fact, setFact] = useState<string | null>(null);

  const fetchFact = async () => {
    try {
      let validFact = null;
      let attempts = 0;

      // Try up to 3 times to get a short fact
      while (!validFact && attempts < 3) {
        const res = await fetch('https://catfact.ninja/fact');
        const data: FactData = await res.json();
        
        // Limit to ~120 characters to ensure roughly 3 lines max
        if (data.fact && data.fact.length <= 120) {
          validFact = data.fact;
        }
        attempts++;
      }

      setFact(validFact || "Cats spend 70% of their lives sleeping.");
    } catch {
      // Fallback if API fails
      setFact("Cats spend 70% of their lives sleeping.");
    }
  };

  useEffect(() => {
    // Defer initial fetch to avoid synchronous state update warning (even though it's async, linter is strict)
    const timeout = setTimeout(fetchFact, 0);
    
    const interval = setInterval(fetchFact, 30000); // New fact every 30 seconds
    
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="h-24 flex items-center justify-center px-8 max-w-2xl mx-auto text-center">
      <AnimatePresence mode="wait">
        {fact && (
          <motion.p
            key={fact}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 1 }}
            className="text-zinc-400 font-light text-sm md:text-base tracking-wide leading-relaxed font-mono"
          >
            {fact}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
