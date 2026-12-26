'use client';

// Editables 페이지 목차. 지금 보고 있는 섹션을 강조하고, 휴대폰(한 줄 · 옆으로 넘김)에서는
// 강조된 버튼이 보이도록 목차만 옆으로 넘긴다 (페이지 스크롤은 건드리지 않음).

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { reducedMotion } from './thumbMotion';
import styles from '../styles/Editables.module.css';

export default function EditablesToc({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState<string | null>(null);
  const nav = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // 화면 위쪽 1/3 지점을 지난 마지막 섹션을 지금 섹션으로. 첫 섹션보다 위에 있으면 아무것도 강조하지 않는다
    const update = () => {
      // 섹션이 멈추는 자리보다 낮지 않게 (휴대폰 가로처럼 낮은 화면)
      const line = Math.max(window.innerHeight / 3, 200);
      let current: string | null = null;
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // 마지막 섹션은 짧아 기준선까지 올라오지 못할 수 있다
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && window.scrollY > 0) current = items[items.length - 1].id;
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [items]);

  useEffect(() => {
    const el = nav.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const link = active ? el.querySelector<HTMLElement>(`a[href="#${active}"]`) : null;
    el.scrollTo({ left: link ? link.offsetLeft - (el.clientWidth - link.offsetWidth) / 2 : 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [active]);

  // 선택 표시를 지금 섹션 자리로 옮긴다. 처음 나타날 때는 그 자리에서 떠오른다
  useLayoutEffect(() => {
    const place = () => {
      const link = active ? nav.current?.querySelector<HTMLElement>(`a[href="#${active}"]`) : null;
      const el = mark.current;
      if (!el) return;
      if (link) {
        if (el.style.opacity !== '1') el.style.transition = 'opacity 200ms';
        el.style.width = `${link.offsetWidth}px`;
        el.style.transform = `translateX(${link.offsetLeft}px)`;
        el.style.opacity = '1';
        requestAnimationFrame(() => requestAnimationFrame(() => (el.style.transition = '')));
      } else el.style.opacity = '0';
    };
    place();
    document.fonts?.ready.then(place);
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [active]);

  // 옆으로 더 있는 쪽 끝만 흐리게 (휴대폰)
  useEffect(() => {
    const el = nav.current;
    if (!el) return;
    const fade = () => {
      el.style.setProperty('--fade-l', el.scrollLeft > 4 ? '28px' : '0px');
      el.style.setProperty('--fade-r', el.scrollLeft + el.clientWidth < el.scrollWidth - 4 ? '40px' : '0px');
    };
    fade();
    el.addEventListener('scroll', fade, { passive: true });
    window.addEventListener('resize', fade);
    return () => {
      el.removeEventListener('scroll', fade);
      window.removeEventListener('resize', fade);
    };
  }, []);

  return (
    <nav className={styles.toc} aria-label="이 페이지 목차">
      <div ref={nav} className={styles.tocTrack}>
      <span ref={mark} className={styles.tocMark} style={{ opacity: 0 }} aria-hidden="true" />
      {items.map((i) => (
        <a
          key={i.id}
          href={`#${i.id}`}
          className={i.id === active ? styles.tocActive : undefined}
          aria-current={i.id === active ? 'location' : undefined}
        >
          {i.title}
        </a>
      ))}
      </div>
    </nav>
  );
}
