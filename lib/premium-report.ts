import type { CategoryId } from "./survey-data";
import { CATEGORY_LABELS } from "./survey-data";

export type ScoreBand = "critical" | "warning" | "ok" | "strong";
export type ReportStyle = "pack" | "counsel";

export interface PremiumDiagnosisSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface CategoryCardInsight {
  categoryId: CategoryId;
  score: number;
  band: ScoreBand;
  headline: string;
  expertComment: string;
  riskIfIgnored: string;
  quickFixToday: string;
}

export interface PremiumReport {
  primary: CategoryId;
  secondary: CategoryId;
  scores: Record<CategoryId, number>;
  procrastination: string;
  concreteChange: string;
  emotionalBarrier: string;
  style: ReportStyle;

  /** 욕망 vs 현실 괴리 지수 (0~100). 높을수록 메타인지 부전 */
  gapIndex: number;
  desireScores: Record<CategoryId, number>;
  actionScores: Record<CategoryId, number>;

  // A4급 장문 해설(여러 문단)
  diagnosis: PremiumDiagnosisSection[];

  // 영역별 카드(그래프 + 코멘트 박스)
  categoryCards: CategoryCardInsight[];

  // 상단 요약 문장
  oneLiner: string;
}

const MAX_SCORE = 30; // 6문항 × 5점 (욕망 3 + 교차 1 + 행동 2)

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function bandOf(score: number): ScoreBand {
  const s = clamp(score, 0, MAX_SCORE);
  if (s <= 14) return "critical";
  if (s <= 19) return "warning";
  if (s <= 24) return "ok";
  return "strong";
}

function normalizeText(s: string, fallback: string, maxLen = 80) {
  const t = (s ?? "").trim();
  if (!t) return fallback;
  return t.length > maxLen ? `${t.slice(0, maxLen)}…` : t;
}

function describeStyle(style: ReportStyle) {
  return style === "pack" ? "객관적 사실 진단" : "섬세한 상담";
}

function toneHook(style: ReportStyle, procrastination: string, gapIndex: number) {
  const t = procrastination;
  const highGap = gapIndex >= 50;
  if (style === "pack" || highGap) {
    if (highGap) {
      return [
        `욕망-현실 괴리 지수 ${gapIndex}점. 원하는 것과 실제 행동의 차이가 통계적으로 유의합니다.`,
        `"${t}"을 못 하는 이유는 동기 부족이 아니라, 의지(욕망)와 행동(현실) 사이의 메타인지 단절입니다.`,
        `데이터는 욕구는 높으나 구체적 포기·실행이 없음을 보여줍니다. 변명의 여지가 없습니다.`,
      ];
    }
  }
  if (style === "pack") {
    return [
      `당신이 “${t}”을 못 하는 이유는 ‘바빠서’가 아닙니다. 바쁨은 핑계고, 진짜는 회피입니다.`,
      `게으름이 아니라 비겁함입니다. 정확히 말하면, 실패를 감당하기 싫어서 “시작”을 포기하는 쪽을 매번 선택해 왔습니다.`,
      `그리고 데이터(점수)는 그 선택이 ‘기분’이 아니라 ‘구조’로 굳어졌다는 걸 보여줍니다.`,
    ];
  }
  return [
    `당신이 “${t}”을 미루는 건 의지가 약해서가 아닙니다. 지금까지 버틴 방식이 “상처를 줄이는 방향”이었기 때문입니다.`,
    `완벽주의는 사실 잘하고 싶은 간절함의 반증입니다. 문제는 그 간절함이 ‘시작 비용’을 너무 높였다는 점이에요.`,
    `데이터(점수)는 당신을 평가하는 게 아니라, 어떤 조건에서 무너지는지(트리거)를 보여줍니다.`,
  ];
}

function scoreSignal(score: number) {
  // 낮을수록 “구조적 마찰”이 큼
  const s = clamp(score, 0, MAX_SCORE);
  const lack = MAX_SCORE - s;
  return {
    s,
    lack,
    lackPct: Math.round((lack / MAX_SCORE) * 100),
  };
}

function categoryHeadlines(categoryId: CategoryId, band: ScoreBand) {
  const name = CATEGORY_LABELS[categoryId];
  const byBand: Record<ScoreBand, string> = {
    critical: `${name}이 지금 ‘발목’이 아니라 ‘족쇄’입니다`,
    warning: `${name}이 무너지기 시작하면 전체가 흔들립니다`,
    ok: `${name}은 돌아가지만, 효율이 낮습니다`,
    strong: `${name}은 현재 강점으로 기능합니다`,
  };
  return byBand[band];
}

