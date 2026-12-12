'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import styles from '../styles/VideoPlayer.module.css';

export interface PlayingVideo {
  id: string;
  title: string;
  meta: string;
  href: string;
  /** 누른 카드의 썸네일. 여기서 커지고, 닫으면 여기로 돌아간다 */
  thumb: HTMLImageElement;
}

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
const OPEN_MS = 640;
const CLOSE_MS = 440;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 플레이어를 썸네일 자리에 겹쳐 놓는 transform (둘 다 16:9라 찌그러지지 않는다) */
function transformTo(thumb: HTMLElement, stage: HTMLElement) {
  const a = thumb.getBoundingClientRect();
  const b = stage.getBoundingClientRect();
  return `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})`;
}

/**
 * 카드의 썸네일이 그대로 커져 플레이어가 되는 영상 창.
 * 커지는 동안에는 썸네일만 움직이고, 다 커진 뒤에 유튜브를 불러와 겹쳐 나타나게 한다.
 */
export default function VideoPlayer({ video, onClosed }: { video: PlayingVideo; onClosed: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // 카드 안의 틀(넘침을 자르는 상자)을 기준으로 잡아, 호버로 확대된 이미지와 상관없이 자리가 맞는다
  const frame = video.thumb.parentElement ?? video.thumb;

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
    if (reducedMotion()) {
      setReady(true);
    } else {
      const grow = stage.animate([{ transform: transformTo(frame, stage) }, { transform: 'none' }], {
        duration: OPEN_MS,
        easing: EASE_OUT,
      });
      grow.onfinish = () => setReady(true);
      animations.push(
        grow,
        scrim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: EASE_OUT }),
        caption.animate(
          [
            { opacity: 0, transform: 'translateY(12px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 640, delay: 220, easing: EASE_OUT, fill: 'backwards' },
        ),
      );
    }
    // 썸네일이 빠져나간 자리는 비워 둔다
    video.thumb.style.visibility = 'hidden';

    return () => {
      animations.forEach((a) => a.cancel());
      video.thumb.style.visibility = '';
      document.documentElement.classList.remove('scroll-lock');
      if (dialog.open) dialog.close();
    };
  }, [video, frame]);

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
    stage.getAnimations().forEach((a) => a.cancel());
    scrim.getAnimations().forEach((a) => a.cancel());
    const target = transformTo(frame, stage);
    setReady(false);
    setLoaded(false);

    caption.animate([{ opacity: 0 }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
    scrim.animate([{ opacity }, { opacity: 0 }], { duration: CLOSE_MS, easing: EASE_IN_OUT, fill: 'forwards' });
    stage.animate([{ transform: now }, { transform: target }], {
      duration: CLOSE_MS,
      easing: EASE_IN_OUT,
      fill: 'forwards',
    }).onfinish = onClosed;
  }, [frame, onClosed]);

  // Esc나 안드로이드 뒤로 가기로 닫을 때도 돌아가는 애니메이션을 거친다
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      close();
    };
    // 브라우저가 강제로 닫은 경우
    const onClose = () => {
      if (!closing.current) onClosed();
    };
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('close', onClose);
    return () => {
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('close', onClose);
    };
  }, [close, onClosed]);

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="video-title">
      <div ref={scrimRef} className={styles.scrim} onClick={close} />
      <div className={styles.layout}>
        <div ref={stageRef} className={styles.stage}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.poster} src={video.thumb.currentSrc || video.thumb.src} alt="" />
          {ready && (
            <iframe
              className={`${styles.iframe} ${loaded ? styles.loaded : ''}`}
              src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => setLoaded(true)}
            />
          )}
        </div>
        <div ref={captionRef} className={styles.caption}>
          <div className={styles.text}>
            <h2 id="video-title">{video.title}</h2>
            <p>{video.meta}</p>
          </div>
          <div className={styles.actions}>
            <a href={video.href} target="_blank" rel="noopener noreferrer" className={styles.button}>
              YouTube <span aria-hidden="true">↗</span>
            </a>
            <button ref={closeRef} type="button" className={styles.button} onClick={close}>
              닫기
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
