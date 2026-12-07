'use client';

import { LazyMotion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

import { duration, ease } from '@/lib/motion/tokens';

const loadFeatures = () => import('@/lib/motion/features').then((module) => module.default);

/**
 * Site-wide Motion setup.
 * - Features load lazily, so the animation engine is not in the first bundle.
 * - `reducedMotion="user"` follows the visitor's system setting: movement and
 *   scale are dropped and only short opacity changes remain.
 * - `strict` makes any use of the full `motion` component an error, which
 *   protects the JavaScript budget.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user" transition={{ duration: duration.fast, ease: ease.move }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
