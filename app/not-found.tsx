import type { Metadata } from 'next';
import Link from 'next/link';
import styles from '../styles/NotFound.module.css';

// 없는 주소라 레이아웃의 대표 주소(홈)를 물려받지 않게 비운다. noindex는 Next가 넣는다
export const metadata: Metadata = {
  title: '페이지를 찾을 수 없음 | 김태균',
  description: '주소가 바뀌었거나 삭제된 페이지',
  alternates: { canonical: null },
};

const step = (i: number) => ({ '--i': i }) as React.CSSProperties;

export default function NotFound() {
  return (
    <main id="main" className="container">
      <header className="hero">
        <p className="eyebrow reveal" style={step(0)}>404</p>
        <h1 className="reveal" style={step(1)}>페이지를 찾을 수 없음</h1>
        <p className="role reveal" style={step(2)}>주소가 바뀌었거나 삭제된 페이지</p>

        <nav className={`${styles.links} reveal`} style={step(3)} aria-label="이동할 페이지">
          <Link href="/">홈 <span className="nudge">→</span></Link>
          <Link href="/portfolio/">작업 포트폴리오 <span className="nudge">→</span></Link>
          <Link href="/apps/">앱 및 서비스 <span className="nudge">→</span></Link>
        </nav>
      </header>
    </main>
  );
}
