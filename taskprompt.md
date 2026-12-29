# TASKPROMPT.md — TOSS 어플리케이션 구현 실행 프롬프트

> 본 문서는 `plan.md`를 기반으로 AI 에이전트가 **TOSS (노베이스 1달 토익스피킹 합격 PWA 앱)**를 Phase 1부터 Phase 5까지 일관되게 구현·검증할 수 있도록 작성된 **작업 실행 프롬프트**입니다.

---

## 0. 에이전트 사전 필독 및 전역 규칙

작업을 시작하기 전, 반드시 `C:\Users\User\Desktop\TOSS\` 폴더 내 아래 문서를 모두 읽고 모든 요구사항과 스키마를 준수하세요.
1. `README.md` — 프로젝트 목적 및 핵심 요구사항
2. `PERSONA.md` — 「토익스피킹 채점관 멘토」 5대 코칭 원칙 및 3단계 피드백 공식
3. `agent.md` — 에이전트 작업 지침 및 JSON 데이터 스키마 계약
4. `CURRICULUM.md` — 평일 20일(Day 1 ~ Day 20) 상세 커리큘럼
5. `plan.md` — 기술 스택, 디렉터리 구조, 화면별 상세 명세
6. `references/01~05*.md` — ETS 시험 구조, 채점 기준, 파트별 공략, 생존 문법·만능문장, 발음·강세 표기 표준

### 절대 준수 제약 조건 (Non-Negotiable Rules)
- **프로젝트 경로**: `C:\Users\User\Desktop\TOSS\app\`에 앱 코드를 생성한다. (기존 루트 문서 파일은 덮어쓰지 않는다.)
- **개인용 로컬-퍼스트**: 로그인, 회원가입, 결제, 외부 백엔드 DB를 만들지 않는다. 모든 상태(진도, 완료 체크, 메모, 오답노트, 설정)는 `LocalStorage`에 영속 저장하고 JSON 백업/복원을 제공한다.
- **유튜브 앱 딥링크 필수**: 유튜브 강의는 앱 내부 `iframe`으로 임베드하지 말고, 클릭 시 모바일 유튜브 앱으로 바로 열리도록 외부 링크(`target="_blank" rel="noopener noreferrer"`)로 구현한다.
- **페르소나 일관성**: 학습자 대면 텍스트(오늘의 브리핑, 팁, 오답 해설, 스피킹 총평)는 반드시 `PERSONA.md`의 **채점관 멘토 톤**을 유지하고 어려운 문법 용어를 배제한다. 모든 오답/미달 피드백은 **3단계 공식(① 안심 → ② 핵심 1줄 진단 → ③ 즉석 처방)**으로 출력한다.
- **모바일 우선 UX**: 스마트폰 세로 화면(`max-w-md mx-auto`, 390×844 기준)에서 한 손으로 조작하기 편한 큰 터치 영역과 깔끔한 하단 5탭 구조를 유지한다.

---

## Task 1. 프로젝트 스캐폴딩 & 모바일 PWA 레이아웃 (Phase 1)

### 수행 지시
1. `C:\Users\User\Desktop\TOSS\app\`에 **Vite + React 18 + TypeScript + Tailwind CSS + Lucide Icons** 프로젝트를 초기화한다.
2. 모바일 홈 화면 설치를 위해 `public/manifest.json` 및 `index.html`의 모바일 메타 태그(`viewport`, `theme-color`, `apple-mobile-web-app-capable`, 한국어 타이틀 `TOSS - 노베이스 1달 토스 합격`)를 설정한다.
3. 공통 레이아웃 컴포넌트를 구현한다:
   - `src/components/layout/Header.tsx`: 앱 로고, 시험 D-Day 배지, 현재 선택된 학습 일차(`Day 1 / 20`), 전체 20일 진도율 바
   - `src/components/layout/BottomNav.tsx`: 하단 고정 5개 탭 (`오늘의 학습` / `강의` / `암기장` / `시험` / `오답노트`)
4. `src/App.tsx`에서 5개 페이지 라우팅(탭 전환 상태)과 전역 학습 상태 Context를 연결한다.

### 완료 검증
- `npm run dev` 실행 시 에러 없이 렌더링되며, 모바일 뷰포트(390×844)에서 헤더·본문·하단 탭이 겹치거나 가로 스크롤이 생기지 않는다.

---

## Task 2. 타입 정의 & 채점관 시점 20일 학습 데이터 구축 (Phase 2)

### 수행 지시
`agent.md`의 데이터 스키마 계약과 `CURRICULUM.md`, `references/01~05*.md`를 근거로 아래 파일들을 작성한다.
1. `src/types/index.ts`: `DayPlan`, `VideoItem`, `VocabItem`, `MagicSentence`, `MockQuestion`, `WrongNoteItem`, `UserSettings`, `UserProgress` 등 전체 TypeScript 인터페이스 정의
2. `src/data/curriculum.ts`: `CURRICULUM.md`의 **Day 1 ~ Day 20** 전체 일일 계획(테마, 권장 파트, 오늘의 채점관 브리핑, 목표 암기/시험 항목) 데이터화
3. `src/data/videos.ts`: 시계토끼제니쌤 채널(`https://www.youtube.com/@%EC%8B%9C%EA%B3%84%ED%86%A0%EB%81%BC%EC%A0%9C%EB%8B%88%EC%8C%A4`)의 파트별·주차별 추천 강의 목록(채널 검색 딥링크 또는 영상 URL + `day`, `part`, `title`, `duration`, `examinerFocus`) 작성
4. `src/data/magicSentences.ts`: `references/04-core-grammar-and-templates.md`의 **6대 주제별 만능문장**(시간·편리함, 돈 절약, 스트레스 해소, 대인관계, 건강·자기계발, Part 2 사진 묘사) 최소 30개 이상 작성. 모든 항목에 `stressGuide`(`**강세**`, ` / ` 끊어읽기), `blankKeyword`, `scoringCategory`, `examinerTip`, `commonTrap` 포함
5. `src/data/vocab.ts`: 파트별 노베이스 필수 단어 최소 40개 이상 작성 (`day`, `part`, `english`, `korean`, `example`, `examinerTip` 포함)
6. `src/data/mockQuestions.ts`: `references/01-exam-overview.md`의 공식 제한 시간을 정확히 반영한 Part 1~5 실전 문제 세트 작성 (`prepSeconds`, `speakSeconds`, `prompt`, Part 4용 표 데이터, `sampleAnswer`, `rubricChecklist` 4문항, `feedbackTemplates`)

