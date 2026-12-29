import { AutoGradeResult, MockQuestion } from '../types';

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/don't/g, 'do not')
    .replace(/that's/g, 'that is')
    .replace(/it's/g, 'it is')
    .replace(/i'm/g, 'i am')
    .replace(/4:00|4 pm|four/g, '4')
    .replace(/2:00|2 pm|two/g, '2')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getGradeFromScore(score: number): AutoGradeResult['estimatedGrade'] {
  if (score >= 92) return 'AL';
  if (score >= 82) return 'IH';
  if (score >= 72) return 'IM3';
  if (score >= 60) return 'IM2';
  if (score >= 45) return 'IM1';
  if (score >= 25) return 'IL';
  return 'NH';
}

export function gradeSpeakingResponse(
  question: MockQuestion,
  rawTranscript: string
): AutoGradeResult {
  const normalizedSpoken = normalizeText(rawTranscript);
  const spokenWords = normalizedSpoken ? normalizedSpoken.split(' ') : [];
  const wordCount = spokenWords.length;

  // 발화가 거의 감지되지 않은 경우
  if (wordCount === 0) {
    return {
      score: 0,
      passed: false,
      estimatedGrade: 'NH',
      wordCount: 0,
      targetWordCount: question.minWordCount,
      matchedKeywords: [],
      missedKeywords: question.requiredKeywords,
      feedback: {
        reassure: '마이크에 영어 발화가 인식되지 않았습니다. 처음엔 누구나 긴장해서 목소리가 작아집니다.',
        diagnosis: '채점관 입장에서 무음(침묵)은 0점 처리됩니다. 틀려도 좋으니 또렷하고 큰 목소리로 말해야 합니다.',
        prescription: `먼저 아래 모범답안의 첫 문장을 소리 내어 따라 읽고 다시 도전하세요: "${question.sampleAnswer.split('.')[0]}."`,
      },
    };
  }

  // Part 1: 지문 읽기 단어별 정확도 채점
  if (question.part === 'Part 1') {
    const promptTokens = question.prompt.split(/\s+/);
    const spokenSet = new Set(spokenWords);
    const readingBreakdown = promptTokens.map((rawWord) => {
      const clean = normalizeText(rawWord);
      const hit = clean.length === 0 ? true : spokenSet.has(clean);
      return { word: rawWord, hit };
    });

    const hits = readingBreakdown.filter((r) => r.hit).length;
    const accuracy = Math.round((hits / readingBreakdown.length) * 100);
    const missed = readingBreakdown
      .filter((r) => !r.hit)
      .map((r) => r.word.replace(/[^a-zA-Z0-9]/g, ''))
      .filter(Boolean)
      .slice(0, 6);
    const matched = readingBreakdown
      .filter((r) => r.hit)
      .map((r) => r.word.replace(/[^a-zA-Z0-9]/g, ''))
      .filter(Boolean)
      .slice(0, 6);

    const passed = accuracy >= 70;
    return {
      score: accuracy,
      passed,
      estimatedGrade: getGradeFromScore(accuracy),
      wordCount,
      targetWordCount: promptTokens.length,
      matchedKeywords: matched,
      missedKeywords: missed,
      readingBreakdown,
      feedback: passed
        ? {
            reassure: `지문 단어의 ${accuracy}%를 또렷하게 발음했습니다! 노베이스 기준 아주 훌륭한 전달력입니다.`,
            diagnosis:
              missed.length > 0
                ? `대체로 명료하지만 [${missed.slice(0, 3).join(', ')}] 발음이 약간 흐려졌습니다.`
                : '거의 모든 단어가 채점관 귀에 정확히 들렸습니다.',
            prescription:
              missed.length > 0
                ? `놓친 단어(${missed.slice(0, 3).join(', ')})만 원어민 듣기로 2번 확인하고 넘어가세요.`
                : question.feedbackPass.prescription,
          }
        : {
            reassure: `총 ${wordCount}단어를 끝까지 소리 내어 읽었습니다. 입을 뗀 것 자체가 좋은 시작입니다.`,
            diagnosis: `인식률이 ${accuracy}%입니다. 특히 [${missed.slice(0, 4).join(', ')}] 부분이 뭉개지거나 건너뛰어졌습니다.`,
            prescription: '속도를 조금 늦추고 원어민 모범답안을 0.8x로 들으며 또박또박 끊어 읽어보세요.',
          },
    };
  }

  // Part 2 ~ Part 5: 핵심 키워드 일치도(60%) + 발화량/유창성(40%) 자동 채점
  const matchedKeywords: string[] = [];
  const missedKeywords: string[] = [];

  for (const kw of question.requiredKeywords) {
    const cleanKw = normalizeText(kw);
    if (normalizedSpoken.includes(cleanKw)) {
      matchedKeywords.push(kw);
    } else {
      missedKeywords.push(kw);
    }
  }

  const keywordRatio =
    question.requiredKeywords.length > 0
      ? matchedKeywords.length / question.requiredKeywords.length
      : 1;
  const fluencyRatio = Math.min(1, wordCount / question.minWordCount);

  const score = Math.round(keywordRatio * 60 + fluencyRatio * 40);
  const passed = score >= 70;

  const feedback = passed
    ? {
        reassure: `총 ${wordCount}단어를 말하며 핵심 표현 ${matchedKeywords.length}/${question.requiredKeywords.length}개를 정확히 집어냈습니다!`,
        diagnosis:
          missedKeywords.length > 0
            ? `합격선입니다! 여기에 [${missedKeywords.slice(0, 2).join(', ')}] 표현까지 챙기면 한 등급 더 올라갑니다.`
            : '질문 의도·핵심 표현·발화량 모두 채점관 기준을 완벽하게 충족했습니다.',
        prescription: question.feedbackPass.prescription,
      }
    : {
        reassure: `총 ${wordCount}단어를 말했습니다! 멈추지 않고 영어로 답하려 시도한 점은 잘했습니다.`,
        diagnosis:
          wordCount < question.minWordCount
            ? `목표 발화량(${question.minWordCount}단어)보다 짧고, 핵심 표현 [${missedKeywords.slice(0, 3).join(', ')}]이 빠졌습니다.`
            : `발화량은 좋았지만 질문 핵심 키워드 [${missedKeywords.slice(0, 3).join(', ')}]가 누락되어 내용 점수가 깎입니다.`,
        prescription: `다음 시도에는 반드시 [${missedKeywords.slice(0, 3).join(', ')}] 단어를 넣어 말해보세요!`,
      };

  return {
    score,
    passed,
    estimatedGrade: getGradeFromScore(score),
    wordCount,
    targetWordCount: question.minWordCount,
    matchedKeywords,
    missedKeywords,
    feedback,
  };
}
