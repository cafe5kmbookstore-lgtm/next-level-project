export const SCALE_LABELS = {
  1: "전혀 아니다",
  2: "별로 아니다",
  3: "보통이다",
  4: "조금 그렇다",
  5: "매우 그렇다",
} as const;

export type CategoryId =
  | "money"
  | "career"
  | "relationship"
  | "health"
  | "selfDevelopment"
  | "workLifeBalance";

/** 욕망(의지/준비) vs 실행 구분: 구체적 행동·자원 투입량 중심 */
export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  bridgeMessage: string;
  questions: string[];
  crossQuestion: string;
}

export const CATEGORIES: Category[] = [
  {
    id: "money",
    name: "돈",
    description: "재정 관리와 경제적 안정",
    bridgeMessage: "이제 커리어 영역을 살펴볼게요.",
    questions: [
      "지난 3개월간 월 소득의 20% 이상을 선저축하거나 투자용 자산으로 분리했는가?",
      "지난 30일 이내에 지출 내역을 카테고리별로 분류하고 검토한 적이 있는가?",
      "예상치 못한 지출에 대비한 비상 자금을 월 고정비의 3개월분 이상 확보했는가?",
      "재정 목표(저축률, 투자 금액 등)를 숫자로 적어 두고, 매월 진행률을 확인했는가?",
      "지난 3개월간 불필요한 구독·지출을 1건 이상 실제로 해지·축소했는가?",
    ],
    crossQuestion:
      "재정 목표를 위해 이번 주에 구체적으로 포기한 지출이나 실행한 자산 이체가 있었는가?",
  },
  {
    id: "career",
    name: "커리어",
    description: "직업과 성장",
    bridgeMessage: "에너지 관리 영역으로 넘어가 볼게요.",
    questions: [
      "현재 직무 역량 강화를 위해 매주 3시간 이상의 순수 학습 시간을 고정적으로 확보하고 있는가?",
      "지난 3개월간 직무와 연관된 책·강의·자격증 중 1개 이상을 완료했는가?",
      "업무 성과를 구체적 숫자로 기록하고, 분기별로 피드백을 받은 적이 있는가?",
      "이직·승진 등 구체적 목표에 맞는 실천 항목을 주 단위로 실행하고 있는가?",
      "지난 7일 이내에 업무 관련 네트워킹·멘토링·정보 수집 행동을 1회 이상 했는가?",
    ],
    crossQuestion:
      "커리어 목표를 위해 이번 주에 구체적으로 포기한 여가나 실행한 학습·네트워킹이 있었는가?",
  },
  {
    id: "relationship",
    name: "에너지 관리",
    description: "성장 환경(인적 네트워크)",
    bridgeMessage: "건강 영역을 확인해 볼게요.",
    questions: [
      "오늘 하루 중 가장 중요한 일(Deep Work)을 방해하는 알림이나 환경적 요소를 물리적으로 차단했는가?",
      "지난 7일 이내에 목표 달성에 기여하는 사람에게 구체적 도움·피드백을 요청한 적이 있는가?",
      "에너지를 소모하는 관계·모임을 거절하거나 시간을 제한한 적이 최근 1개월 내에 있는가?",
      "주요 목표와 연관된 '전략적 동료'와 주 1회 이상 연락·미팅을 하고 있는가?",
      "지난 30일 이내에 인적 네트워크를 점검하고, 우선순위를 조정한 적이 있는가?",
    ],
    crossQuestion:
      "에너지 관리 목표를 위해 이번 주에 구체적으로 포기한 관계·모임이 있었는가?",
  },
  {
    id: "health",
    name: "건강",
    description: "신체와 정신",
    bridgeMessage: "자기계발 영역으로 넘어갈게요.",
    questions: [
      "지난 7일간 주 3회 이상, 30분 이상의 운동이나 신체 활동을 실행했는가?",
      "지난 7일간 평균 수면 시간을 6시간 이상 유지했는가?",
      "지난 30일 이내에 건강 검진·상담·관리 앱 등으로 신체 상태를 점검한 적이 있는가?",
      "스트레스 해소를 위한 구체적 루틴(호흡, 산책, 취미 등)을 주 2회 이상 실행했는가?",
      "지난 7일간 물 1.5L 이상, 규칙적인 식사 중 1개 이상을 유지했는가?",
    ],
    crossQuestion:
      "건강 목표를 위해 이번 주에 구체적으로 포기한 즐거움이나 실행한 운동·수면·식습관 개선이 있었는가?",
  },
  {
    id: "selfDevelopment",
    name: "자기계발",
    description: "학습과 성장",
    bridgeMessage: "마지막으로 일과 삶의 균형을 살펴볼게요.",
    questions: [
      "지난 3개월간 배운 내용을 노트·문서로 정리하고, 실제 업무·생활에 적용한 적이 있는가?",
      "강점·약점을 객관적 도구(검사, 피드백)로 파악하고, 보완 계획을 실행 중인가?",
      "습관·루틴을 트래커·알람 등으로 기록하고, 주 1회 이상 점검했는가?",
      "계획만 세우고 미루던 과제의 '첫 10분' 행동을 지난 7일 내에 1회 이상 실행했는가?",
      "성장 목표를 숫자·증거로 정의하고, 월 1회 이상 진행률을 확인했는가?",
    ],
    crossQuestion:
      "자기계발 목표를 위해 이번 주에 구체적으로 포기한 즐거움이나 실행한 학습·실천이 있었는가?",
  },
  {
    id: "workLifeBalance",
    name: "일/삶 균형",
    description: "균형 잡힌 삶",
    bridgeMessage: "",
    questions: [
      "지난 7일간 업무 외 '나를 위한 시간'을 주 3회 이상, 각 30분 이상 확보했는가?",
      "오늘 하루 가장 중요한 일(최대 3개)을 아침에 정하고, 실제로 우선 실행했는가?",
      "지난 7일간 알림·메일 확인을 고정 시간대로 제한하고 지켰는가?",
      "휴식·여가 시간에 죄책감 없이 쉬었는가? (실제로 회복감을 느꼈는가?)",
      "주간 일정을 검토하고, '중요하지만 급하지 않은 일'에 블록을 배정한 적이 있는가?",
    ],
    crossQuestion:
      "일·삶 균형 목표를 위해 이번 주에 구체적으로 포기한 업무·약속이 있었는가?",
  },
];

