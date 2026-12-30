import { useEffect } from 'react';
import { useGSAP } from './gsap';
import { isLite } from './device';
import { initScrollFX, prepareSections, refreshWhenImagesLoad } from './fx';

/**
 * Page-specific GSAP code runs first (pins must exist before the triggers below them),
 * then the shared data-attribute scroll effects.
 */
export function usePageFX(scope, setup) {
  useGSAP(
    (ctx, contextSafe) => {
      const cleanup = setup?.(ctx, contextSafe);
      const cleanupFX = initScrollFX(scope);
      return () => {
        cleanup?.();
        cleanupFX?.();
      };
    },
    { scope }
  );
  useEffect(() => {
    if (scope.current) return isLite() ? prepareSections(scope.current) : refreshWhenImagesLoad(scope.current);
  }, [scope]);
}
