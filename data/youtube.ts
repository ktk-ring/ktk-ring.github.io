/** 원본 영상이 저해상도라 1280px 썸네일이 없는 영상. 값은 있는 것 중 가장 큰 폭 */
const maxThumbnailWidth: Record<string, 480 | 640> = {
  Gwu9GfDshcM: 480, // 개화 타이포 모션
  jK8eWyysF_o: 640, // soyoung - 도마도
};

const variants = [
  { file: 'hqdefault', width: 480 },
  { file: 'sddefault', width: 640 },
  { file: 'maxresdefault', width: 1280 },
];

export function youtubeId(href?: string) {
  return href?.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=)([\w-]{11})/)?.[1];
}

/** <img>에 펼쳐 넣는 썸네일 주소. 작은 두 종류는 4:3(위아래 검은 띠)이라 CSS에서 16:9로 잘라 써야 한다 */
export function youtubeThumbnail(id: string) {
  const url = (file: string) => `https://i.ytimg.com/vi_webp/${id}/${file}.webp`;
  const max = maxThumbnailWidth[id] ?? 1280;
  return {
    src: url('hqdefault'),
    srcSet: variants
      .filter((v) => v.width <= max)
      .map((v) => `${url(v.file)} ${v.width}w`)
      .join(', '),
  };
}
