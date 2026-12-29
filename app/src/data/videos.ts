import { VideoItem } from '../types';

export const JENNY_CHANNEL_URL =
  'https://www.youtube.com/@%EC%8B%9C%EA%B3%84%ED%86%A0%EB%81%BC%EC%A0%9C%EB%8B%88%EC%8C%A4';

const channelSearch = (query: string) =>
  `${JENNY_CHANNEL_URL}/search?query=${encodeURIComponent(query)}`;

export const VIDEOS: VideoItem[] = [
  {
    id: 'vid-01',
    day: 1,
    part: 'Part 1',
    title: '시계토끼제니쌤 | 토익스피킹 노베이스 전체 가이드 & Part 1 기초',
    url: channelSearch('파트1'),
    duration: '약 15분',
    examinerFocus: '지문 뜻 몰라도 OK! 쉼표·접속사 앞 끊어 읽기와 문장 끝음 내리기만 체크하세요.',
  },
  {
    id: 'vid-02',
    day: 2,
    part: 'Part 1',
    title: '시계토끼제니쌤 | Part 1 발음·억양(나열 A↑ B↑ and C↓) & 숫자 읽기',
    url: channelSearch('발음 억양'),
    duration: '약 15분',
    examinerFocus: '단조로운 국어책 톤만 벗어나고 나열 억양 하나만 살려도 Part 1 만점 구간에 들어갑니다.',
  },
  {
    id: 'vid-03',
    day: 3,
    part: 'Part 2',
    title: '시계토끼제니쌤 | Part 2 사진 묘사 만능 템플릿 기초 (실내/사무실)',
    url: channelSearch('파트2 사진묘사'),
    duration: '약 20분',
    examinerFocus: '장소 → 중심 인물 동작 2개 → 배경 4단 틀만 외우면 30초를 침묵 없이 채울 수 있습니다.',
  },
  {
    id: 'vid-04',
    day: 4,
    part: 'Part 2',
    title: '시계토끼제니쌤 | Part 2 인물 동작(be + -ing) & 야외·상점 묘사',
    url: channelSearch('파트2 템플릿'),
    duration: '약 20분',
    examinerFocus: '사진 속 사람 동작은 무조건 is/are + ~ing! 옷차림과 표정 표현 2개만 챙기세요.',
  },
  {
    id: 'vid-05',
    day: 6,
    part: 'Part 3',
    title: '시계토끼제니쌤 | Part 3 3초 준비 즉답 공략 & 만능문장 입문',
    url: channelSearch('파트3'),
    duration: '약 20분',
    examinerFocus: '준비 시간 3초에는 영작 불가! 질문을 듣자마자 결론 1문장 + 만능문장 1개를 붙이세요.',
  },
  {
    id: 'vid-06',
    day: 7,
    part: '만능문장',
    title: '시계토끼제니쌤 | 3일 벼락치기 만능문장 모음.ZIP (암기 모드)',
    url: channelSearch('만능문장'),
    duration: '약 25분',
    examinerFocus: '시간·돈·스트레스·편리함 4대 만능문장을 귀로 듣고 입으로 따라 뱉으며 체화하세요.',
  },
  {
    id: 'vid-07',
    day: 9,
    part: 'Part 4',
    title: '시계토끼제니쌤 | Part 4 표 45초 스캔법 & 오정보 정정(Q9) 공식',
    url: channelSearch('파트4'),
    duration: '약 20분',
    examinerFocus: '표 전체 해석 금지! 제목·날짜·별표(취소/변경) 3곳만 짚어내는 눈을 기르세요.',
  },
  {
    id: 'vid-08',
    day: 11,
    part: 'Part 5',
    title: '시계토끼제니쌤 | Part 5 의견 제시 60초 4단 템플릿 완전 정복',
    url: channelSearch('파트5'),
    duration: '약 25분',
    examinerFocus: '유일한 5점 만점 문항! 서론(질문 재활용) + 이유 2개(First/Second) 틀만 잡으면 IH가 보입니다.',
  },
  {
    id: 'vid-09',
    day: 15,
    part: '만능문장',
    title: '시계토끼제니쌤 | 만능문장 모음.ZIP 시험 모드 (한→영 즉답 훈련)',
    url: channelSearch('만능문장 시험'),
    duration: '약 20분',
    examinerFocus: '한글을 듣자마자 1초 안에 영어로 튀어나와야 시험장 긴장 속에서도 침묵이 안 생깁니다.',
  },
  {
    id: 'vid-10',
    day: 16,
    part: 'Part 5',
    title: '시계토끼제니쌤 | 최신 기출 실전 모의고사 풀세트 풀이',
    url: channelSearch('모의고사'),
    duration: '약 30분',
    examinerFocus: '실제 시험과 같은 20분 호흡으로 11문항을 끊기지 않고 완주하는 감각을 익히세요.',
  },
  {
    id: 'vid-11',
    day: 19,
    part: '만능문장',
    title: '시계토끼제니쌤 | 시험 직전 벼락치기 최종 총정리',
    url: channelSearch('벼락치기'),
    duration: '약 20분',
    examinerFocus: '새로운 표현 욕심 금지! 이미 외운 핵심 만능문장 20개만 매끄럽게 다듬으세요.',
  },
];
