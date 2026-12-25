'use client';

import { useEffect, useRef, useState } from 'react';

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // http로 열었거나 권한이 없을 때
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

/** 링크로 열 수 없는 값(카카오톡 ID 등)을 복사하는 버튼 */
export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <>
      <button
        type="button"
        className="copy"
        aria-label={`${label} 복사`}
        onClick={async () => {
          if (!(await copy(text))) return;
          setCopied(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setCopied(false), 1600);
        }}
      >
        {copied ? '복사됨' : '복사'}
      </button>
      <span className="sr-only" role="status">
        {copied ? `${label} 복사됨` : ''}
      </span>
    </>
  );
}