### 완료 검증
- `npx tsc --noEmit` 실행 시 타입 에러 0건.
- 모든 데이터 항목에 `examinerTip` 또는 `examinerFocus`가 누락 없이 채워져 있다.

---

## Task 3. 데일리 홈, 유튜브 딥링크, 암기 모드 구현 (Phase 3)

### 수행 지시
1. **커스텀 훅 구현**:
   - `src/hooks/useLocalStorage.ts`: 진도, 시청 완료, 강의 메모, 암기 완료, 오답노트, 사용자 설정(시험일·목표등급)을 `LocalStorage`에 자동 저장 및 JSON 내보내기/불러오기 지원
   - `src/hooks/useSpeech.ts`: `window.speechSynthesis` 기반 영어(`en-US`) TTS 훅 (`0.8x` 노베이스 느리게 / `1.0x` 실전 속도 전환, 재생/중지, 미지원 브라우저 안전 fallback)
2. **탭 1 — `src/pages/TodayPage.tsx`**:
   - 상단 `ExaminerBriefing` 카드 (현재 Day의 채점관 브리핑 표시)
   - Day 1 ~ Day 20 가로 스크롤 일차 선택기 (완료한 날 체크 배지)
   - 오늘의 3단계 루틴 카드 (`1. 강의 시청` / `2. 단어·만능문장 암기` / `3. 오늘의 시험`) — 각 카드 클릭 시 해당 Day 필터가 적용된 탭으로 즉시 이동
3. **탭 2 — `src/pages/VideosPage.tsx`**:
   - 상단 시계토끼제니쌤 유튜브 채널 바로가기 배너
   - 파트별 필터 칩(`전체`, `Part 1~5`, `만능문장`)
   - `VideoCard`: `examinerFocus` 배지, **「유튜브 앱에서 보기」** 외부 링크 버튼, 시청 완료 토글, 한 줄 메모 입력창(자동 저장)
4. **탭 3 — `src/pages/StudyPage.tsx`**:
   - `만능문장` / `필수 단어` 전환 탭 + 주제/파트/현재 Day 필터
   - `FlashCard`: 앞면(한글 뜻 + 파트·주제 태그) ↔ 뒷면(영어 문장 + `stressGuide` 강조 렌더링 + TTS `0.8x`/`1.0x` 듣기 버튼 + 채점관 팁 + 감점 주의 경고)
   - 하단 `외웠어요(통과)` / `헷갈려요(오답노트 추가)` 버튼 및 카드 진행률 표시

### 완료 검증
- 새로고침 후에도 Day 완료 상태, 유튜브 시청 체크·메모, 암기 완료·오답노트 항목이 그대로 유지된다.
- 유튜브 강의 버튼 클릭 시 새 탭/외부 앱으로 링크가 열린다.
- 플래시카드 TTS 버튼 클릭 시 영어 음성이 `0.8x`/`1.0x` 속도로 정상 재생된다.

---

## Task 4. 인앱 시험 모드 & 오답노트 구현 (Phase 4)

### 수행 지시
1. **녹음 & 비프음 훅 (`src/hooks/useAudioRecorder.ts`)**:
   - `MediaRecorder` API로 마이크 녹음 시작/종료 및 Blob URL 다시 듣기 제공
   - Web Audio API로 토스 시험장 비프음(Beep) 짧은 톤 생성
   - 마이크 권한 거부 또는 미지원 시에도 타이머 연습을 계속할 수 있도록 친절한 안내 제공
2. **채점관 3단계 피드백 컴포넌트 (`src/components/examiner/ExaminerFeedback.tsx`)**:
   - `① 안심(칭찬)` / `② 핵심 1줄 진단` / `③ 즉석 처방` 3블록 UI로 일관 출력