function expertCommentFor(categoryId: CategoryId, score: number, task: string) {
  const b = bandOf(score);
  const t = normalizeText(task, "당신이 미루고 있는 핵심 과제", 60);
  const name = CATEGORY_LABELS[categoryId];

  // “심리학적/비즈니스적 근거”를 섞어, 코칭 문장처럼 길게.
  const base =
    b === "critical"
      ? `점수가 낮다는 건 의지가 약하다는 뜻이 아닙니다. ${name} 영역에서 ‘시작 비용’이 과도하게 높아져, 뇌가 ${t} 같은 과제를 “위험”으로 분류하고 회피를 자동화한 상태입니다.`
      : b === "warning"
      ? `${name}은 당장 파국은 아니지만, 스트레스가 쌓일수록 결정 피로(decision fatigue)가 커져 ${t}의 시작 시간을 계속 뒤로 미루게 만듭니다.`
      : b === "ok"
      ? `${name}은 겉으로는 유지되지만, 작은 마찰이 누적되며 실행의 속도를 갉아먹습니다. 결과적으로 ${t}가 “언젠가”로 떠밀립니다.`
      : `${name}은 현재 당신의 자원입니다. 이 강점을 다른 영역에 ‘수출’하는 순간, ${t} 같은 과제의 실행률이 급격히 올라갑니다.`;

  const psych =
    categoryId === "selfDevelopment"
      ? `심리적으로는 ‘이상(ideal)과 현실(real)의 간극’이 클수록 완벽주의적 회피가 발생합니다. 완벽하게 못 할 바엔 아예 시작하지 않는 전략이죠.`
      : categoryId === "workLifeBalance"
      ? `심리적으로는 환경 단서(cue)가 불규칙하면 습관 루프가 형성되지 않습니다. 즉, 의지가 아니라 ‘세팅’이 매일 새로 필요해집니다.`
      : categoryId === "career"
      ? `심리적으로는 평가 상황(지원/성과/검증)이 가까울수록 위협 반응이 커집니다. 그래서 실행은 ‘준비’라는 이름으로 무한 연장됩니다.`
      : categoryId === "money"
      ? `심리적으로는 돈 문제는 자기효능감(self-efficacy)을 직접 깎습니다. “어차피 안 될 것”이라는 무력감이 실행을 멈춥니다.`
      : categoryId === "health"
      ? `심리적으로는 수면/에너지 저하는 전전두엽 기능을 떨어뜨려 충동 조절과 계획 실행을 동시에 약화시킵니다.`
      : `심리적으로는 관계 스트레스는 주의 자원(attentional resource)을 소모해, 중요한 과제를 ‘자꾸 생각만 하게’ 만듭니다.`;

  const biz =
    categoryId === "career"
      ? `비즈니스적으로는 실행이 늦어질수록 기회 비용이 커집니다. 동일한 노력으로도 시장/채용 타이밍을 놓치면 결과는 급격히 불리해집니다.`
      : categoryId === "money"
      ? `비즈니스적으로는 현금흐름이 불안정할수록 장기 계획의 옵션이 사라집니다. 옵션이 줄면 선택지가 줄고, 선택지가 줄면 행동도 줄어듭니다.`
      : categoryId === "workLifeBalance"
      ? `비즈니스적으로는 시간 블록이 깨지는 순간 ‘딥워크’가 불가능해집니다. 얕은 작업만 반복되면 성과는 누적되지 않습니다.`
      : categoryId === "health"
      ? `비즈니스적으로는 체력은 생산성의 기반 자산입니다. 기반이 흔들리면 어떤 전략도 지속되지 않습니다.`
      : categoryId === "relationship"
      ? `비즈니스적으로는 관계는 협업·정보·감정 안정의 인프라입니다. 인프라가 불안하면 실행 속도보다 ‘수습 비용’이 커집니다.`
      : `비즈니스적으로는 학습은 복리 자산입니다. 늦어질수록 격차가 벌어지고, 격차는 다시 회피를 강화합니다.`;

  return `${base} ${psych} ${biz}`;
}

function quickFixToday(categoryId: CategoryId, task: string) {
  const t = normalizeText(task, "미루고 있는 핵심 과제", 40);
  switch (categoryId) {
    case "workLifeBalance":
      return `책상 위에서 “가장 신경 쓰이는 것” 3개만 즉시 치우고, ${t}의 첫 도구/파일을 10분만 켭니다.`;
    case "health":
      return `오늘은 운동이 아니라 ‘수면/물/산책’ 중 1개만 실행합니다: 물 500ml + 10분 걷기.`;
    case "money":
      return `지출 TOP3를 캡처하고, 구독 1개를 당장 해지합니다.`;
    case "career":
      return `이력서/자료를 “열기만” 하고, 20분 타이머로 초안 1개를 끝냅니다.`;
    case "relationship":
      return `답장 미룬 대화 1개에 1문장만 보내고, 단톡 알림을 뮤트합니다.`;
    case "selfDevelopment":
      return `학습 자료 1개를 열고 5분만 재생한 뒤, 바로 종료합니다(중요: 완주 금지).`;
  }
}

function riskIfIgnored(categoryId: CategoryId, task: string) {
  const t = normalizeText(task, "그 과제", 40);
  switch (categoryId) {
    case "money":
      return `${t}를 미루는 동안, 불안이 커지고 ‘단기 쾌락 지출’로 다시 회복하려는 패턴이 강화됩니다.`;
    case "career":
      return `${t}가 “준비만 하는 프로젝트”로 굳어지고, 자신감이 실력보다 먼저 무너집니다.`;
    case "relationship":
      return `${t}와 무관해 보이는 관계 마찰이 주의력을 갉아먹고, 실행은 항상 ‘뒷순위’가 됩니다.`;
    case "health":
      return `에너지 저하가 누적되면 계획은 계속 바뀌고, 결국 ${t}는 “엄두가 안 나는 일”로 고정됩니다.`;
    case "selfDevelopment":
      return `이상은 커지는데 진척이 없어서, ${t}는 “시작하면 실패가 보이는 일”처럼 느껴집니다.`;
    case "workLifeBalance":
      return `환경이 정리되지 않으면 시작 비용이 계속 발생하고, ${t}는 매일 ‘첫날’로 되돌아갑니다.`;
  }
}

