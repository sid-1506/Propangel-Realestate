/*
 * Projects that can be looked at in 3D. Each model is a file in src/three/ that draws the project from its
 * developer's plans; it is downloaded only when somebody opens it.
 */
export const models = {
  'umiya-oasis': () => import('../three/umiya-oasis'),
};

export const has3D = (slug) => Object.hasOwn(models, slug ?? '');

/** Fetches a project's 3D page ahead of a tap, so it opens without a wait. Not for visitors who are saving data. */
export function warm3D(slug) {
  if (navigator.connection?.saveData) return;
  import('../pages/Project3D').catch(() => {});
  models[slug]?.().catch(() => {});
}
