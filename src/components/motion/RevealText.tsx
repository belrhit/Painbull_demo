import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LPB_EASE, LPB_VIEWPORT } from './motionTokens';

interface RevealTextProps {
  children?: React.ReactNode;
  lines?: string[];
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  id?: string;
}

/**
 * Révélation éditoriale avec masque vertical discret.
 * Prend soit `lines` (révélation ligne par ligne) soit `children` (bloc masqué élégant).
 */
export const RevealText: React.FC<RevealTextProps> = ({
  children,
  lines,
  as = 'div',
  className = '',
  delay = 0,
  stagger = 0.09,
  immediate = false,
  id,
}) => {
  const prefersReduced = useReducedMotion();
  const Tag = as;

  if (lines && lines.length > 0) {
    return (
      <Tag id={id} className={className}>
        {lines.map((line, index) => (
          <span key={`${line}-${index}`} className="block overflow-hidden pb-[0.06em]">
            <motion.span
              className="block"
              initial={prefersReduced ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
              {...(immediate
                ? { animate: { y: '0%', opacity: 1 } }
                : {
                    whileInView: { y: '0%', opacity: 1 },
                    viewport: LPB_VIEWPORT,
                  })}
              transition={{
                duration: prefersReduced ? 0.01 : 0.72,
                delay: prefersReduced ? 0 : delay + index * stagger,
                ease: LPB_EASE,
              }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <Tag id={id} className={`overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={prefersReduced ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
        {...(immediate
          ? { animate: { y: '0%', opacity: 1 } }
          : {
              whileInView: { y: '0%', opacity: 1 },
              viewport: LPB_VIEWPORT,
            })}
        transition={{
          duration: prefersReduced ? 0.01 : 0.68,
          delay: prefersReduced ? 0 : delay,
          ease: LPB_EASE,
        }}
      >
        {children}
      </motion.span>
    </Tag>
  );
};
