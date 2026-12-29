# PLAN.md — TOSS 어플리케이션 개발 계획서

> 본 문서는 `README.md`, `PERSONA.md`, `agent.md`, `CURRICULUM.md`, `references/`를 바탕으로 **TOSS(노베이스 1달 토익스피킹 합격 앱)**를 실제 구현하기 위한 기술 스택, 디렉터리 구조, 화면 설계, 기능 명세 및 단계별 개발/검증 계획을 정의합니다.

---

## 1. 기술 스택 및 아키텍처 결정

개인용(1인) 단기 학습 앱이므로 **설치 간편성·개발 속도·모바일 사용성·유튜브 앱 딥링크 호환성**을 최우선으로 설계합니다.

| 영역 | 선택 기술 | 선정 이유 |
| :--- | :--- | :--- |
| **프레임워크** | **React 18 + Vite + TypeScript** | 서버 불필요, 빠른 빌드/핫리로딩, 정적 호스팅(Vercel/Netlify) 즉시 배포 가능 |
| **스타일링** | **Tailwind CSS + Lucide Icons** | 모바일 우선(Mobile-First) UI를 빠르고 일관되게 구축, 큰 터치 영역 구현 용이 |
| **PWA 지원** | **Web App Manifest (`manifest.json`) + Service Worker** | 안드로이드/아이폰 브라우저에서 "홈 화면에 추가"로 일반 앱처럼 전체화면 실행 |
| **상태 & 영속성** | **React Context + `LocalStorage`** | 로그인/DB 서버 없이 스마트폰 기기에 진도·체크·메모·오답노트 영구 저장 (+ JSON 백업/복원) |
| **앱 이름 & 배포** | **토스공부 (Capacitor Android APK + GitHub Pages)** | 전용 `토스공부` 아이콘, Android 상태바 여백(`setDecorFitsSystemWindows`), 하드웨어 뒤로가기 히스토리 지원 |
| **음성 기능 (TTS)** | **`@capacitor-community/text-to-speech` + Web Speech fallback** | 안드로이드 WebView에서도 원어민 발음(`en-US`, `0.8x`/`1.0x`) 100% 정상 출력 |
| **자동 채점 (STT)** | **`@capacitor-community/speech-recognition` + `autoGrader.ts`** | 셀프 채점 폐지 → 실시간 영어 음성인식으로 발화량·핵심 키워드·읽기 정확도를 자동 채점(0~100점, 예상 등급, 맞은/놓친 단어 표시) |
| **유튜브 연동** | **External Deep Link (`https://youtu.be/...`)** | 모바일 브라우저에서 클릭 시 설치된 **유튜브 앱(YouTube App)**으로 자동 전환 |

---

## 2. 프로젝트 디렉터리 구조 설계

