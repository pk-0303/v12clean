import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export function BubbleLoader({ onComplete }: { onComplete: () => void }) {
  const [bubbles, setBubbles] = useState<Array<{ id: number; size: number; x: number; y: number; delay: number }>>([]);

  useEffect(() => {
    // Generate fewer bubbles for a lighter load
    const newBubbles = Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      size: Math.random() * 60 + 20, // 20px to 80px
      x: Math.random() * 100, // percentage
      y: Math.random() * 100, // percentage
      delay: Math.random() * 0.2, // Faster initial spawn
    }));
    setBubbles(newBubbles);

    // Make the intro much faster (1 second instead of 2.6s)
    const t = setTimeout(onComplete, 1200);
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <motion.div 
      className="fixed inset-0 z-[9999] bg-[#E2F1F8]/90 backdrop-blur-xl overflow-hidden flex items-center justify-center"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(10px)" }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
    >
      <div className="absolute inset-0 z-0">
        <AnimatePresence>
          {bubbles.map(b => (
            <motion.div
              key={b.id}
              className="absolute rounded-full bg-gradient-to-tr from-white/70 to-teal-100/40 shadow-[inset_0_2px_10px_rgba(255,255,255,1)] backdrop-blur-sm border border-white/50"
              initial={{ opacity: 0, scale: 0, left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size }}
              animate={{ 
                opacity: [0, 1, 0], 
                scale: [0.5, 1.2, 1.5],
                y: [0, -80]
              }}
              transition={{ 
                duration: 1 + Math.random() * 0.5, 
                delay: b.delay,
                ease: "easeOut"
              }}
            />
          ))}
        </AnimatePresence>
      </div>
      
      {/* Title Text */}
      <motion.h1 
        className="absolute text-4xl md:text-6xl font-serif italic text-teal-900 z-10 tracking-tight shadow-sm"
        animate={{ opacity: [0, 1, 0], scale: [0.9, 1, 1.1] }}
        transition={{ duration: 1.2, ease: "easeInOut", times: [0, 0.3, 1] }}
      >
        V12Clean
      </motion.h1>
    </motion.div>
  );
}

// Mouse Trail Bubbles
interface Bubble {
  id: number;
  x: number;
  y: number;
  size: number;
}
let idCounter = 0;

export function MouseBubbleTrail() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);

  useEffect(() => {
    let lastTime = 0;
    
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      // Throttle spawn rate to keep performance high
      if (now - lastTime > 40) { 
        lastTime = now;
        
        // Random chance to skip spawn to make it less uniform
        if (Math.random() > 0.8) return;

        const newBubble: Bubble = {
          id: idCounter++,
          x: e.clientX,
          y: e.clientY,
          size: Math.random() * 25 + 5 // 5px to 30px
        };
        
        setBubbles((prev) => [...prev.slice(-15), newBubble]); // Cap at 15 bubbles
        
        // Remove after animation completes
        setTimeout(() => {
          setBubbles((prev) => prev.filter(b => b.id !== newBubble.id));
        }, 1200);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden">
      <AnimatePresence>
        {bubbles.map(b => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0.8, scale: 0, x: b.x - b.size/2, y: b.y - b.size/2 }}
            animate={{ 
              opacity: 0, 
              scale: 1.5, 
              y: b.y - 120 - (Math.random() * 80), // Float up
              x: b.x - b.size/2 + (Math.random() * 60 - 30) // Drift sideways
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute rounded-full border border-white/80 bg-gradient-to-tr from-cyan-100/40 to-white/60 backdrop-blur-[2px] shadow-[inset_0_2px_6px_rgba(255,255,255,0.8),0_4px_12px_rgba(0,0,0,0.05)]"
            style={{ width: b.size, height: b.size }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