function buildComboMechanism(primary: CategoryId, secondary: CategoryId) {
  const p = CATEGORY_LABELS[primary];
  const s = CATEGORY_LABELS[secondary];

  // 조합별 “심리적 감옥” 메커니즘(팩폭 톤, 그러나 고급스럽게)
  // 너무 많은 케이스를 다 쓰기보단, 기본 구조 + 몇 가지 변형.
  if (primary === "workLifeBalance" && secondary === "selfDevelopment") {
    return `핵심은 “환경(일/삶 균형)의 마찰”과 “기준(자기계발)의 이상치”가 만나, 시작 자체가 매일 재설치되는 구조입니다. 하루가 조금만 흔들려도 루틴이 깨지고, 깨진 루틴은 다시 완벽주의로 이어져 결국 아무것도 못 하는 ‘심리적 감옥’을 만듭니다.`;
  }
  if (primary === "selfDevelopment" && secondary === "workLifeBalance") {
    return `핵심은 “기준(자기계발)의 과잉”과 “시간/환경(일/삶 균형)의 붕괴”가 결합해, ‘완벽하게 할 시간’이 아니면 아예 시작하지 않는 구조가 만들어졌다는 점입니다. 결과적으로 실행은 늘 대기열에만 쌓이고, 당신은 스스로를 더 압박하게 됩니다.`;
  }
  if (primary === "career" && secondary === "health") {
    return `핵심은 커리어의 평가 압박이 건강(에너지)을 잠식하고, 에너지가 낮아질수록 커리어 실행은 더 두려워지는 악순환입니다. 이 조합은 ‘실력’이 아니라 ‘컨디션’이 성과를 결정하게 만들고, 그래서 당신은 계속 준비만 하게 됩니다.`;
  }
  if (primary === "money" && secondary === "workLifeBalance") {
    return `핵심은 돈의 불안이 시간/환경을 흔들고, 환경이 흔들리면 다시 소비로 안정감을 사려는 패턴이 강화되는 구조입니다. 이 구조에서는 계획이 아니라 불안이 당신의 일정과 행동을 설계합니다.`;
  }

  return `핵심은 ${p}의 약점이 ‘시작 비용’을 키우고, ${s}의 약점이 ‘유지 비용’을 키운다는 점입니다. 시작이 어렵고 유지도 어렵기 때문에, 당신의 목표는 늘 “생각은 하지만 실행은 못 하는” 상태로 고정됩니다.`;
}

type ComboKey = `${CategoryId}|${CategoryId}`;

function comboKey(primary: CategoryId, secondary: CategoryId): ComboKey {
  return `${primary}|${secondary}`;
}

