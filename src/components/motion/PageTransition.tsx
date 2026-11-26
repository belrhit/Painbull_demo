import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LPB_EASE } from './motionTokens';

interface PageTransitionProps {
  routeKey: string;
  children: React.ReactNode;
}

/**
 * Transition discrète entre pages (fondu + léger glissement vertical 8px, ~280ms)
 * sans jamais démonter le Header ni le Footer.
 */
export const PageTransition: React.FC<PageTransitionProps> = ({ routeKey, children }) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      key={routeKey}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReduced ? 0.01 : 0.28,
        ease: LPB_EASE,
      }}
      className="flex-1"
    >
      {children}
    </motion.div>
  );
};
