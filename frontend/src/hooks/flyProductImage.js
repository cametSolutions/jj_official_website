export function flyProductImage(source, target) {
  if (!source?.complete || !source.naturalWidth || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (!from.width || !to.width) return;
  const size = Math.min(112, from.width, from.height);
  const x = from.left + (from.width - size) / 2;
  const y = from.top + (from.height - size) / 2;
  const dx = to.left + (to.width - size) / 2 - x;
  const dy = to.top + (to.height - size) / 2 - y;
  const ghost = document.createElement('img');
  ghost.src = source.currentSrc || source.src;
  ghost.alt = '';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.className = 'catalogue-flight';
  Object.assign(ghost.style, { left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px` });
  document.body.append(ghost);
  ghost.animate([
    { transform: 'translate3d(0,0,0) scale(1)', opacity: 1, offset: 0 },
    { transform: 'translate3d(0,-14px,0) scale(1.08)', opacity: 1, offset: .16, easing: 'ease-in-out' },
    { transform: `translate3d(${dx * .74}px,${dy * .74 - 18}px,0) scale(.87)`, opacity: 1, offset: .73, easing: 'ease-out' },
    { transform: `translate3d(${dx}px,${dy}px,0) scale(.48)`, opacity: 1, offset: .91 },
    { transform: `translate3d(${dx}px,${dy}px,0) scale(.23)`, opacity: 0, offset: 1 },
  ], { duration: 1280 }).finished.then(() => {
    if (target.isConnected) target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.13)' }, { transform: 'scale(1)' }], { duration: 380 });
  }).catch(() => {}).finally(() => ghost.remove());
}
