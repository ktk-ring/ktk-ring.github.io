'use client';

// Editables 페이지 목차. 지금 보고 있는 섹션을 강조하고, 휴대폰(한 줄 · 옆으로 넘김)에서는
// 강조된 버튼이 보이도록 목차만 옆으로 넘긴다 (페이지 스크롤은 건드리지 않음).

import { useEffect, useRef, useState } from 'react';
import styles from '../styles/Editables.module.css';

export default function EditablesToc({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState<string | null>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    // 화면 위쪽 1/3 지점을 지난 마지막 섹션을 지금 섹션으로. 첫 섹션보다 위에 있으면 아무것도 강조하지 않는다
    const update = () => {
      const line = window.innerHeight / 3;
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
    el.scrollTo({ left: link ? link.offsetLeft - (el.clientWidth - link.offsetWidth) / 2 : 0, behavior: 'smooth' });
  }, [active]);

  return (
    <nav ref={nav} className={styles.toc} aria-label="기능">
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
    </nav>
  );
}
