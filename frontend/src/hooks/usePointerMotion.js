import { useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

export function usePointerMotion(strength) {
  const reduced = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const spring = { stiffness: 180, damping: 24, mass: .65 };
  const x = useSpring(pointerX, spring);
  const y = useSpring(pointerY, spring);

  return {
    x, y,
    style: reduced ? undefined : { x, y },
    handlers: {
      onPointerMove(event) {
        if (reduced || event.pointerType !== 'mouse') return;
        const rect = event.currentTarget.getBoundingClientRect();
        pointerX.set(((event.clientX - rect.left) / rect.width - .5) * strength * 2);
        pointerY.set(((event.clientY - rect.top) / rect.height - .5) * strength * 2);
      },
      onPointerLeave() { pointerX.set(0); pointerY.set(0); },
    },
  };
}