앱 소스코드는 `C:\Users\User\Desktop\TOSS\app\` 하위에 생성하여 기획 문서(`README.md`, `PERSONA.md`, `agent.md`, `CURRICULUM.md`, `plan.md`, `references/`)와 깔끔하게 분리합니다.

```text
TOSS/
├── README.md
├── PERSONA.md
├── agent.md
├── CURRICULUM.md
├── plan.md
├── references/                  # 심사위원·강사 전문 지식 베이스 (01~05)
└── app/                         # 실제 PWA 웹앱 프로젝트
    ├── public/
    │   ├── manifest.json        # PWA 홈화면 설치 설정
    │   └── icons/               # 앱 아이콘
    └── src/
        ├── types/
        │   └── index.ts         # DayPlan, VideoItem, StudyCard, MockQuestion, UserProgress 등 타입
        ├── data/
        │   ├── curriculum.ts    # Day 1 ~ Day 20 커리큘럼 및 오늘의 채점관 브리핑
        │   ├── videos.ts        # 시계토끼제니쌤 추천 강의 링크 및 examinerFocus
        │   ├── vocab.ts         # 파트별 필수 단어 (TTS + 채점관 팁)
        │   ├── magicSentences.ts# 6대 주제별 만능문장 (stressGuide, blankKeyword, examinerTip, commonTrap)
        │   └── mockQuestions.ts # Part 1~5 실전 타이머 문제 + 심사위원 4문항 셀프 채점표
        ├── hooks/
        │   ├── useLocalStorage.ts     # 진도·오답노트·메모 영속화 + 백업/복원
        │   ├── useSpeech.ts           # Web Speech API TTS (0.8x / 1.0x)
        │   └── useAudioRecorder.ts    # MediaRecorder 녹음 + Web Audio 비프음
        ├── components/
        │   ├── layout/
        │   │   ├── BottomNav.tsx      # 하단 5개 탭 네비게이션
        │   │   └── Header.tsx         # D-Day, 현재 Day 선택기, 전체 진도율 바
        │   ├── examiner/
        │   │   ├── ExaminerBriefing.tsx  # 오늘의 채점관 브리핑 카드
        │   │   └── ExaminerFeedback.tsx  # 3단계 피드백(안심 → 1줄 진단 → 즉석 처방) 컴포넌트
        │   ├── study/
        │   │   ├── FlashCard.tsx      # 앞(한글)/뒤(영어+강세가이드+TTS+채점관팁) 카드
        │   │   └── VideoCard.tsx      # 유튜브 앱 딥링크 + 완료 체크 + 메모
        │   └── exam/
        │       ├── QuizRunner.tsx     # 3단계 퀴즈(객관식 → 빈칸 → 어순 배열)
        │       └── SpeakingTimer.tsx  # 토스 실전 타이머 + 녹음/재생 + 심사위원 셀프 채점표
        ├── pages/
        │   ├── TodayPage.tsx          # 탭 1: 오늘의 학습 (Day 1~20 데일리 루틴)
        │   ├── VideosPage.tsx         # 탭 2: 유튜브 강의 리스트 (파트/주차 필터)
        │   ├── StudyPage.tsx          # 탭 3: 단어·만능문장 암기장
        │   ├── ExamPage.tsx           # 탭 4: 퀴즈 & 실전 타이머 스피킹 시험
        │   └── WrongNotesPage.tsx     # 탭 5: 오답노트 & 설정(D-Day, 목표등급, 백업/복원)
        ├── App.tsx
        └── main.tsx
