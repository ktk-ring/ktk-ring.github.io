'use client';

// 3D 뷰어 그림: 같은 모델의 재질 ↔ UV 체커를 한 자리에서 바꿔 본다

import { useState } from 'react';
import styles from '../styles/Editables.module.css';

const VIEWS = [
  { id: 'viewer', label: '재질', alt: '랜턴 모델의 재질과 실제 크기, 폴리곤 수를 보여 주는 3D 뷰어 화면' },
  { id: 'checker', label: 'UV 체커', alt: '랜턴 모델에 UV 체커를 입힌 3D 뷰어 화면' },
];

export default function EditablesModel() {
  const [view, setView] = useState('viewer');
  return (
    <figure data-reveal="">
      <div className={styles.model}>
        {VIEWS.map((v) => (
          <a
            key={v.id}
            href={`/editables/${v.id}.webp`}
            data-shot={v.label}
            data-alt={v.alt}
            className={`${styles.zoom} ${v.id === view ? '' : styles.off}`}
            tabIndex={v.id === view ? undefined : -1}
            aria-hidden={v.id === view ? undefined : true}
            aria-label={`${v.alt}. 크게 보기`}
          >
            <img src={`/editables/${v.id}-crop.webp`} alt="" width={1520} height={1020} loading="lazy" />
          </a>
        ))}
      </div>
      <div className={styles.switch} role="group" aria-label="모델 보기" data-on={view === 'viewer' ? 0 : 1}>
        {VIEWS.map((v) => (
          <button key={v.id} type="button" aria-pressed={v.id === view} onClick={() => setView(v.id)}>
            {v.label}
          </button>
        ))}
      </div>
    </figure>
  );
}