function comboScenarioParagraphs(args: {
  style: ReportStyle;
  primary: CategoryId;
  secondary: CategoryId;
  scores: Record<CategoryId, number>;
  procrastination: string;
  concreteChange: string;
  emotionalBarrier: string;
}): string[] {
  const { style, primary, secondary, scores } = args;
  const t = args.procrastination;
  const v = args.concreteChange;
  const barrier = args.emotionalBarrier;
  const p = CATEGORY_LABELS[primary];
  const s = CATEGORY_LABELS[secondary];
  const pSig = scoreSignal(scores[primary] ?? 0);
  const sSig = scoreSignal(scores[secondary] ?? 0);

  const k = comboKey(primary, secondary);

  const baseEvidence =
    style === "pack"
      ? `데이터가 증명하는 당신의 현재 위치입니다. ${p} 점수는 ${pSig.s}/30으로, 결함(부족분)이 ${pSig.lack}점(${pSig.lackPct}%)입니다. ${s}는 ${sSig.s}/30(부족 ${sSig.lack}점, ${sSig.lackPct}%). 이 조합은 “시작도 어렵고, 시작해도 유지가 안 되는” 형태로 당신을 멈춥니다.`
      : `데이터가 증명하는 당신의 현재 위치입니다. ${p} 점수는 ${pSig.s}/30, ${s}는 ${sSig.s}/30입니다. 숫자는 당신을 평가하려는 게 아니라, 어떤 조건에서 무너지는지를 알려주는 지도예요.`;

  // 최소 20개 이상의 조합을 로직화(명시적 switch 케이스 + 강화 분기)
  switch (k) {
    case "workLifeBalance|selfDevelopment":
      return [
        baseEvidence,
        style === "pack"
          ? `당신은 ‘시간이 없어서’가 아니라, 시간을 못 쓰게 만드는 환경을 방치해 왔습니다. 책상, 일정, 알림, 사람… 전부 열려 있고 경계는 없습니다. 그 상태에서 자기계발 기준만 높여놨으니 ${t}는 시작하자마자 “완벽하게 못 하면 의미 없음”으로 판정되고 종료됩니다.`
          : `일/삶 균형이 낮으면 매일 “세팅”부터 다시 해야 해요. 그 피로 위에 자기계발 기준(완벽하게 하고 싶은 마음)이 올라타면, 시작이 무겁고 두려워집니다. 그래서 ${t}는 능력이 아니라 ‘환경 마찰’ 때문에 멈춥니다.`,
        style === "pack"
          ? `이건 심리적 감옥입니다. 기준은 높은데 환경은 엉망이니, 당신은 매일 “나는 또 못 했어”라는 자기 비난으로 자신감을 깎고, 그 깎인 자신감이 다음 날의 시작을 더 어렵게 만듭니다.`
          : `이 조합이 위험한 이유는 “못 하는 나”라는 정체감을 만들기 쉬워서예요. 하지만 해결은 구조적입니다. 환경 마찰을 먼저 줄이면, 당신의 간절함은 실행으로 바뀔 수 있습니다.`,
      ];
    case "selfDevelopment|workLifeBalance":
      return [
        baseEvidence,
        style === "pack"
          ? `완벽주의가 당신을 똑똑하게 만들어준 적도 있겠죠. 그런데 지금은 독입니다. ‘제대로 할 시간’이 아니면 시작하지 않는 선택을 반복했고, 그 선택이 ${t}를 “대기열”에 처박았습니다.`
          : `자기계발이 낮을 때는 “나는 아직 부족하다”는 감각이 커지고, 일/삶 균형이 낮을 때는 회복이 안 됩니다. 이 둘이 만나면, 시작을 ‘시험’처럼 느끼게 돼요. 그래서 ${t}는 실행이 아니라 긴장으로 변합니다.`,
        style === "pack"
          ? `당신은 ‘바쁘다’가 아니라 ‘무서워서’ 미룹니다. 실패가 확정된 듯 보이는 시작을 피한 거예요.`
          : `무서움은 자연스러운 반응이에요. 중요한 건 무서움을 없애는 게 아니라, 무서움이 있어도 움직이는 구조를 만드는 겁니다.`,
      ];
    case "career|workLifeBalance":
      return [
        baseEvidence,
        style === "pack"
          ? `커리어는 결과가 쌓이는 게임인데, 당신은 시간을 산산조각 내고 있습니다. 깊게 못 파고, 얕게만 만지다 끝내니까 “진척이 없는 노력”만 늘어납니다. 그래서 ${t}는 늘 ‘준비’ 단계에서 썩습니다.`
          : `커리어는 집중과 회복이 함께 가야 지속돼요. 일/삶 균형이 무너지면 커리어 과제는 항상 ‘마지막’으로 밀립니다. 그 결과 ${t}는 능력 문제가 아니라 시간 구조 문제로 멈춰요.`,
        style === "pack"
          ? `당신이 제자리걸음인 이유는 재능이 아니라, 일정 관리 실패가 만든 구조적 패배입니다.`
          : `당신이 지친 건 의지가 약해서가 아니라, 시스템이 당신을 소모시키는 방향으로 짜여 있기 때문입니다.`,
      ];
    case "career|selfDevelopment":
      return [
        baseEvidence,
        style === "pack"
          ? `커리어가 낮고 자기계발도 낮다는 건 “공부를 안 했다”가 아니라, 배우는 걸 ‘성과 불안’과 연결해버렸다는 뜻입니다. 그래서 배우기 시작하면 바로 평가당할 것 같고, 결국 도망칩니다. ${t}도 마찬가지예요.`
          : `커리어 불안이 크면 학습은 위로가 아니라 압박이 됩니다. ‘지금 이걸 배워서 뭐가 달라지지?’라는 무력감이 생기고, 그 무력감이 ${t}의 시작을 막습니다.`,
        style === "pack"
          ? `“시간이 없어서”가 아니라, 실패가 싫어서 시작을 안 한 겁니다.`
          : `시작이 두려운 건 그만큼 중요하다는 신호예요. 작은 성공 경험을 설계하면 두려움은 줄어듭니다.`,
      ];
    case "career|health":
      return [
        baseEvidence,
        style === "pack"
          ? `커리어 스트레스가 건강(에너지)을 잠식하고, 에너지가 낮아질수록 커리어 실행은 더 두려워지는 악순환입니다. 결과적으로 ${t}는 ‘할 수 없는 일’처럼 과장됩니다.`
          : `건강이 흔들리면 실행 기능(계획·억제·지속)이 먼저 무너져요. 그 상태에서 커리어 과제는 위협으로 느껴지고, ${t}는 회피로 굳어집니다.`,
        style === "pack"
          ? `이 조합은 “열심히 하려고 할수록 망하는” 패턴을 만듭니다.`
          : `당신이 멈춘 건 약해서가 아니라, 과부하가 오래 지속됐기 때문입니다.`,
      ];
    case "money|workLifeBalance":
      return [
        baseEvidence,
        style === "pack"
          ? `현금흐름이 불안정한데 환경까지 흔들리니, 당신의 하루는 “수습”으로 끝납니다. 수습만 반복하는 사람은 성장 과제를 못 합니다. ${t}는 항상 내일로 밀려요.`
          : `돈의 불안은 계획을 만들 여유를 빼앗고, 일/삶 균형이 낮으면 그 불안이 매일 재생산됩니다. 그래서 ${t}는 ‘들어갈 자리’가 없어요.`,
        style === "pack"
          ? `말을 바꾸면: 당신은 “성장”이 아니라 “생존”만 하고 있습니다.`
          : `생존 모드가 길어지면, 실행은 자연스럽게 멈춥니다. 구조를 바꾸면 회복이 시작됩니다.`,
      ];
    case "relationship|workLifeBalance":
      return [
        baseEvidence,
        style === "pack"
          ? `관계가 경계를 뚫고 들어오니 하루가 깨지고, 하루가 깨지니 균형이 무너집니다. 균형이 무너지면 ${t}는 ‘시작할 시간’ 자체가 없어져요.`
          : `관계는 에너지를 줄 수도, 빼앗을 수도 있어요. 지금은 경계가 약해서 ${t}를 위한 공간이 만들어지지 않습니다.`,
        style === "pack"
          ? `당신은 “착한 사람”을 선택하느라, “움직이는 사람”을 포기해 왔습니다.`
          : `배려는 강점이에요. 이제 배려가 자기 소모가 되지 않도록 구조를 조정해야 해요.`,
      ];
    case "relationship|career":
      return [
        baseEvidence,
        style === "pack"
          ? `관계 스트레스는 ‘생각’만 늘리고, 커리어 스트레스는 ‘평가 공포’를 키웁니다. 그럼 ${t}는 실행이 아니라 불안의 대상이 됩니다.`
          : `관계로 소모되면 집중이 어려워지고, 커리어 과제는 더 무겁게 느껴집니다. 그래서 ${t}는 심리적 무게 때문에 밀립니다.`,
        style === "pack"
          ? `남의 감정 처리하다가, 내 인생은 미뤄버린 겁니다.`
          : `타인을 돌보는 능력은 강점이에요. 이제 그 강점을 ‘나를 위한 경계’로 돌리는 연습이 필요합니다.`,
      ];
    case "health|workLifeBalance":
      return [
        baseEvidence,
        style === "pack"
          ? `건강이 낮고 균형이 낮으면, 실행은 “의지”가 아니라 “남은 체력”으로 결정됩니다. 그럼 ${t}는 절대 이길 수 없습니다.`
          : `회복이 없는 일정은 실행 기능을 고장냅니다. ${t}를 시작하기 전에 ‘그릇’을 먼저 키워야 해요.`,
        style === "pack"
          ? `지금 당신은 목표가 아니라 피로와 싸우고 있습니다.`
          : `피로는 게으름이 아니라 신호예요. 회복을 설계하면 실행이 따라옵니다.`,
      ];
    case "health|career":
      return [
        baseEvidence,
        style === "pack"
          ? `건강이 흔들리니 커리어가 더 무섭고, 커리어가 무서우니 잠이 더 깨집니다. 악순환이죠. ${t}는 이 악순환의 첫 희생양입니다.`
          : `당신의 실행이 멈춘 건 의지가 아니라 회복의 결핍 때문일 수 있어요. 회복이 생기면 커리어 과제도 덜 위협적으로 느껴집니다.`,
        style === "pack"
          ? `몸이 무너지면 정신은 ‘합리화’로 도망갑니다.`
          : `몸이 무너지면 마음은 자신을 보호하기 위해 회피를 선택합니다. 그건 생존 전략이에요.`,
      ];
    case "selfDevelopment|career":
      return [
        baseEvidence,
        style === "pack"
          ? `자기계발이 낮으면 “나는 부족하다”가 기본값이 되고, 커리어가 낮으면 “평가받으면 끝난다”가 기본값이 됩니다. 그럼 ${t}는 시작할수록 자존감이 무너질 것 같아 도망갑니다.`
          : `부족함의 감각이 크면 배움도 압박이 됩니다. 그 압박이 커리어 실행을 더 어렵게 만들고, ${t}를 미루는 습관이 굳어집니다.`,
        style === "pack"
          ? `당신은 실력을 키우는 게 아니라, 자책을 키웠습니다.`
          : `자책은 당신을 움직이게 하지 않아요. 작은 성취가 자책을 대체해야 합니다.`,
      ];
    case "health|selfDevelopment":
      return [
        baseEvidence,
        style === "pack"
          ? `에너지가 낮으면 배우는 것도 짜증이 납니다. 짜증은 회피로 이어지고, 회피는 “나는 못 한다”는 신념을 강화합니다. ${t}도 같은 루프로 멈춥니다.`
          : `피곤한 상태에서 학습을 하려 하면 당연히 실패 확률이 높아요. 그 실패가 당신을 더 위축시키고, ${t}를 더 어렵게 느끼게 합니다.`,
        style === "pack"
          ? `당신은 계획을 세우는 게 아니라, 피로를 합리화하는 데 에너지를 씁니다.`
          : `피로를 탓하는 게 아니라, 피로를 관리하는 구조를 만들면 됩니다.`,
      ];
    case "selfDevelopment|health":
      return [
        baseEvidence,
        style === "pack"
          ? `기준은 높고 컨디션은 낮습니다. 이 조합은 “나는 준비가 안 됐다”를 무한 재생합니다. 결국 ${t}는 시작할 자격을 스스로 박탈하는 겁니다.`
          : `잘하고 싶은 마음이 큰데 컨디션이 받쳐주지 않으면 자기비난이 커집니다. 그래서 ${t}는 더 멀게 느껴져요.`,
        style === "pack"
          ? `자격 심사관이 된 건 남이 아니라 당신입니다.`
          : `당신은 스스로를 너무 엄격하게 심사하고 있어요. 기준을 “10분 진입”으로 낮추면 달라집니다.`,
      ];
    case "relationship|health":
      return [
        baseEvidence,
        style === "pack"
          ? `관계로 소모되고 건강이 무너지면, 당신은 “사람/상황”에 끌려다니게 됩니다. 그 결과 ${t}는 늘 뒤로 밀리고 자책만 커집니다.`
          : `관계 스트레스와 피로가 결합하면 실행 기능이 먼저 무너져요. ${t}가 안 되는 건 당연한 결과입니다.`,
        style === "pack"
          ? `당신은 당신을 돌보지 않으면서, 왜 인생이 굴러가길 바라죠?`
          : `당신이 지친 건 당신 탓이 아니에요. 지친 상태에서 실행을 요구받은 시간이 길었을 뿐입니다.`,
      ];
    case "money|career":
      return [
        baseEvidence,
        style === "pack"
          ? `돈이 불안하면 커리어를 ‘단기 수익’으로만 보게 됩니다. 그러면 성장형 과제는 전부 사치로 느껴져요. ${t}도 마찬가지로 밀립니다.`
          : `재정 불안은 선택지를 줄이고, 선택지가 줄면 실행도 줄어듭니다. 그래서 ${t}는 “안정되면”으로 미뤄집니다.`,
        style === "pack"
          ? `안정이 오길 기다리지만, 안정은 행동으로만 옵니다.`
          : `안정은 어느 날 갑자기 생기지 않아요. 작은 통제감이 쌓일 때 생깁니다.`,
      ];
    case "career|money":
      return [
        baseEvidence,
        style === "pack"
          ? `커리어가 흔들리니 돈이 불안하고, 돈이 불안하니 더 급해집니다. 급한 사람은 장기 실행을 못 합니다. ${t}는 늘 급한 일에 밀립니다.`
          : `급함은 실수를 부르고, 실수는 불안을 키웁니다. 그래서 커리어/돈 조합에서는 속도보다 리듬이 중요해요.`,
        style === "pack"
          ? `당신은 장기전을 못 견디고, 단기 자극만 쫓게 됩니다.`
          : `장기전을 버티는 힘은 의지가 아니라 리듬에서 나옵니다.`,
      ];
    case "money|selfDevelopment":
      return [
        baseEvidence,
        style === "pack"
          ? `돈이 불안하면 학습은 “나중에”가 됩니다. 그런데 나중에는 오지 않습니다. 당신은 현실을 핑계로 미래를 계속 유예해 왔습니다. ${t}도 똑같아요.`
          : `재정 불안은 안정감을 낮춰 장기 행동을 어렵게 만들어요. 그래서 ${t}도 장기 프로젝트처럼 느껴지고 미뤄집니다.`,
        style === "pack"
          ? `당신은 현실을 핑계로 미래를 포기하고 있습니다.`
          : `현실을 외면하자는 게 아니에요. 작은 통제감이 미래를 다시 열어줍니다.`,
      ];
    case "selfDevelopment|money":
      return [
        baseEvidence,
        style === "pack"
          ? `자기계발이 흔들리면 돈 문제를 더 크게 느낍니다. “나는 부족하다”가 “나는 망할 것”으로 번역되거든요. 그 불안이 ${t}를 더 무섭게 만들고 회피로 굳습니다.`
          : `불안은 당신을 지키려는 신호예요. 다만 지금은 불안이 너무 큰 목소리로 ${t}의 실행을 막고 있습니다.`,
        style === "pack"
          ? `돈이 문제가 아니라, 불안을 키우는 사고가 문제입니다.`
          : `불안을 줄이는 방법은 생각이 아니라 행동의 증거를 쌓는 거예요.`,
      ];
    case "workLifeBalance|career":
      return [
        baseEvidence,
        style === "pack"
          ? `환경이 무너져 있으니 커리어는 ‘언젠가’가 됩니다. 그리고 커리어가 흔들리니 더 불안해져서 일정은 더 꼬입니다. ${t}는 이 꼬임의 희생양이에요.`
          : `일정/환경이 안정돼야 커리어 실행이 붙어요. 지금은 기본 인프라가 불안정해서, ${t}가 매번 첫날로 돌아갑니다.`,
        style === "pack"
          ? `당신은 계획을 세우는 사람이 아니라, 상황에 끌려가는 사람처럼 살고 있습니다.`
          : `상황에 끌려가는 느낌이 강할수록 자책이 커지는데, 자책은 에너지를 더 떨어뜨려요. 그래서 인프라부터 복구해야 합니다.`,
      ];
    case "workLifeBalance|money":
      return [
        baseEvidence,
        style === "pack"
          ? `돈이 불안하면 마음이 급해지고, 급하면 환경을 더 어지럽힙니다. 어지러운 환경은 충동 소비를 부르고, 충동 소비는 다시 불안을 키웁니다. ${t}는 그 사이클에서 ‘항상 밀려나는 일’입니다.`
          : `돈 불안은 안전감(safety)을 낮추고, 안전감이 낮으면 뇌는 장기 과제를 회피합니다. 그래서 ${t}는 의지보다 불안의 크기에 의해 결정돼요.`,
        style === "pack"
          ? `당신은 불안을 행동으로 풀지 않고, 회피/소비로 풀어왔습니다.`
          : `불안을 느끼는 건 정상이에요. 중요한 건 불안을 ‘측정 가능한 행동’으로 전환하는 겁니다.`,
      ];
    case "workLifeBalance|health":
      return [
        baseEvidence,
        style === "pack"
          ? `건강이 낮고 균형이 낮으면, 실행은 “의지”가 아니라 “남은 체력”으로 결정됩니다. 그럼 ${t}는 절대 이길 수 없습니다.`
          : `회복이 없는 일정은 실행 기능을 고장냅니다. ${t}를 시작하기 전에 ‘그릇’을 먼저 키워야 해요.`,
        style === "pack"
          ? `지금 당신은 목표가 아니라 피로와 싸우고 있습니다.`
          : `피로는 게으름이 아니라 신호예요. 회복을 설계하면 실행이 따라옵니다.`,
      ];
    case "workLifeBalance|relationship":
      return [
        baseEvidence,
        style === "pack"
          ? `관계가 경계를 뚫고 들어오니 하루가 깨지고, 하루가 깨지니 균형이 무너집니다. 균형이 무너지면 ${t}는 ‘시작할 시간’ 자체가 없어져요.`
          : `관계는 에너지를 줄 수도, 빼앗을 수도 있어요. 지금은 경계가 약해서 ${t}를 위한 공간이 만들어지지 않습니다.`,
        style === "pack"
          ? `당신은 “착한 사람”을 선택하느라, “움직이는 사람”을 포기해 왔습니다.`
          : `배려는 강점이에요. 이제 배려가 자기 소모가 되지 않도록 구조를 조정해야 해요.`,
      ];
    case "career|relationship":
      return [
        baseEvidence,
        style === "pack"
          ? `커리어 스트레스는 ‘생각’만 늘리고, 관계 스트레스는 ‘평가 공포’를 키웁니다. 그럼 ${t}는 실행이 아니라 불안의 대상이 됩니다.`
          : `관계로 소모되면 집중이 어려워지고, 커리어 과제는 더 무겁게 느껴집니다. 그래서 ${t}는 심리적 무게 때문에 밀립니다.`,
        style === "pack"
          ? `남의 감정 처리하다가, 내 인생은 미뤄버린 겁니다.`
          : `타인을 돌보는 능력은 강점이에요. 이제 그 강점을 ‘나를 위한 경계’로 돌리는 연습이 필요합니다.`,
      ];
    case "career|money":
      return [
        baseEvidence,
        style === "pack"
          ? `커리어가 흔들리니 돈이 불안하고, 돈이 불안하니 더 급해집니다. 급한 사람은 장기 실행을 못 합니다. ${t}는 늘 급한 일에 밀립니다.`
          : `급함은 실수를 부르고, 실수는 불안을 키웁니다. 그래서 커리어/돈 조합에서는 속도보다 리듬이 중요해요.`,
        style === "pack"
          ? `당신은 장기전을 못 견디고, 단기 자극만 쫓게 됩니다.`
          : `장기전을 버티는 힘은 의지가 아니라 리듬에서 나옵니다.`,
      ];
    case "money|health":
      return [
        baseEvidence,
        style === "pack"
          ? `돈 불안은 수면을 깨고, 수면이 깨지면 결정력이 떨어집니다. 결정력이 떨어지면 ${t}는 “나중에”로 밀립니다.`
          : `재정 불안은 스트레스 호르몬을 높여 회복을 방해해요. 그래서 ${t} 같은 장기 과제는 항상 “안정되면”으로 미뤄집니다.`,
        style === "pack"
          ? `당신은 돈 걱정으로 잠을 못 자고, 잠 못 자서 또 돈 걱정을 합니다.`
          : `돈 걱정은 자연스러워요. 다만 걱정이 실행을 막지 않도록, 작은 통제 행동부터 시작해야 합니다.`,
      ];
    case "money|relationship":
      return [
        baseEvidence,
        style === "pack"
          ? `돈 문제는 관계 스트레스를 키우고, 관계 스트레스는 돈 문제를 더 크게 느끼게 만듭니다. ${t}는 그 사이에서 ‘항상 밀려나는 일’입니다.`
          : `재정 불안은 관계에서도 불안을 만들고, 관계 불안은 재정을 더 불안하게 느끼게 해요. 그래서 ${t}는 두 영역 모두에 밀립니다.`,
        style === "pack"
          ? `당신은 돈과 사람 사이에서 계속 끌려다니고 있습니다.`
          : `두 영역 모두 중요하지만, 지금은 하나씩 정리해야 해요. 작은 통제감이 두 영역 모두를 안정시킵니다.`,
      ];
    case "relationship|selfDevelopment":
      return [
        baseEvidence,
        style === "pack"
          ? `관계 스트레스는 학습을 방해하고, 자기계발이 낮으면 관계에서도 자신감이 떨어집니다. ${t}는 그 사이에서 ‘항상 밀려나는 일’입니다.`
          : `관계로 소모되면 학습할 에너지가 없고, 학습이 안 되면 관계에서도 자신감이 떨어져요. 그래서 ${t}는 두 영역 모두에 밀립니다.`,
        style === "pack"
          ? `당신은 사람과 공부 사이에서 계속 끌려다니고 있습니다.`
          : `두 영역 모두 중요하지만, 지금은 하나씩 정리해야 해요. 작은 성취가 두 영역 모두를 안정시킵니다.`,
      ];
    case "relationship|money":
      return [
        baseEvidence,
        style === "pack"
          ? `관계 스트레스는 돈 문제를 더 크게 느끼게 만들고, 돈 문제는 관계를 더 불안하게 만듭니다. ${t}는 그 사이에서 ‘항상 밀려나는 일’입니다.`
          : `관계 불안은 재정 불안을 키우고, 재정 불안은 관계를 더 불안하게 느끼게 해요. 그래서 ${t}는 두 영역 모두에 밀립니다.`,
        style === "pack"
          ? `당신은 사람과 돈 사이에서 계속 끌려다니고 있습니다.`
          : `두 영역 모두 중요하지만, 지금은 하나씩 정리해야 해요. 작은 통제감이 두 영역 모두를 안정시킵니다.`,
      ];
    case "health|money":
      return [
        baseEvidence,
        style === "pack"
          ? `건강이 무너지면 돈 걱정이 커지고, 돈 걱정은 건강을 더 무너뜨립니다. ${t}는 그 사이에서 ‘항상 밀려나는 일’입니다.`
          : `건강이 흔들리면 재정 불안이 커지고, 재정 불안은 건강을 더 흔들어요. 그래서 ${t}는 두 영역 모두에 밀립니다.`,
        style === "pack"
          ? `당신은 몸과 돈 사이에서 계속 끌려다니고 있습니다.`
          : `두 영역 모두 중요하지만, 지금은 하나씩 정리해야 해요. 작은 회복이 두 영역 모두를 안정시킵니다.`,
      ];
    case "health|relationship":
      return [
        baseEvidence,
        style === "pack"
          ? `건강이 무너지면 관계 스트레스가 커지고, 관계 스트레스는 건강을 더 무너뜨립니다. ${t}는 그 사이에서 ‘항상 밀려나는 일’입니다.`
          : `건강이 흔들리면 관계에서도 에너지가 부족하고, 관계 스트레스는 건강을 더 흔들어요. 그래서 ${t}는 두 영역 모두에 밀립니다.`,
        style === "pack"
          ? `당신은 몸과 사람 사이에서 계속 끌려다니고 있습니다.`
          : `두 영역 모두 중요하지만, 지금은 하나씩 정리해야 해요. 작은 회복이 두 영역 모두를 안정시킵니다.`,
      ];
    case "selfDevelopment|relationship":
      return [
        baseEvidence,
        style === "pack"
          ? `자기계발이 낮으면 관계에서도 자신감이 떨어지고, 관계 스트레스는 학습을 방해합니다. ${t}는 그 사이에서 ‘항상 밀려나는 일’입니다.`
          : `자기계발이 흔들리면 관계에서도 자신감이 떨어지고, 관계 스트레스는 학습할 에너지를 빼앗아요. 그래서 ${t}는 두 영역 모두에 밀립니다.`,
        style === "pack"
          ? `당신은 공부와 사람 사이에서 계속 끌려다니고 있습니다.`
          : `두 영역 모두 중요하지만, 지금은 하나씩 정리해야 해요. 작은 성취가 두 영역 모두를 안정시킵니다.`,
      ];
    default:
      // fallback도 충분히 길게
      return [
        baseEvidence,
        buildComboMechanism(primary, secondary),
        style === "pack"
          ? `정리합니다. 당신이 ${t}를 못 하는 건 “능력”이 아니라 “선택”의 문제였고, 그 선택을 유도한 건 ${p}×${s} 병목 구조입니다.`
          : `정리해 볼게요. ${t}가 막히는 건 성격이 나빠서가 아니라, ${p}×${s} 조합이 위험 신호를 크게 만들기 때문입니다.`,
        style === "pack"
          ? `그리고 마지막. “${v}”을 말해놓고도 못 가는 이유는 목표가 약해서가 아니라, 회피를 끊을 구조를 아직 만들지 않았기 때문입니다.`
          : `그리고 마지막. “${v}”은 아직 늦지 않았어요. 구조를 바꾸면 간절함이 실행으로 번역됩니다.`,
      ];
  }
}

