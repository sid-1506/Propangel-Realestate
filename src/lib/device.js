/*
 * Phones and tablets get the light version of every effect: no WebGL, no scroll-linked work on the main
 * thread, only opacity/transform animations that the GPU can run by itself. Decided once per page load.
 */
const query = '(max-width: 899px), (pointer: coarse)';
const lite = typeof window !== 'undefined' && window.matchMedia(query).matches;

export const isLite = () => lite;
