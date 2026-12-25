/** 썸네일이 커져 창이 되는 움직임에 함께 쓰는 값 (영상 창 · 스크린샷 창) */

export const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
export const OPEN_MS = 640;
export const CLOSE_MS = 440;

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 창을 썸네일 자리에 겹쳐 놓는 transform (둘의 비율이 같아야 찌그러지지 않는다) */
export function transformTo(thumb: HTMLElement, stage: HTMLElement) {
  const a = thumb.getBoundingClientRect();
  const b = stage.getBoundingClientRect();
  return `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})`;
}