export function generatePremiumReport(input: {
  scores: Record<CategoryId, number>;
  primary: CategoryId;
  secondary: CategoryId;
  procrastination: string;
  concreteChange: string;
  emotionalBarrier: string;
  style?: ReportStyle;
  gapIndex?: number;
  desireScores?: Record<CategoryId, number>;
  actionScores?: Record<CategoryId, number>;
}): PremiumReport {
  const style: ReportStyle = input.style ?? "pack";
  const gapIndex = input.gapIndex ?? 0;
  const desireScores = input.desireScores ?? input.scores;
  const actionScores = input.actionScores ?? input.scores;

  const procrastination = normalizeText(
    input.procrastination,
    "미루고 있는 핵심 과제"
  );
  const concreteChange = normalizeText(input.concreteChange, "구체적인 변화", 120);
  const emotionalBarrier = normalizeText(input.emotionalBarrier, "심리적 저항선", 100);

  const primary = input.primary;
  const secondary = input.secondary;
  const scores = input.scores;

  const highGap = gapIndex >= 50;

  const oneLiner =
    style === "pack"
      ? `당신이 적은 “${procrastination}”이 계속 멈추는 이유는 성격이 아니라, ${CATEGORY_LABELS[primary]}×${CATEGORY_LABELS[secondary]} 병목 조합이 만든 ‘회피 구조’ 때문입니다.`
      : `당신이 적은 “${procrastination}”이 계속 멈추는 이유는 의지 부족이 아니라, ${CATEGORY_LABELS[primary]}×${CATEGORY_LABELS[secondary]} 병목 조합이 만든 ‘과부하 구조’ 때문입니다.`;

  const diagnosis: PremiumDiagnosisSection[] = [
    {
      title: style === "pack" ? "요약 결론 (객관적 사실 진단)" : "요약 결론 (섬세한 상담)",
      paragraphs: [
        oneLiner,
        ...toneHook(style, procrastination, gapIndex),
        style === "pack"
          ? `핵심은 간단합니다. 당신은 “할 마음”이 없는 게 아니라, “실패할 용기”가 없었습니다. 그래서 시작을 피했고, 그 회피를 가능하게 만든 게 ${CATEGORY_LABELS[primary]}×${CATEGORY_LABELS[secondary]} 구조입니다.`
          : `핵심은 간단합니다. 당신은 “할 마음”이 없는 게 아니라, “지쳐서” 시작을 못 한 겁니다. 그래서 회피가 생겼고, 그 회피를 강화한 게 ${CATEGORY_LABELS[primary]}×${CATEGORY_LABELS[secondary]} 구조입니다.`,
      ],
      bullets: [
        `1위 병목: ${CATEGORY_LABELS[primary]} (현재 가장 심각한 제약)`,
        `2위 병목: ${CATEGORY_LABELS[secondary]} (잠재적 위험, 재발 트리거)`,
        `해결 시 기대되는 변화: “${concreteChange}”`,
        `심리적 저항선: "${emotionalBarrier}"`,
        ...(gapIndex > 0
          ? [
              `욕망 vs 현실 괴리 지수: ${gapIndex}점 (메타인지 ${highGap ? "부전" : "양호"})`,
            ]
          : []),
        `해설 스타일: ${describeStyle(style)}`,
      ],
    },
    {
      title: "왜 이 조합이 당신의 인생을 막는가",
      paragraphs: [
        ...comboScenarioParagraphs({
          style,
          primary,
          secondary,
          scores,
          procrastination,
          concreteChange,
          emotionalBarrier,
        }),
        style === "pack"
          ? `결론: 당신이 적은 “${procrastination}”을 달성하지 못하는 진짜 이유는 ${CATEGORY_LABELS[primary]}가 만든 ‘시작 회피’와 ${CATEGORY_LABELS[secondary]}가 만든 ‘재발 트리거’가 결합했기 때문입니다. 이걸 끊으려면 “마음”이 아니라 “행동 구조”를 바꿔야 합니다.`
          : `결론: 당신이 적은 “${procrastination}”이 멈추는 이유는 ${CATEGORY_LABELS[primary]}에서 시작 비용이 커지고, ${CATEGORY_LABELS[secondary]}에서 유지가 흔들리기 때문입니다. 그래서 이 리포트는 다그치기보다, 행동이 나오게 만드는 구조를 제공합니다.`,
      ],
    },
    {
      title: "당신의 주관식 답변을 못 하는 ‘진짜 이유’",
      paragraphs: [
        `당신이 적은 “${procrastination}”은 겉으로는 하나의 일처럼 보이지만, 실제로는 여러 단계(준비-시작-유지-완료)로 나뉩니다. 지금 당신은 준비 단계에서 이미 과부하가 걸려 있습니다. 그래서 시작이 ‘결단’이 아니라 ‘고통’으로 느껴집니다.`,
        `“${concreteChange}”를 달성하지 못하는 이유는 목표가 부족해서가 아닙니다. 목표는 이미 충분히 명확합니다. 문제는 ${CATEGORY_LABELS[primary]} 병목 때문에 목표를 행동으로 바꾸는 통로가 좁다는 점입니다. 그리고 ${CATEGORY_LABELS[secondary]} 병목은 그 통로를 자꾸 무너뜨리는 ‘재발 장치’로 작동합니다. 당신이 언급한 "${emotionalBarrier}"는 바로 이 구조적 문제가 만들어낸 심리적 저항선입니다.`,
        style === "pack"
          ? `따라서 해답도 단순합니다. 당신이 “할지 말지”를 고민할 틈이 없게 만들어야 합니다. 아래 7일 워크북은 고민을 빼앗고, 행동만 남깁니다.`
          : `따라서 해답도 단순합니다. 당신을 비난하지 않고도 움직이게 만드는 구조가 필요합니다. 아래 7일 워크북은 작은 성공 경험을 설계해, 실행을 다시 가능하게 합니다.`,
      ],
    },
  ];

  const categoryCards: CategoryCardInsight[] = (
    Object.entries(scores) as [CategoryId, number][]
  )
    .map(([categoryId, score]) => {
      const b = bandOf(score);
      return {
        categoryId,
        score,
        band: b,
        headline: categoryHeadlines(categoryId, b),
        expertComment: expertCommentFor(categoryId, score, procrastination),
        riskIfIgnored: riskIfIgnored(categoryId, procrastination),
        quickFixToday: quickFixToday(categoryId, procrastination),
      };
    })
    // 점수 낮은 순으로 정렬(보고서 읽기 흐름)
    .sort((a, b) => a.score - b.score);

  return {
    primary,
    secondary,
    scores,
    procrastination,
    concreteChange,
    emotionalBarrier,
    style,
    gapIndex,
    desireScores,
    actionScores,
    diagnosis,
    categoryCards,
    oneLiner,
  };
}

