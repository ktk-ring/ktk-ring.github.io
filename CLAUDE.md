# ktk-ring.github.io

개인 사이트 (www.ktkring.com). Next.js 정적 내보내기 → GitHub Pages (`gh-pages` 브랜치).

## 배포: main에 푸시하면 바로 사이트에 나간다
- `main`에 푸시되면 GitHub Actions(`.github/workflows/deploy.yml`)가 빌드해서 `gh-pages`에 올린다. 반영까지 1~2분.
- **`main`에 있는 것 = 사이트에 공개된 것.** 푸시 전에 확인을 따로 받지 않는다.
- **바로 공개하지 않을 작업은 `main`에 푸시하지 않는다.**
  - 덜 끝난 작업 · 확인이 필요한 변경 · 공개 시점을 맞춰야 하는 것(릴리스 전 소개 페이지 · 스크린샷 등)은 브랜치에 두거나 로컬 커밋으로만 둔다.
  - `main`에 올리기 전에 로컬에서 `npm run build`가 통과하는지, `npm run dev`로 화면이 맞는지 본다.
  - 여러 커밋을 한 번에 공개하려면 브랜치에 모았다가 `main`에 합친다.
- 빌드가 실패하면 `gh-pages`는 그대로라 사이트는 바뀌지 않는다. Actions의 `deploy` 실행 결과를 확인한다.
- 손으로 배포: `npm run deploy` (Actions와 같은 `scripts/deploy.mjs`). Actions가 돌지 않을 때 쓴다. `npm run deploy:dry`는 푸시 없이 준비까지만.
- `gh-pages` 브랜치는 직접 고치지 않는다 (배포 때마다 `CNAME`만 남기고 통째로 바뀐다).

## 작업 목록 (`data/works.ts`)
- 포트폴리오 작업 목록은 `data/works.ts`의 `works` 배열이다. 연도별 `// 2026` 주석 아래에 항목을 둔다.
- **이 파일은 개인 대시보드(`dashboard` 저장소)도 읽고 고친다.** 대시보드의 포트폴리오 화면이 이 배열을 읽어 보여 주고, 작업을 더하거나 고쳐 `main`에 커밋한다 (그 커밋도 바로 사이트에 나간다).
  - 대시보드는 이 파일을 글자 단위로 읽는다. `Work` 타입의 필드(`title` · `year` · `tags` · `role` · `personal` · `href`)나 배열의 모양(`export const works: Work[] = [ … ]`, 항목은 중첩 없는 객체, 작은따옴표 문자열)을 바꾸면 대시보드의 `shared/portfolio.ts`도 같이 고쳐야 한다.
  - 분류(`categories`)를 더하거나 빼면 대시보드의 분류 목록도 맞춘다.
  - 이 파일을 여기서 고친 뒤에는 푸시해 둔다 (대시보드가 옛 내용을 보고 커밋하면 충돌로 멈춘다).
