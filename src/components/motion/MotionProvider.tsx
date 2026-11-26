import React from 'react';
import { MotionConfig } from 'motion/react';
import { LPB_EASE, LPB_DURATION } from './motionTokens';

interface MotionProviderProps {
  children: React.ReactNode;
}

/**
 * Fournisseur global d'animations LE PAIN BUL.
 * Respecte nativement `prefers-reduced-motion` sur tout le site (vitrine + back-office).
 */
export const MotionProvider: React.FC<MotionProviderProps> = ({ children }) => {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ ease: LPB_EASE, duration: LPB_DURATION.base }}
    >
      {children}
    </MotionConfig>
  );
};