3. **탭 4 — `src/pages/ExamPage.tsx`**:
   - **서브탭 A: 단계별 퀴즈 (`QuizRunner.tsx`)**
     - `1단계 객관식` (한글 보고 4지선다 영어 고르기)
     - `2단계 빈칸 채우기` (만능문장의 `blankKeyword` 맞추기)
     - `3단계 어순 배열` (섞인 단어 칩을 탭해서 문장 완성)
     - 오답 시 즉시 `ExaminerFeedback` 출력 및 오답노트 자동 추가
   - **서브탭 B: 실전 토스 타이머 스피킹 (`SpeakingTimer.tsx`)**
     - Part 1 ~ Part 5 선택 → 문제 제시(Part 4는 표 렌더링) → **준비시간 카운트다운 → 비프음 → 답변시간 카운트다운 + 자동 녹음**
     - 종료 후 내 녹음 재생 + 모범답안(TTS) 확인
     - **심사위원 셀프 채점표 (4문항 체크박스)** 제출 → 점수(0~4점)에 따라 `ExaminerFeedback` 총평 출력 및 3점 미만 시 오답노트 자동 등록
4. **탭 5 — `src/pages/WrongNotesPage.tsx`**:
   - 오답노트 목록(만능문장·단어·스피킹 문제) 표시, TTS 바로 듣기, **「오답만 집중 재시험」** 기능, 통과 시 목록에서 제거
   - **개인 설정 섹션**: 시험 예정일(D-Day) 변경, 목표 등급(`IM2` / `IM3` / `IH`) 선택, 학습 데이터 JSON 내보내기/불러오기, 전체 초기화(확인 모달 포함)

### 완료 검증
- 퀴즈 3종(객관식·빈칸·어순)에서 오답 제출 시 채점관 3단계 피드백이 표시되고 오답노트에 자동 누적된다.
- 실전 스피킹 타이머가 Part 1~5 공식 초(`45/45`, `45/30`, `3/15·30`, `45+3/15·30`, `45/60`)로 정확히 동작하고 녹음·셀프 채점표가 정상 완료된다.
- 오답노트 재시험에서 정답을 맞히면 오답 목록에서 정상 제거된다.

---

## Task 5. 최종 통합 검증 및 빌드 (Phase 5)

### 수행 지시
1. `npx tsc --noEmit` 및 `npm run build`를 실행해 타입 에러 및 프로덕션 빌드 경고를 모두 해결한다.
2. 로컬 개발 서버를 띄워 모바일 뷰포트(390×844) 기준으로 5개 탭 전체 흐름(오늘의 학습 → 강의 → 암기장 → 퀴즈/실전 스피킹 → 오답노트/백업)을 점검한다.
3. 사용자가 자신의 PC 및 스마트폰(안드로이드/아이폰 홈 화면 추가)에서 바로 실행하고 사용할 수 있도록 간단한 실행/설치 안내를 제공한다.

## Task 6. Android APK 실기기 피드백 6대 개선 반영 (v1.1)

실기기 테스트에서 발견된 아래 6가지 문제를 `PERSONA.md`, `agent.md`, `plan.md` 기준으로 모두 수정·반영한다.
1. **전용 앱 아이콘 교체**: 기본 Capacitor 아이콘 대신 딥블루 배경 + 마이크/TS 심볼의 전용 `토스공부` 안드로이드 Adaptive Icon 및 전 해상도 `mipmap` PNG 교체
2. **네이티브 원어민 TTS 수정**: `@capacitor-community/text-to-speech` 설치 및 `AndroidManifest.xml` `TTS_SERVICE` 쿼리 추가, 안드로이드에서 클릭 즉시 원어민 영어 발음(`0.8x`/`1.0x`) 재생 및 재생 중 상태 표시
3. **실전 스피킹 자동 음성인식 채점 (셀프 채점 폐지)**: `@capacitor-community/speech-recognition` 설치 + `src/utils/autoGrader.ts` 구현 → 답변 중 실시간 영어 발화 텍스트 표시, 종료 시 **정확도/발화량/핵심 키워드 일치도 자동 채점(0~100점 + 예상 등급 + 맞은/놓친 키워드 하이라이트 + 채점관 3단계 자동 피드백)**, 70점 미만 오답노트 자동 등록
4. **상단 상태바(작업표시줄) 겹침 해결**: Android `MainActivity.java`에서 `WindowCompat.setDecorFitsSystemWindows(window, true)` 및 상태바 색상 `#172554` 적용 + CSS `safe-area-inset` 패딩 추가
5. **안드로이드 뒤로가기 키 지원**: `@capacitor/app` `backButton` 리스너 연동 → 이전 탭 복귀 / 홈 탭에서 2초 내 2회 누를 때만 종료 안내 토스트 후 종료
6. **빌드 & APK 재배포**: `tsc`, `vite build`, `npx cap sync android` 검증 후 GitHub 푸시 → GitHub Actions에서 최신 `toss-study.apk` 자동 빌드·릴리스 확인
