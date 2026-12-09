import { useEffect } from 'react';
import { useGSAP } from './gsap';
import { initScrollFX, refreshWhenImagesLoad } from './fx';

/**
 * Page-specific GSAP code runs first (pins must exist before the triggers below them),
 * then the shared data-attribute scroll effects.
 */
export function usePageFX(scope, setup) {
  useGSAP(
    (ctx, contextSafe) => {
      const cleanup = setup?.(ctx, contextSafe);
      initScrollFX(scope);
      return cleanup;
    },
    { scope }
  );
  useEffect(() => {
    if (scope.current) return refreshWhenImagesLoad(scope.current);
  }, [scope]);
}
