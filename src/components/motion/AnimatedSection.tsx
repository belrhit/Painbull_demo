import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LPB_DURATION, LPB_EASE, LPB_VIEWPORT } from './motionTokens';

interface AnimatedSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  as?: 'div' | 'section' | 'article' | 'aside' | 'header';
  id?: string;
  'aria-labelledby'?: string;
  immediate?: boolean;
}

export const AnimatedSection: React.FC<AnimatedSectionProps> = ({
  children,
  className = '',
  delay = 0,
  distance = 22,
  direction = 'up',
  as = 'div',
  id,
  'aria-labelledby': ariaLabelledBy,
  immediate = false,
}) => {
  const prefersReduced = useReducedMotion();

  const offset = prefersReduced || direction === 'none'
    ? { x: 0, y: 0 }
    : direction === 'up'
      ? { x: 0, y: distance }
      : direction === 'down'
        ? { x: 0, y: -distance }
        : direction === 'left'
          ? { x: distance, y: 0 }
          : { x: -distance, y: 0 };

  const MotionTag = motion[as];

  return (
    <MotionTag
      id={id}
      aria-labelledby={ariaLabelledBy}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, ...offset }}
      {...(immediate
        ? { animate: { opacity: 1, x: 0, y: 0 } }
        : {
            whileInView: { opacity: 1, x: 0, y: 0 },
            viewport: LPB_VIEWPORT,
          })}
      transition={{
        duration: prefersReduced ? 0.01 : LPB_DURATION.editorial,
        delay: prefersReduced ? 0 : delay,
        ease: LPB_EASE,
      }}
      className={className}
    >
      {children}
    </MotionTag>
  );
};

interface AnimatedDividerProps {
  className?: string;
  delay?: number;
  origin?: 'left' | 'center';
}

/**
 * Filet décoratif fin (#B89D69 ou #D8D0C5) qui se dessine progressivement au défilement.
 */
export const AnimatedDivider: React.FC<AnimatedDividerProps> = ({
  className = 'h-px w-full bg-[#D8D0C5]',
  delay = 0,
  origin = 'left',
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      initial={prefersReduced ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0.4 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={LPB_VIEWPORT}
      transition={{
        duration: prefersReduced ? 0.01 : 0.72,
        delay: prefersReduced ? 0 : delay,
        ease: LPB_EASE,
      }}
      style={{ transformOrigin: origin === 'center' ? 'center' : 'left center' }}
      className={className}
    />
  );
};
