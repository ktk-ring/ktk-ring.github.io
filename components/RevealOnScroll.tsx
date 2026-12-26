'use client';

// 스크롤해서 보이면 떠오르는 움직임 ([data-reveal]). 포트폴리오 카드와 같은 방식:
// 처음에는 모두 보이고, 첫 화면 아래에 있는 것만 숨겨 두었다가 들어온 순서대로 보여 준다.

import { useEffect } from 'react';
import { reducedMotion } from './thumbMotion';

export default function RevealOnScroll() {
  useEffect(() => {
    if (reducedMotion() || !('IntersectionObserver' in window)) return;
    const below = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]')).filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    below.forEach((el) => {
      el.dataset.reveal = 'pending';
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries
          // 목차로 건너뛰어 이미 지나친 것도 보여 준다
          .filter((e) => e.isIntersecting || e.boundingClientRect.top < 0)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            el.style.setProperty('--rn', String(Math.min(i, 3)));
            el.dataset.reveal = 'shown';
            io.unobserve(el);
          });
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    below.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      below.forEach((el) => {
        el.dataset.reveal = '';
      });
    };
  }, []);
  return null;
}
