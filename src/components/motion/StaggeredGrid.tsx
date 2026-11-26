import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LPB_EASE, LPB_VIEWPORT } from './motionTokens';

interface StaggeredGridProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
  delayChildren?: number;
  immediate?: boolean;
}

export const StaggeredGrid: React.FC<StaggeredGridProps> = ({
  children,
  className = '',
  staggerDelay = 0.06,
  delayChildren = 0.04,
  immediate = false,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial="hidden"
      {...(immediate
        ? { animate: 'visible' }
        : {
            whileInView: 'visible',
            viewport: LPB_VIEWPORT,
          })}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: prefersReduced ? 0 : staggerDelay,
            delayChildren: prefersReduced ? 0 : delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggeredItemProps {
  children: React.ReactNode;
  className?: string;
  layout?: boolean | 'position';
}

export const StaggeredItem: React.FC<StaggeredItemProps> = ({
  children,
  className = '',
  layout = false,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      layout={prefersReduced ? false : layout}
      variants={{
        hidden: prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: prefersReduced ? 0.01 : 0.52,
            ease: LPB_EASE,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
