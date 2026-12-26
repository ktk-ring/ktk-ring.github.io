import type { Metadata } from 'next';
import Link from 'next/link';
import EditablesDownload from '../../components/EditablesDownload';
import EditablesToc from '../../components/EditablesToc';
import EditablesModel from '../../components/EditablesModel';
import RevealOnScroll from '../../components/RevealOnScroll';
import ShotViewer from '../../components/ShotViewer';
import styles from '../../styles/Editables.module.css';

const TITLE = 'Editables | make editable';
const DESCRIPTION =
  '3D · 모션 · 언리얼 작업을 위한 도구 모음. 렌더 점검, 영상 변환, 파일 이름 정리, SVN, 텍스처 맵까지 한 앱에서. Windows · macOS용, 무료';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/editables/' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/editables/',
    siteName: '김태균 · KTK RING',
    locale: 'ko_KR',
    type: 'website',
    images: [{ url: '/editables/og.png', width: 1200, height: 630, alt: 'Editables · make editable 작업공간' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/editables/og.png'] },
};

const TOC = [
  { id: 'media', title: '미디어' },
  { id: 'renamer', title: '리네이머' },
  { id: 'vcs', title: '형상관리' },
  { id: 'texture', title: '텍스처 도구' },
  { id: 'pipeline', title: '3D 뷰어' },
  { id: 'team', title: '팀에서 쓰기' },
  { id: 'install', title: '설치' },
];

/** 페이지에는 필요한 부분만 잘라 보여 주고(crop), 누르면 앱 화면 전체(full)를 연다 */
function Shot({ full, crop, phone, w, h, name, alt, eager }: { full: string; crop: string; phone?: string; w: number; h: number; name: string; alt: string; eager?: boolean }) {
  return (
    <a href={`/editables/${full}.webp`} data-shot={name} data-alt={alt} className={styles.zoom} aria-label={`${alt}. 크게 보기`}>
      <picture>
        {/* 휴대폰에서는 글자가 읽히게 더 좁게 자른 그림 */}
        {phone && <source media="(max-width: 720px)" srcSet={`/editables/${phone}.webp`} />}
        <img src={`/editables/${crop}.webp`} alt="" width={w} height={h} loading={eager ? undefined : 'lazy'} />
      </picture>
      <span className={styles.zoomMark} aria-hidden="true">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9.5 2.5h4v4M13.5 2.5l-4.5 4.5M6.5 13.5h-4v-4M2.5 13.5L7 9" />
        </svg>
      </span>
    </a>
  );
}

function Points({ items }: { items: [string, string][] }) {
  return (
    <ul className={styles.points}>
      {items.map(([title, text]) => (
        <li key={title}>
          <b>{title}</b>
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}

function More({ label, items }: { label: string; items: [string, string][] }) {
  return (
    <details className={styles.more}>
      <summary>
        <span>{label}</span>
      </summary>
      <dl>
        {items.map(([title, text]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

const MAPS = [
  ['BC', 'Base Color'],
  ['N', 'Normal'],
  ['H', 'Height'],
  ['R', 'Roughness'],
  ['AO', 'AO'],
  ['ORM', 'ORM'],
];

export default function EditablesPage() {
  return (
    <ShotViewer className={styles.page}>
      <section className={styles.hero}>
        <div className={`${styles.heroText} reveal`}>
          <img className={styles.logo} src="/editables/icon.svg" alt="" width={88} height={88} />
          <h1>Editables</h1>
          <p className={styles.studio}>
            <b>make editable</b> 작업공간
          </p>
          <p className={styles.lead}>
            3D · 모션 · 언리얼 작업을 위한 도구 모음입니다. 렌더 점검과 영상 변환부터 파일 이름 정리, SVN, 텍스처 맵까지 한 앱에서 합니다.
          </p>
          <EditablesDownload />
        </div>
        <figure className={`${styles.heroShot} reveal`} style={{ ['--i' as string]: 2 }}>
          <Shot full="hero" crop="hero" w={1600} h={1000} name="미리보기" alt="렌더 시퀀스를 프레임 번호와 함께 재생하는 미리보기 화면" eager />
        </figure>
      </section>

      <EditablesToc items={TOC} />
      <RevealOnScroll />

      <section id="media" className={styles.module}>
        <header className={styles.head}>
          <h2>미디어</h2>
          <p>렌더가 끝난 뒤에 하는 일을 모았습니다. 빠진 프레임을 찾고, 시퀀스를 영상으로 바꾸고, 버전을 나란히 비교합니다.</p>
        </header>
        <figure className={styles.wide} data-reveal>
          <Shot full="compare" crop="compare-crop" phone="compare-phone" w={2424} h={1360} name="비교" alt="같은 샷의 두 버전을 A/B로 나눠 비교하는 화면" />
          <figcaption>
            <b>비교</b> 두 버전을 A/B로 나눠 같은 프레임에서 봅니다. 격자로는 9개까지 함께 재생합니다.
          </figcaption>
        </figure>
        <div className={styles.cards3}>
          <figure data-reveal>
            <Shot full="check" crop="check-crop" w={716} h={537} name="렌더 점검" alt="빠진 프레임과 깨진 파일을 찾아 다시 렌더할 번호를 보여 주는 화면" />
            <figcaption>
              <b>렌더 점검</b> 빠지거나 깨진 프레임을 찾고, 다시 렌더할 번호를 복사합니다.
            </figcaption>
          </figure>
          <figure data-reveal>
            <Shot full="sequence" crop="sequence-crop" w={716} h={537} name="이미지 시퀀스" alt="이미지 시퀀스를 영상으로 바꾸는 화면" />
            <figcaption>
              <b>이미지 시퀀스</b> EXR · PNG 시퀀스와 영상을 서로 바꿉니다.
            </figcaption>
          </figure>
          <figure data-reveal>
            <Shot full="encode" crop="encode-crop" w={716} h={537} name="인코딩" alt="프리셋을 골라 여러 영상을 한 번에 변환하는 화면" />
            <figcaption>
              <b>인코딩</b> 여러 파일을 한 번에 변환하고, 자주 쓰는 설정은 프리셋으로 저장합니다.
            </figcaption>
          </figure>
        </div>
        <More
          label="미디어 기능 모두 보기"
          items={[
            ['미리보기', '프레임 단위 이동, 크게 보기, 지금 화면을 PNG로 저장, 구간을 GIF나 영상으로 저장'],
            ['영상 변환', 'MP4 · MOV · MKV · WebM · GIF, 오디오와 자막 트랙 선택'],
            ['빠른 변환', 'NVIDIA 그래픽 카드와 Mac에서 H.265 원본을 그래픽 카드로 읽기'],
            ['이미지 변환', 'PNG · JPG · WebP · TIFF · AVIF · EXR, 크기와 품질 지정'],
            ['렌더 점검', '빠진 프레임, 빈 파일, 깨진 파일, 해상도가 다른 프레임 찾기'],
            ['색 변환', '리니어 EXR · ACEScct를 ACES 1.2 · 1.3 · 2.0 출력 변환으로 보기와 변환, UE5용 OCIO 설정 내보내기'],
            ['HDR', 'HDR 영상을 SDR로 바꿔 미리보기와 변환'],
            ['비교 저장', '격자나 A/B 화면을 그대로 영상이나 이미지로 저장'],
          ]}
        />
      </section>

      <section id="renamer" className={styles.module}>
        <div className={styles.split}>
          <div className={styles.side}>
            <h2>리네이머</h2>
            <p>파일 수백 개의 이름을 규칙대로 한 번에 바꿉니다. 바뀔 이름을 먼저 보고 적용합니다.</p>
            <Points
              items={[
                ['미리보기', '바뀌는 글자를 파일마다 강조합니다.'],
                ['되돌리기', '적용한 뒤에도 전부 또는 일부만 되돌립니다.'],
                ['UE5 네이밍', '파일 종류에 맞춰 T_ · SM_ · A_를 붙입니다.'],
              ]}
            />
          </div>
          <figure data-reveal>
            <Shot full="renamer" crop="renamer-crop" phone="renamer-phone" w={1376} h={860} name="리네이머" alt="현재 이름과 새 이름을 나란히 보여 주고 바뀐 글자를 강조한 화면" />
          </figure>
        </div>
        <More
          label="리네이머 기능 모두 보기"
          items={[
            ['규칙', '찾아 바꾸기, 앞뒤에 붙이기, 번호 매기기(폴더마다 새로 매기기), 대소문자, 공백과 특수문자 정리'],
            ['시퀀스', '이미지 시퀀스의 번호 다시 매기기'],
            ['이름 표', '엑셀로 정리한 이름 표(CSV)대로 바꾸기'],
            ['사본 만들기', '원본은 그대로 두고 새 이름으로 사본 만들기'],
          ]}
        />
      </section>

      <section id="vcs" className={styles.module}>
        <div className={`${styles.split} ${styles.flip}`}>
          <div className={styles.side}>
            <h2>형상관리</h2>
            <p>SVN 팀 저장소의 파일을 받고, 올리고, 잠급니다. 같은 에셋을 두 사람이 동시에 고치는 일을 막습니다.</p>
            <Points
              items={[
                ['먼저 잠그기', '고칠 파일을 찾아 잠그고, 누가 무엇을 잠갔는지 봅니다.'],
                ['충돌 알림', '업데이트하기 전에 겹치는 파일을 알려 줍니다.'],
                ['커밋 전 검사', '큰 파일과 잠그지 않은 에셋을 미리 찾습니다.'],
              ]}
            />
            <p className={styles.note}>Windows에는 svn이 함께 설치됩니다. Mac은 Homebrew로 svn을 따로 설치합니다.</p>
          </div>
          <figure data-reveal>
            <Shot full="vcs" crop="vcs-crop" phone="vcs-phone" w={1508} h={942} name="형상관리" alt="작업 사본의 바뀐 파일과 충돌을 보여 주는 화면" />
          </figure>
        </div>
        <More
          label="형상관리 기능 모두 보기"
          items={[
            ['매일 하는 일', '바뀐 파일 확인, 커밋, 업데이트, 잠금, 되돌리기, 바뀐 내용 보기'],
            ['충돌 해결', '겹친 변경을 누가 언제 올렸는지 보고 선택. 선택하지 않은 쪽이 내 파일이면 휴지통에 남김'],
            ['기록', '파일을 이전 버전으로 되돌리기'],
            ['잠금 현황', '저장소 전체의 잠금 보기, 오래된 잠금 정리'],
            ['팀 준비', '팀 저장소 받기, UE5 에셋을 잠가야만 고칠 수 있게 설정'],
            ['커밋 전 검사', '쓸 수 없는 이름, 큰 파일, 잠그지 않은 에셋, 에셋 접두사'],
          ]}
        />
      </section>

      <section id="texture" className={styles.module}>
        <header className={styles.head}>
          <h2>텍스처 도구</h2>
          <p>이미지 한 장으로 PBR 맵을 만들고, 구, 큐브, 평면에 입혀 바로 확인합니다.</p>
        </header>
        <figure className={styles.wide} data-reveal>
          <Shot full="texture" crop="texture-crop" w={2424} h={1360} name="맵 만들기" alt="벽돌 이미지로 만든 맵을 구에 입혀 확인하는 화면" />
        </figure>
        <ul className={styles.maps} aria-label="이미지 한 장에서 만든 맵" data-reveal>
          {MAPS.map(([file, label]) => (
            <li key={file}>
              <img src={`/editables/map-${file}.webp`} alt="" width={480} height={480} loading="lazy" />
              <span>{label}</span>
            </li>
          ))}
        </ul>
        <More
          label="텍스처 기능 모두 보기"
          items={[
            ['심리스', '이어 붙여도 이음매가 보이지 않는 타일 만들기'],
            ['채널 패킹', '여러 이미지의 채널을 골라 한 장으로 합치기'],
            ['비교', '프리셋 값과 고친 값을 버튼 하나로 비교'],
            ['저장', '언리얼 이름 규칙(T_이름_N)으로 PNG · TGA · TIFF 저장'],
          ]}
        />
      </section>

      <section id="pipeline" className={styles.module}>
        <div className={styles.split}>
          <div className={styles.side}>
            <h2>3D 뷰어</h2>
            <p>모델을 열어 실제 크기, 폴리곤 수, 재질, UV를 확인합니다. FBX · OBJ · glTF · STL을 엽니다.</p>
            <Points
              items={[
                ['UV 확인', '체커를 입히고, 메시마다 UV를 펼쳐 봅니다.'],
                ['실제 크기', '원본 단위를 고르면 실제 크기로 표시합니다.'],
                ['자동으로 다시 읽기', '모델을 다시 내보내면 바로 바뀝니다.'],
              ]}
            />
            <p className={styles.note}>앱의 파이프라인 모듈에 있습니다.</p>
          </div>
          <EditablesModel />
        </div>
        <More
          label="3D 뷰어 기능 모두 보기"
          items={[
            ['보기', '재질, 점토, UV 체커, Normal, 와이어프레임'],
            ['UV', '메시별 UV 펼침, 0~1을 벗어난 곳 표시'],
            ['텍스처', '재질마다 쓰는 텍스처 표시, 찾지 못한 텍스처는 폴더를 선택해 연결'],
          ]}
        />
      </section>

      <section id="team" className={`${styles.module} ${styles.quiet}`}>
        <h2>팀에서 쓰기</h2>
        <dl className={styles.grid2}>
          <div>
            <dt>프리셋 공유</dt>
            <dd>자주 쓰는 설정을 파일이나 팀 공유 폴더로 함께 씁니다.</dd>
          </div>
          <div>
            <dt>명령줄 도구</dt>
            <dd>같은 기능을 터미널, 자동화 스크립트, AI 에이전트에서 씁니다. editables-cli가 함께 설치됩니다.</dd>
          </div>
          <div>
            <dt>작업 알림</dt>
            <dd>긴 작업이 끝나면 알려 주고, 실패한 작업은 그 자리에서 다시 시도합니다.</dd>
          </div>
          <div>
            <dt>Writables 연동</dt>
            <dd>
              같은 스튜디오의 <Link href="/apps/">팀 업무 · 영상 리뷰 서비스</Link>(초대 방식)에 리뷰용 영상을 올리고 업무를 연결합니다. 없어도 모든 모듈을 쓸 수 있습니다.
            </dd>
          </div>
        </dl>
      </section>

      <section id="install" className={styles.install}>
        <h2>설치</h2>
        <EditablesDownload />
        <div className={styles.cards}>
          <div className={styles.card}>
            <h3>Windows</h3>
            <p>
              받은 <code>Editables-Setup</code>을 실행합니다. FFmpeg와 svn이 함께 설치되어 인터넷 없이도 쓸 수 있습니다.
            </p>
            <p>
              코드 서명을 받지 않은 앱이라 처음 한 번 “Windows의 PC 보호” 창이 뜹니다. <b>추가 정보 → 실행</b>을 누릅니다.
            </p>
          </div>
          <div className={styles.card}>
            <h3>macOS</h3>
            <p>
              DMG를 열어 Editables를 <b>응용 프로그램</b> 폴더로 끌어 놓습니다. 처음 켤 때 FFmpeg를 한 번 받습니다(약 120MB).
            </p>
            <p>
              Apple 공증을 받지 않은 앱이라 처음에는 막힙니다. <b>시스템 설정 → 개인정보 보호 및 보안 → 그래도 열기</b>를 누릅니다.
            </p>
            <details className={styles.fix}>
              <summary>“손상되었기 때문에 열 수 없습니다”가 나오면</summary>
              <p>터미널에서 실행한 뒤 다시 엽니다.</p>
              <pre>
                <code>xattr -dr com.apple.quarantine /Applications/Editables.app</code>
              </pre>
            </details>
          </div>
          <div className={styles.card}>
            <h3>업데이트</h3>
            <p>
              새 버전이 나오면 앱이 바뀐 점과 함께 알려 줍니다. <b>설치 후 다시 시작</b>을 누르면 끝납니다.
            </p>
          </div>
        </div>
        <p className={styles.license}>
          Editables는 무료로 쓸 수 있습니다. 소스 코드는 공개하지 않으며, 모든 권리는 make editable의 김태균에게 있습니다. 함께 들어 있는 외부 구성 요소의 라이선스는{' '}
          <a href="https://github.com/ktk-ring/editables-releases/blob/main/THIRD-PARTY-NOTICES.md">오픈소스 고지</a>에 있습니다.
        </p>
        <p className={styles.maker}>
          만든 사람 김태균 · <Link href="/portfolio/">다른 작업 보기</Link> · <a href="/#contact">문의하기</a>
        </p>
      </section>
    </ShotViewer>
  );
}
