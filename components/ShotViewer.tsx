'use client';

// 앱 소개 페이지의 스크린샷을 누르면 크게 보여 준다.
// 스크린샷은 그림 파일로 가는 링크(<a data-shot>)라서, Ctrl · 가운데 클릭은 그림을 새 탭으로 연다.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CLOSE_MS, EASE_IN_OUT, EASE_OUT, OPEN_MS, reducedMotion, transformTo } from './thumbMotion';
import styles from '../styles/VideoPlayer.module.css';

const captionOf = (link: HTMLAnchorElement) => link.dataset.shot ?? '';
const altOf = (link: HTMLAnchorElement) => link.dataset.alt ?? captionOf(link);

/** 그림이 화면보다 넓어 옆으로 밀어 보는 중인지 (휴대폰) */
const pans = (stage: HTMLElement | null) => !!stage && (stage.scrollWidth > stage.clientWidth + 4 || stage.scrollHeight > stage.clientHeight + 4);

/** 휴대폰에서는 그림을 화면보다 넓게 두고 옆으로 넘겨 보므로 비율이 달라 커지는 움직임을 쓸 수 없다 */
const sameRatio = (a: HTMLElement, b: HTMLElement) =>
  Math.abs(a.offsetWidth / a.offsetHeight - b.offsetWidth / b.offsetHeight) < 0.05;

const inView = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight;
};

function Viewer({ links, start, onClosed }: { links: HTMLAnchorElement[]; start: number; onClosed: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const dir = useRef(0);
  const [index, setIndex] = useState(start);
  const link = links[index];

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const scrim = scrimRef.current;
    const stage = stageRef.current;
    const caption = captionRef.current;
    if (!dialog || !scrim || !stage || !caption) return;

    closing.current = false;
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    document.documentElement.classList.add('scroll-lock');

    const animations: Animation[] = [];
    if (!reducedMotion()) {
      const fade = { duration: 360, easing: EASE_OUT };
      animations.push(
        scrim.animate([{ opacity: 0 }, { opacity: 1 }], fade),
        caption.animate([{ opacity: 0 }, { opacity: 1 }], { ...fade, delay: 160, fill: 'backwards' }),
        sameRatio(links[start], stage)
          ? stage.animate([{ transform: transformTo(links[start], stage) }, { transform: 'none' }], {
              duration: OPEN_MS,
              easing: EASE_OUT,
            })
          : stage.animate([{ opacity: 0 }, { opacity: 1 }], fade),
      );
    }
    return () => {
      animations.forEach((a) => a.cancel());
      document.documentElement.classList.remove('scroll-lock');
      if (dialog.open) dialog.close();
    };
  }, [links, start]);

  // 넘긴 그림은 왼쪽 끝부터 보여 주고, 넘긴 방향에서 살짝 밀려 들어온다
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.scrollLeft = 0;
    stage.scrollTop = 0;
    if (dir.current && !reducedMotion())
      stage.querySelector('img')?.animate([{ opacity: 0, transform: `translateX(${dir.current * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE_OUT });
  }, [index]);

  const move = useCallback(
    (by: number) => {
      if (closing.current) return;
      setIndex((i) => (i + by + links.length) % links.length);
      dir.current = by;
    },
    [links],
  );

  const close = useCallback(() => {
    const scrim = scrimRef.current;
    const stage = stageRef.current;
    const caption = captionRef.current;
    if (closing.current || !scrim || !stage || !caption) return;
    closing.current = true;
    if (reducedMotion()) {
      onClosed();
      return;
    }
    // 여는 도중에 닫아도 튀지 않도록 지금 보이는 위치에서 출발한다
    const now = getComputedStyle(stage).transform;
    const opacity = getComputedStyle(scrim).opacity;
    [stage, scrim].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    const timing = { duration: CLOSE_MS, easing: EASE_IN_OUT, fill: 'forwards' as const };
    caption.animate([{ opacity: 0 }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
    // 다른 그림으로 넘긴 뒤라 돌아갈 자리가 화면에 없으면 제자리에서 사라진다
    const back = sameRatio(link, stage) && inView(link);
    if (back) stage.animate([{ transform: now }, { transform: transformTo(link, stage) }], timing);
    else stage.animate([{ opacity: 1 }, { opacity: 0 }], { ...timing, duration: 240 });
    scrim.animate([{ opacity }, { opacity: 0 }], timing).onfinish = onClosed;
  }, [link, onClosed]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      close();
    };
    // 브라우저가 강제로 닫은 경우
    const onClose = () => {
      if (!closing.current && !dialog.open) onClosed();
    };
    const onKey = (e: KeyboardEvent) => {
      const stage = stageRef.current;
      const by = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      // 그림이 화면보다 넓으면 먼저 옆으로 밀고, 끝에서 다음 그림으로
      if (by && stage && stage.scrollWidth > stage.clientWidth + 4) {
        const room = by > 0 ? stage.scrollWidth - stage.clientWidth - stage.scrollLeft : stage.scrollLeft;
        if (room > 4) {
          stage.scrollBy({ left: by * stage.clientWidth * 0.7, behavior: reducedMotion() ? 'auto' : 'smooth' });
          e.preventDefault();
          return;
        }
      }
      if (e.key === 'ArrowLeft') move(-1);
      else if (e.key === 'ArrowRight') move(1);
      else return;
      e.preventDefault();
    };
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('close', onClose);
    dialog.addEventListener('keydown', onKey);
    return () => {
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('close', onClose);
      dialog.removeEventListener('keydown', onKey);
    };
  }, [close, move, onClosed]);

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-label="스크린샷 크게 보기">
      <div ref={scrimRef} className={styles.scrim} onClick={close} />
      <div className={`${styles.layout} ${styles.shotLayout}`}>
        <div ref={stageRef} className={`${styles.stage} ${styles.shotStage}`} onClick={() => !pans(stageRef.current) && close()}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={index} src={link.href} alt={altOf(link)} width={1600} height={1000} />
        </div>
        <div ref={captionRef} className={`${styles.caption} ${styles.shotCaption}`}>
          <p aria-live="polite">
            {captionOf(link)}
            <span>
              {index + 1} / {links.length}
            </span>
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.button} onClick={() => move(-1)} aria-label="이전 스크린샷">
              ←
            </button>
            <button type="button" className={styles.button} onClick={() => move(1)} aria-label="다음 스크린샷">
              →
            </button>
            <button ref={closeRef} type="button" className={styles.button} onClick={close}>
              닫기
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** 페이지 본문(<main>)을 감싸고, 그 안의 스크린샷을 모두 이어서 넘겨 볼 수 있게 한다 */
export default function ShotViewer({ className, children }: { className?: string; children: React.ReactNode }) {
  const rootRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<{ links: HTMLAnchorElement[]; start: number } | null>(null);
  const onClosed = useCallback(() => {
    setOpen(null);
    if (history.state?.shot) history.back();
  }, []);

  const onClick = (e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-shot]');
    if (!link || !rootRef.current) return;
    e.preventDefault();
    const links = Array.from(rootRef.current.querySelectorAll<HTMLAnchorElement>('a[data-shot]:not([aria-hidden])'));
    setOpen({ links, start: links.indexOf(link) });
    // "뒤로"를 누르면 페이지를 떠나지 않고 창만 닫히게
    history.pushState({ ...history.state, shot: true }, '');
  };

  useEffect(() => {
    if (!open) return;
    const onPop = () => setOpen(null);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [open]);

  return (
    <>
      <main id="main" ref={rootRef} className={className} onClick={onClick}>
        {children}
      </main>
      {open && <Viewer {...open} onClosed={onClosed} />}
    </>
  );
}
