import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { LPB_EASE, LPB_VIEWPORT } from './motionTokens';

interface ImageRevealProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'up' | 'left' | 'right' | 'fade';
  delay?: number;
  parallax?: boolean;
  parallaxAmplitude?: number;
  immediate?: boolean;
}

/**
 * Révélation photographique éditoriale (masque progressif + léger dézoom 1.05 -> 1)
 * avec parallaxe verticale très subtile au scroll sur desktop uniquement.
 */
export const ImageReveal: React.FC<ImageRevealProps> = ({
  children,
  className = '',
  direction = 'up',
  delay = 0,
  parallax = false,
  parallaxAmplitude = 16,
  immediate = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (!parallax || typeof window === 'undefined') return;
    const media = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [parallax]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const enableParallax = parallax && isDesktop && !prefersReduced;
  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    enableParallax ? [-parallaxAmplitude, parallaxAmplitude] : [0, 0]
  );

  const initialClip =
    prefersReduced || direction === 'fade'
      ? 'inset(0% 0% 0% 0%)'
      : direction === 'up'
        ? 'inset(10% 0% 0% 0%)'
        : direction === 'left'
          ? 'inset(0% 10% 0% 0%)'
          : 'inset(0% 0% 0% 10%)';

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={
          prefersReduced
            ? { opacity: 1, scale: 1 }
            : {
                opacity: 0,
                clipPath: initialClip,
                scale: 1.05,
              }
        }
        {...(immediate
          ? { animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 } }
          : {
              whileInView: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 },
              viewport: LPB_VIEWPORT,
            })}
        transition={{
          duration: prefersReduced ? 0.01 : 0.85,
          delay: prefersReduced ? 0 : delay,
          ease: LPB_EASE,
        }}
        className="h-full w-full"
      >
        <motion.div
          style={enableParallax ? { y: parallaxY, scale: 1.04 } : undefined}
          className="h-full w-full will-change-transform"
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
};
