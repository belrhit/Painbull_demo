import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { LPB_EASE, LPB_EASE_EXIT } from './motionTokens';

interface AnimatedModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  variant?: 'center' | 'right-drawer' | 'left-drawer' | 'top-sheet';
  ariaLabel?: string;
  ariaLabelledBy?: string;
  id?: string;
  zIndexClass?: string;
  backdropClassName?: string;
  panelClassName?: string;
  containerClassName?: string;
  panelRef?: React.RefObject<HTMLDivElement | null>;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
}

/**
 * Modale et tiroir animés réutilisables (AnimatePresence, fondu + scale 0.97 -> 1 ou glissement latéral).
 */
export const AnimatedModal: React.FC<AnimatedModalProps> = ({
  open,
  onClose,
  children,
  variant = 'center',
  ariaLabel,
  ariaLabelledBy,
  id,
  zIndexClass = 'z-50',
  backdropClassName = 'bg-[#24211E]/50 backdrop-blur-[2px]',
  panelClassName = '',
  containerClassName = '',
  panelRef,
  onKeyDown,
}) => {
  const prefersReduced = useReducedMotion();

  const panelMotion = (() => {
    if (prefersReduced) {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.01 },
      };
    }

    switch (variant) {
      case 'right-drawer':
        return {
          initial: { x: '100%', opacity: 0.92 },
          animate: { x: 0, opacity: 1 },
          exit: { x: '100%', opacity: 0.92 },
          transition: { duration: 0.32, ease: LPB_EASE },
        };
      case 'left-drawer':
        return {
          initial: { x: '-100%', opacity: 0.92 },
          animate: { x: 0, opacity: 1 },
          exit: { x: '-100%', opacity: 0.92 },
          transition: { duration: 0.3, ease: LPB_EASE },
        };
      case 'top-sheet':
        return {
          initial: { y: -24, opacity: 0 },
          animate: { y: 0, opacity: 1 },
          exit: { y: -16, opacity: 0 },
          transition: { duration: 0.26, ease: LPB_EASE },
        };
      case 'center':
      default:
        return {
          initial: { opacity: 0, scale: 0.97, y: 10 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.985, y: 6 },
          transition: { duration: 0.28, ease: LPB_EASE },
        };
    }
  })();

  return (
    <AnimatePresence>
      {open && (
        <div
          id={id}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          onKeyDown={onKeyDown}
          className={`fixed inset-0 ${zIndexClass} ${containerClassName}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.22, ease: LPB_EASE_EXIT }}
            className={`fixed inset-0 ${backdropClassName}`}
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            ref={panelRef}
            initial={panelMotion.initial}
            animate={panelMotion.animate}
            exit={panelMotion.exit}
            transition={panelMotion.transition}
            className={panelClassName}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
