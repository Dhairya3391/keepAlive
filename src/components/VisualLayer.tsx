'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';

export type VisualMode = 'abstract' | 'minimal' | 'image';

interface VisualLayerProps {
  mode: VisualMode;
  currentImage: string;
}

export function VisualLayer({ mode, currentImage }: VisualLayerProps) {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-zinc-950 transition-colors duration-1000">
      {/* Global Noise Overlay */}
      <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.04] mix-blend-overlay">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150" />
      </div>

      {/* Shared Wallpaper Layer (Base for Image & Abstract) */}
      {/* We keep this mounted if mode is image or abstract to allow smooth transition between blur states */}
      <motion.div 
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ 
            opacity: mode === 'minimal' ? 0 : 1,
            filter: mode === 'abstract' ? 'blur(30px) brightness(0.5) saturate(1.1)' : 'blur(0px) brightness(1) saturate(1)'
        }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      >
         {/* Fallback color */}
         <div className="absolute inset-0 bg-zinc-800" />
         
         <AnimatePresence>
           <motion.div 
              key={currentImage}
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${currentImage})` }}
              initial={{ scale: 1.05, opacity: 0 }}
              animate={{ 
                scale: 1,
                opacity: 1,
              }}
              exit={{ opacity: 0, transition: { duration: 1.5 } }}
              transition={{ 
                duration: 2,
                ease: "easeInOut" 
              }}
           />
         </AnimatePresence>
         
         <div className="absolute inset-0 bg-black/20" /> 
      </motion.div>

      {/* Abstract Mode Overlay - Just simple glass texture, no blobs */}
      <motion.div 
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: mode === 'abstract' ? 1 : 0 }}
        transition={{ duration: 1 }}
      >
        {/* Glass texture overlay to enhance the frosted look */}
        <div className="absolute inset-0 bg-white/5 mix-blend-overlay opacity-20" />
      </motion.div>

      {/* Minimal Mode - Deep Black Overlay */}
      <motion.div 
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: mode === 'minimal' ? 1 : 0 }}
        transition={{ duration: 1 }}
      >
        <div className="absolute inset-0 bg-black" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay" />
        <motion.div 
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-zinc-900/10 to-transparent"
          animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
          transition={{ duration: 20, repeat: Infinity, repeatType: "reverse", ease: "linear" }}
          style={{ backgroundSize: '200% 200%' }}
        />
      </motion.div>
    </div>
  );
}