```

---

## 3. 화면별 기능 상세 명세 (UI/UX Spec)

### 탭 1. 오늘의 학습 (`TodayPage`)
- **상단 요약**: D-Day 카운터(예: `1월 시험까지 D-20`), 현재 진행 일차(`Day 1 / 20`), 전체 진도율 프로그레스 바
- **채점관 브리핑 카드**: 오늘 학습할 파트의 핵심 가점/감점 포인트를 채점관 멘토 말투로 표시
- **오늘의 3단계 체크리스트 (1~2시간 타임박스)**:
  1. `강의 시청` → 클릭 시 해당 일차 유튜브 강의로 바로 이동
  2. `단어 & 만능문장 암기` → 클릭 시 오늘의 플래시카드 세트로 바로 이동
  3. `오늘의 시험 치르기` → 클릭 시 오늘의 퀴즈/실전 스피킹으로 바로 이동
- **일차 이동기**: Day 1 ~ Day 20 자유 탐색 및 완료일 도장(✓) 표시

### 탭 2. 강의 (`VideosPage`)
- **시계토끼제니쌤 채널 바로가기 배너** + 파트별(`전체`, `Part 1~5`, `만능문장`) 필터 칩
- **강의 카드**:
  - 제목, 권장 일차(`Day 3`), 파트 태그, **채점관 핵심 포인트(`examinerFocus`)**
  - **「유튜브 앱에서 보기」 버튼**: 클릭 시 외부 링크(`target="_blank"`)로 모바일 유튜브 앱 즉시 실행
  - 시청 완료 토글 & 한 줄 메모 입력(자동 저장)

### 탭 3. 암기장 (`StudyPage`)
- **모드 전환**: `만능문장(매직문장)` / `필수 단어` 탭 + 주제/파트/일자 필터
- **플래시카드 학습**:
  - **앞면**: 한글 뜻 + 적용 가능 파트 배지(`Part 3`, `Part 5`) + 주제 태그(`스트레스 해소`)
  - **뒷면**: 영어 문장 + **강세·끊어읽기 가이드(`stressGuide`)** + **TTS 듣기 버튼(`0.8x 느리게` / `1.0x 보통`)** + **채점관 팁(`examinerTip`)** + **감점 주의(`commonTrap`)**
  - 하단 평가 버튼: `외웠어요 (통과)` / `헷갈려요 (오답노트 추가)`

### 탭 4. 시험 (`ExamPage`)
- **시험 유형 1: 단계별 인앱 퀴즈 (`QuizRunner`)**
  - **1단계 객관식**: 한글 뜻 보고 알맞은 영어 문장/단어 4지선다 선택
  - **2단계 빈칸 채우기**: 만능문장의 핵심 키워드(`blankKeyword`) 입력 또는 보기 탭
  - **3단계 어순 배열**: 섞인 단어 칩을 순서대로 탭하여 문장 완성
  - 오답 시 **채점관 3단계 피드백(안심 → 핵심 1줄 진단 → 즉석 처방)** 출력 및 오답노트 자동 등록
- **시험 유형 2: 실전 토스 타이머 스피킹 (`SpeakingTimer`)**
  - 파트 선택(`Part 1~5`) → 실제 시험과 동일한 **준비 시간 카운트다운 → 비프음 → 답변 시간 카운트다운 + 자동 녹음**
  - 녹음 종료 후 **내 목소리 다시 듣기** + 모범 답변(TTS) 비교
  - **심사위원 셀프 채점표 (4문항 체크)**:
    1. 3초 이상 침묵 없이 이어 말했는가?
    2. 질문(또는 사진/표)의 핵심에 맞게 답했는가?
    3. 만능문장(템플릿)을 1개 이상 활용했는가?
    4. 제한 시간 동안 끝까지 포기하지 않고 말했는가?
  - 체크 점수(0~4점)에 따라 채점관 총평 제공 및 미달 문항 오답노트 자동 저장

### 탭 5. 오답노트 & 설정 (`WrongNotesPage`)
- **오답노트**: 암기장·퀴즈·스피킹에서 틀린/헷갈린 항목 모아보기, `오답만 집중 재시험` 버튼, 통과 시 목록에서 제거
- **개인 설정**: 시험 예정일(D-Day) 설정, 목표 등급(`IM2` / `IM3` / `IH`) 설정, 학습 데이터 JSON 내보내기/불러오기

---

## 4. 단계별 개발 일정 및 검증 계획 (Execution & Verification)

| 단계 | 작업 내용 | 완료 기준 (Definition of Done) |
| :---: | :--- | :--- |
| **Phase 1** | `app/` Vite + React + TypeScript + Tailwind + PWA 프로젝트 스캐폴딩 및 하단 5탭 레이아웃 구축 | 로컬 개발 서버 실행, 모바일 뷰포트(390×844) 레이아웃 깨짐 0건 |
| **Phase 2** | `CURRICULUM.md` & `references/` 기반 Day 1~20 커리큘럼, 유튜브 강의, 필수 단어, 6대 주제 만능문장, 실전 문제 데이터셋(`src/data/`) 구축 | 모든 데이터 항목에 `examinerTip` 등 채점관 필드 누락 없음, TypeScript 타입 검사 통과 |
| **Phase 3** | `TodayPage`, `VideosPage`(유튜브 앱 딥링크+메모), `StudyPage`(플래시카드+TTS `0.8x`/`1.0x`), `LocalStorage` 영속화 구현 | 새로고침 후 진도/체크/메모 유지, TTS 음성 정상 출력, 유튜브 링크 외부 새 탭/앱 연결 확인 |
| **Phase 4** | `ExamPage`(3단계 퀴즈 + 채점관 3단계 피드백 + 실전 토스 타이머/비프음/녹음 + 셀프 채점표), `WrongNotesPage`(오답 재시험 + 백업/복원) 구현 | 퀴즈 오답 → 오답노트 자동 등록 → 재시험 통과 시 제거 플로우 정상 동작, 마이크 녹음/재생 확인 |
| **Phase 5** | 최종 UI/UX 폴리싱, 프로덕션 빌드(`npm run build`) 검증 및 실행/모바일 배포 가이드 제공 | `tsc` 및 `vite build` 에러 0건, 실제 브라우저에서 5개 탭 전체 E2E 동작 확인 |
