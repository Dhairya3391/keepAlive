'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';

export type VisualMode = 'abstract' | 'minimal' | 'image';

interface VisualLayerProps {
  mode: VisualMode;
  currentImage: string;
}

export function VisualLayer({ mode, currentImage }: VisualLayerProps) {
  // Abstract blobs configuration with fixed initial positions
  const blobs = [
    { color: 'bg-indigo-500/30', size: 'w-96 h-96', delay: 0, initialLeft: '10%', initialTop: '20%', duration: 25 },
    { color: 'bg-purple-500/30', size: 'w-[500px] h-[500px]', delay: 2, initialLeft: '60%', initialTop: '10%', duration: 30 },
    { color: 'bg-teal-500/20', size: 'w-80 h-80', delay: 4, initialLeft: '30%', initialTop: '60%', duration: 28 },
    { color: 'bg-rose-500/20', size: 'w-64 h-64', delay: 1, initialLeft: '80%', initialTop: '70%', duration: 22 },
  ];

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-zinc-950 transition-colors duration-1000">
      {/* Global Noise Overlay */}
      <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.04] mix-blend-overlay">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150" />
      </div>

      {/* Minimal Mode - Deep Black, High Noise, Subtle Scanline */}
      <motion.div 
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: mode === 'minimal' ? 1 : 0 }}
        transition={{ duration: 1 }}
      >
        <div className="absolute inset-0 bg-black" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay" />
        {/* Subtle moving gradient for life */}
        <motion.div 
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-zinc-900/10 to-transparent"
          animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
          transition={{ duration: 20, repeat: Infinity, repeatType: "reverse", ease: "linear" }}
          style={{ backgroundSize: '200% 200%' }}
        />
      </motion.div>

      {/* Abstract Mode - Breathing Blobs - Dark Grey */}
      <motion.div 
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: mode === 'abstract' ? 1 : 0 }}
        transition={{ duration: 1 }}
      >
        <div className="absolute inset-0 bg-zinc-900" />
        {blobs.map((blob, i) => (
          <motion.div
            key={i}
            className={clsx(
              "absolute rounded-full blur-3xl mix-blend-screen",
              blob.color,
              blob.size
            )}
            animate={{
              x: ['-20%', '20%', '-20%'],
              y: ['-20%', '20%', '-20%'],
              scale: [1, 1.1, 0.9, 1],
            }}
            transition={{
              duration: blob.duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: blob.delay,
              repeatType: "mirror"
            }}
            style={{
              left: blob.initialLeft,
              top: blob.initialTop,
            }}
          />
        ))}
        <div className="absolute inset-0 bg-zinc-950/50 backdrop-blur-3xl" />
      </motion.div>

      {/* Image Mode - With Ken Burns Effect & Cross-Fade */}
      <motion.div 
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: mode === 'image' ? 1 : 0 }}
        transition={{ duration: 1 }}
      >
         {/* Fallback color */}
         <div className="absolute inset-0 bg-zinc-800" />
         
         <AnimatePresence>
           <motion.div 
              key={currentImage}
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${currentImage})` }}
              initial={{ scale: 1.05, opacity: 0, filter: 'blur(8px)' }}
              animate={{ 
                scale: 1,
                opacity: 1,
                filter: 'blur(0px)'
              }}
              exit={{ opacity: 0, transition: { duration: 1.5 } }} // Slow fade out of OLD image
              transition={{ 
                duration: 2,
                ease: "easeInOut" 
              }}
           />
         </AnimatePresence>
         
         <div className="absolute inset-0 bg-black/40" /> 
      </motion.div>
    </div>
  );
}
