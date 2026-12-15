let engine;

export function loadScrollMotion() {
  engine ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger);
    return { gsap, ScrollTrigger };
  }).catch(error => {
    engine = undefined;
    throw error;
  });
  return engine;
}