export const DESIRE_INDICES = [0, 1, 2];
export const ACTION_INDICES = [3, 4];
export const CROSS_QUESTION_INDEX = 3;

export const OPEN_ENDED_QUESTIONS = [
  {
    id: "procrastination",
    question:
      "당신이 3개월 넘게 해결하지 못하고 머릿속으로만 굴리고 있는 '가장 무거운 과제'는 무엇인가?",
    placeholder:
      "예: 이직 준비, 프로젝트 완료, 운동 시작, 영어 공부, 부업 시작...",
  },
  {
    id: "concreteChange",
    question:
      "그 일을 해결했을 때 당신의 삶에서 구체적으로 어떤 숫자가 바뀌는가?",
    placeholder:
      "예: 월 수입 500만원 증가, 체중 5kg 감소, 영어 점수 100점 상승...",
  },
  {
    id: "emotionalBarrier",
    question:
      "지금 당장 그 일을 시작하지 못하게 만드는 가장 큰 '심리적 저항선'은 무엇인가?",
    placeholder:
      "예: 실패에 대한 두려움, 완벽한 준비가 될 때까지 기다리는 완벽주의...",
  },
];

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  money: "돈",
  career: "커리어",
  relationship: "에너지 관리",
  health: "건강",
  selfDevelopment: "자기계발",
  workLifeBalance: "일/삶 균형",
};

export interface FlatQuestion {
  categoryId: CategoryId;
  categoryName: string;
  questionIndex: number;
  question: string;
  bridgeMessage?: string;
  isCrossQuestion?: boolean;
  answerKey: string;
}

export function getFlatQuestions(): FlatQuestion[] {
  const flat: FlatQuestion[] = [];

  CATEGORIES.forEach((category, catIndex) => {
    const prefix = `${category.id}-`;
    DESIRE_INDICES.forEach((qIndex) => {
      flat.push({
        categoryId: category.id,
        categoryName: category.name,
        questionIndex: qIndex,
        question: category.questions[qIndex],
        bridgeMessage:
          qIndex === 0 && catIndex > 0 ? category.bridgeMessage : undefined,
        answerKey: prefix + qIndex,
      });
    });
    flat.push({
      categoryId: category.id,
      categoryName: category.name,
      questionIndex: CROSS_QUESTION_INDEX,
      question: category.crossQuestion,
      isCrossQuestion: true,
      answerKey: prefix + "cross",
    });
    ACTION_INDICES.forEach((qIndex) => {
      flat.push({
        categoryId: category.id,
        categoryName: category.name,
        questionIndex: qIndex,
        question: category.questions[qIndex],
        answerKey: prefix + qIndex,
      });
    });
  });

  return flat;
}

export interface DesireActionScores {
  desireScores: Record<CategoryId, number>;
  actionScores: Record<CategoryId, number>;
  gapIndex: number;
}

export function calculateDesireActionGap(scaleAnswers: Record<string, number>): DesireActionScores {
  const desireScores: Record<CategoryId, number> = {
    money: 0,
    career: 0,
    relationship: 0,
    health: 0,
    selfDevelopment: 0,
    workLifeBalance: 0,
  };
  const actionScores: Record<CategoryId, number> = { ...desireScores };

  CATEGORIES.forEach((cat) => {
    DESIRE_INDICES.forEach((i) => {
      desireScores[cat.id] += scaleAnswers[`${cat.id}-${i}`] ?? 0;
    });
    actionScores[cat.id] += scaleAnswers[`${cat.id}-cross`] ?? 0;
    ACTION_INDICES.forEach((i) => {
      actionScores[cat.id] += scaleAnswers[`${cat.id}-${i}`] ?? 0;
    });
  });

  let totalGap = 0;
  const maxGapPerCategory = 15;
  CATEGORIES.forEach((cat) => {
    const gap = Math.max(0, desireScores[cat.id] - actionScores[cat.id]);
    totalGap += gap;
  });
  const maxTotalGap = 6 * maxGapPerCategory;
  const gapIndex = Math.round(100 * (totalGap / maxTotalGap));

  return { desireScores, actionScores, gapIndex };
}
