import { MockQuestion } from '../types';

export const MOCK_QUESTIONS: MockQuestion[] = [
  {
    id: 'mq-p1-01',
    day: 1,
    part: 'Part 1',
    title: 'Part 1 · 매장 안내 방송 읽기',
    prepSeconds: 45,
    speakSeconds: 45,
    prompt:
      'Welcome to Green Mart! Today, we are offering special discounts on fresh fruits, vegetables, and bakery items. If you have any questions, please visit our customer service desk near the main entrance. Thank you for shopping with us.',
    koreanHint: '나열 구문(fruits↑, vegetables↑, and bakery items↓) 억양과 쉼표 앞 끊어 읽기에 집중하세요.',
    requiredKeywords: ['welcome', 'discounts', 'fruits', 'vegetables', 'questions', 'customer', 'entrance'],
    minWordCount: 30,
    sampleAnswer:
      'Welcome to Green Mart! Today, / we are offering special discounts / on fresh fruits, vegetables, and bakery items. / If you have any questions, / please visit our customer service desk / near the main entrance. / Thank you for shopping with us.',
    rubricChecklist: [
      '3초 이상 멈추거나 당황하지 않고 끝까지 읽었는가?',
      'fruits(↑), vegetables(↑), and bakery items(↓) 나열 억양을 살렸는가?',
      '쉼표와 전치사 앞에서 자연스럽게 끊어 읽었는가?',
      'discounts, items, questions 끝의 -s 발음을 살렸는가?',
    ],
    feedbackPass: {
      reassure: '아주 훌륭합니다! 노베이스 단계에서 끊어 읽기와 나열 억양을 챙겼다면 이미 Part 1 합격선입니다.',
      diagnosis: '채점관 귀에 리듬감 있고 명료하게 전달되어 발음·억양 점수가 안정적으로 확보됩니다.',
      prescription: '이 리듬 그대로 다음 연습에서도 문장 끝(마침표) 톤을 확실히 내려 마무리하세요.',
    },
    feedbackNeedsWork: {
      reassure: '처음에 혀가 꼬이거나 단어를 살짝 놓쳐도 괜찮습니다. 끝까지 읽으려 시도한 것 자체가 좋은 출발입니다.',
      diagnosis: '단조로운 톤으로 쭉 읽거나 모르는 단어에서 멈추면 Part 1 점수가 2점 이하로 머무릅니다.',
      prescription: '준비 시간 45초 동안 딱 2가지만 표시하세요: 쉼표 뒤 끊어 읽기(/)와 나열 억양(A↑, B↑, and C↓)!',
    },
  },
  {
    id: 'mq-p2-01',
    day: 3,
    part: 'Part 2',
    title: 'Part 2 · 카페/사무실 실내 사진 묘사',
    prepSeconds: 45,
    speakSeconds: 30,
    prompt:
      '[상황 이미지] 밝은 카페 테이블에 남녀 2명이 앉아 있습니다. 왼쪽 여자는 캐주얼한 셔츠를 입고 노트북 화면을 보며 미소 짓고 있고, 오른쪽 남자는 커피잔을 들고 이야기하고 있습니다. 배경에는 큰 창문과 화분들이 보입니다.',
    koreanHint: '4단 고정 틀: ① 실내/장소 → ② 왼쪽 여자(wearing/looking) → ③ 오른쪽 남자(holding/talking) → ④ 배경 + 마무리 분위기',
    requiredKeywords: ['picture', 'indoors', 'woman', 'laptop', 'man', 'coffee', 'background'],
    minWordCount: 25,
    sampleAnswer:
      'This is a picture taken indoors at a cafe. There are two people sitting at a table. On the left, a woman wearing a casual shirt is looking at her laptop and smiling. On the right, a man is holding a cup of coffee and talking to her. In the background, I can see large windows and some plants. Overall, the atmosphere looks very peaceful.',
    rubricChecklist: [
      '3초 이상 침묵 없이 30초를 이어 말했는가?',
      '장소(indoors/cafe)와 중심 인물 2명의 동작을 말했는가?',
      '인물 동작에 현재진행형(is + ~ing)을 사용했는가?',
      '배경 또는 마무리 분위기 문장(Overall...)까지 말했는가?',
    ],
    feedbackPass: {
      reassure: '완벽한 4단 구조입니다! 쉬운 단어만 썼는데도 사진 장면이 채점관 머릿속에 선명하게 그려집니다.',
      diagnosis: '장소·인물 동작·배경이 논리적으로 이어져 Part 2 고득점(3점) 기준을 충족합니다.',
      prescription: '실전에서도 새로운 문장을 만들지 말고 오늘 쓴 4단 틀에 인물 동작만 바꿔 끼우세요.',
    },
    feedbackNeedsWork: {
      reassure: '30초가 생각보다 길게 느껴질 수 있습니다. 중간에 단어가 안 떠올라도 당황하지 마세요.',
      diagnosis: '세부 사물(컵 색깔 등)을 설명하려다 멈추는 것이 가장 흔한 감점 패턴입니다.',
      prescription: '막힐 땐 무조건 "She is wearing a casual shirt and smiling."과 "Overall, the atmosphere looks very peaceful."로 시간을 채우세요.',
    },
  },
  {
    id: 'mq-p3-01',
    day: 7,
    part: 'Part 3',
    title: 'Part 3 (Q7 · 30초) · 온라인 쇼핑 vs 오프라인 쇼핑',
    prepSeconds: 3,
    speakSeconds: 30,
    prompt:
      'Do you prefer shopping online or shopping at a store? Give reasons for your answer.',
    koreanHint: '준비 시간 단 3초! 결론 선언 → First(시간 절약/편리함 카드) → Second(돈 절약 카드) 순서로 바로 내뱉으세요.',
    requiredKeywords: ['prefer', 'online', 'first', 'convenient', 'save', 'time', 'second', 'money'],
    minWordCount: 25,
    sampleAnswer:
      'I prefer shopping online. First, it is very convenient to use. I can save a lot of time because I do not have to go outside. I can use it anytime and anywhere. Second, I can save a lot of money. The price is very reasonable online. For these reasons, I prefer shopping online.',
    rubricChecklist: [
      '3초 준비 후 바로 입을 열어 침묵 없이 시작했는가?',
      '온라인/오프라인 중 선호 입장을 첫 문장에 명확히 밝혔는가?',
      '만능문장(시간·편리함 또는 돈 절약)을 2개 이상 활용했는가?',
      'First, Second 같은 연결어로 30초를 채웠는가?',
    ],
    feedbackPass: {
      reassure: '준비 3초의 압박을 이겨내고 바로 입을 뗀 점이 정말 대단합니다!',
      diagnosis: '질문에 정확히 답했고, First/Second 연결어와 만능문장이 매끄럽게 이어졌습니다.',
      prescription: 'Q7은 지금처럼 "결론 + 만능카드 2개" 공식만 유지하면 어떤 주제가 나와도 안전합니다.',
    },
    feedbackNeedsWork: {
      reassure: '준비 3초는 누구에게나 짧습니다. 처음엔 머리가 하얘지는 게 아주 자연스럽습니다.',
      diagnosis: '질문을 듣고 즉흥 영작을 시도하면 3~5초 침묵이 생겨 점수가 크게 깎입니다.',
      prescription: '질문에 online이 들리면 반사적으로 "I prefer shopping online. First, it is very convenient. I can save a lot of time."을 바로 꺼내세요.',
    },
  },
  {
    id: 'mq-p4-01',
    day: 9,
    part: 'Part 4',
    title: 'Part 4 (Q9 · 15초) · 일정표 오정보 정정하기',
    prepSeconds: 45,
    speakSeconds: 15,
    prompt:
      'I heard that the Marketing Strategy Workshop will be held at 2:00 PM. Is that right?',
    koreanHint: '표에서 별표(*) 취소/변경 표시를 찾으세요! "Actually, that is not right. According to the schedule..." 패턴 사용!',
    requiredKeywords: ['not right', 'schedule', 'workshop', 'canceled', '4'],
    minWordCount: 12,
    tableData: {
      header: 'Annual Business Conference — May 15 (Grand Hotel)',
      rows: [
        { col1: '10:00 AM', col2: 'Opening Speech — Sarah Kim (Hall A)' },
        { col1: '1:00 PM', col2: 'Digital Trends — David Park (Room 201)' },
        { col1: '2:00 PM', col2: 'Marketing Strategy Workshop', note: '* Canceled (Moved to 4:00 PM)' },
      ],
    },
    sampleAnswer:
      'Actually, that is not right. According to the schedule, the Marketing Strategy Workshop at 2:00 PM was canceled and moved to 4:00 PM.',
    rubricChecklist: [
      '3초 이상 망설이지 않고 정정 문장으로 시작했는가?',
      '오정보임을 명확히 밝혔는가? (Actually, that is not right.)',
      '표에 적힌 변경 사항(canceled / moved to 4:00 PM)을 정확히 전달했는가?',
      '15초 안에 핵심 정보를 빠짐없이 말했는가?',
    ],
    feedbackPass: {
      reassure: '정확합니다! 표의 함정(별표 변경사항)을 정확히 잡아내셨어요.',
      diagnosis: 'Part 4 채점의 생명인 정보 정확성(Relevance & Completeness)을 완벽하게 챙겼습니다.',
      prescription: '실전에서도 표 읽기 45초 동안 별표(*)와 취소선부터 눈으로 스캔하는 습관을 유지하세요.',
    },
    feedbackNeedsWork: {
      reassure: '표에서 정보를 찾느라 15초가 금방 지나갔을 수 있습니다. 익숙해지면 가장 점수 따기 쉬운 파트입니다.',
      diagnosis: '변경된 시간(4:00 PM)이나 취소(canceled) 사실을 누락하면 내용 점수가 크게 깎입니다.',
      prescription: '오정보 정정 질문엔 무조건 "Actually, that is not right. According to the schedule, ..."을 먼저 뱉으며 시간을 버세요.',
    },
  },
  {
    id: 'mq-p5-01',
    day: 12,
    part: 'Part 5',
    title: 'Part 5 (Q11 · 60초) · 재택근무 찬반 의견 제시',
    prepSeconds: 45,
    speakSeconds: 60,
    prompt:
      'Do you agree or disagree with the following statement? Working from home is better than working in an office. Use specific reasons and examples to support your opinion.',
    koreanHint: '60초 4단 공식: 서론(동의 선언) → First(시간·편리함 카드) → Second(스트레스 해소 카드) → 결론(For these reasons...)',
    requiredKeywords: ['agree', 'home', 'first', 'save', 'time', 'second', 'stress', 'reasons'],
    minWordCount: 40,
    sampleAnswer:
      'I strongly agree that working from home is better than working in an office for two main reasons. First of all, I can save a lot of time and money. I do not have to go outside or commute every day. For example, when I work from home, I can save two hours a day and use the extra time for other things. Second, it helps me relieve my stress. I can work in a comfortable place and refresh my mind. It makes my life much easier and gives me a lot of energy. For these reasons, I believe working from home is the best choice.',
    rubricChecklist: [
      '서론에서 찬성/반대 입장을 명확하게 선언했는가?',
      'First, Second 연결어로 이유를 2가지 이상 제시했는가?',
      '외운 만능문장(시간·돈·스트레스 등)을 3개 이상 자연스럽게 결합했는가?',
      '3초 이상 침묵 없이 60초(최소 45초 이상)를 끝까지 채웠는가?',
    ],
    feedbackPass: {
      reassure: '대단합니다! 노베이스가 가장 두려워하는 Part 5 60초를 만능문장으로 깔끔하게 완주하셨어요.',
      diagnosis: '유일한 5점 만점 문항에서 입장·이유 2개·연결어를 모두 챙겼으므로 IH 등급에 성큼 다가섰습니다.',
      prescription: '지금처럼 45초 준비 시간엔 영작하지 말고 "어떤 만능카드 2개를 붙일까"만 결정하세요.',
    },
    feedbackNeedsWork: {
      reassure: '60초는 처음에 엄청 길게 느껴집니다. 30초 넘게 버틴 것만으로도 절반은 성공입니다.',
      diagnosis: 'Part 5에서 30초 만에 말이 끊기고 침묵이 이어지면 IM3~IH 진입이 어려워집니다.',
      prescription: '이유 하나당 만능문장 2~3개를 꼬리 물기로 붙이고, 시간이 남으면 "For example, when I..." 한 문장만 더 붙여보세요.',
    },
  },
];
