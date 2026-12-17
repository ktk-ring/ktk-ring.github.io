const variants = [
  { file: 'hqdefault', width: 480 },
  { file: 'sddefault', width: 640 },
  { file: 'maxresdefault', width: 1280 },
];

export function youtubeId(href?: string) {
  return href?.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=)([\w-]{11})/)?.[1];
}

const thumbnailUrl = (id: string, file: string) => `https://i.ytimg.com/vi_webp/${id}/${file}.webp`;

/** 영상 ID → 있는 썸네일 가운데 가장 큰 폭 */
export type ThumbnailWidths = Record<string, number>;

/**
 * 영상마다 어느 크기의 썸네일까지 있는지 빌드할 때 유튜브에 물어본다.
 * 원본이 작은 영상은 큰 썸네일이 없고 회색 그림이 대신 오는데, 작업은 대시보드에서도 추가되므로 목록을 손으로 적어 둘 수 없다.
 * 확인하지 못한 크기는 쓰지 않는다 (480px은 모든 영상에 있다).
 */
export async function thumbnailWidths(ids: string[]): Promise<ThumbnailWidths> {
  const exists = async (id: string, file: string) => {
    try {
      return (await fetch(thumbnailUrl(id, file), { method: 'HEAD', signal: AbortSignal.timeout(10_000) })).ok;
    } catch {
      console.warn(`썸네일 확인 실패: ${id} ${file}`);
      return false;
    }
  };
  const widthOf = async (id: string) => {
    for (const v of [...variants].reverse()) {
      if (v.width === 480 || (await exists(id, v.file))) return v.width;
    }
    return 480;
  };
  return Object.fromEntries(await Promise.all(ids.map(async (id) => [id, await widthOf(id)] as const)));
}

/** <img>에 펼쳐 넣는 썸네일 주소. 작은 두 종류는 4:3(위아래 검은 띠)이라 CSS에서 16:9로 잘라 써야 한다 */
export function youtubeThumbnail(id: string, maxWidth = 480) {
  return {
    src: thumbnailUrl(id, 'hqdefault'),
    srcSet: variants
      .filter((v) => v.width <= maxWidth)
      .map((v) => `${thumbnailUrl(id, v.file)} ${v.width}w`)
      .join(', '),
  };
}
