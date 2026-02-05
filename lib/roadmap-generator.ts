import type { CategoryId } from "./survey-data";
import { CATEGORY_LABELS } from "./survey-data";

export interface DayAction {
  day: number;
  focus: CategoryId;
  title: string;
  actions: string[];
  reflection: string;
}

function normalizeTask(task: string) {
  const t = task.trim();
  if (!t) return "당신이 미루고 있는 핵심 과제";
  // 너무 길면 40자 정도로 잘라 UI에서 과도하게 튀지 않게
  return t.length > 40 ? `${t.slice(0, 40)}…` : t;
}

function getCategoryActionBank(category: CategoryId, task: string, vision: string) {
  const t = normalizeTask(task);
  const v = vision.trim();

  switch (category) {
    case "money":
      return [
        `지금 쓰는 카드/계좌 앱을 열고, 최근 7일 지출 TOP3를 캡처해 갤러리에 저장한다`,
        `캡처한 TOP3 중 1개를 오늘 ‘즉시 취소/중단’한다 (구독 해지/주문 취소/결제 삭제 중 택1)`,
        `은행 앱에서 자동이체 1개를 만든다: “비상금” 이름으로 월급날 다음날 10,000원`,
        `내일 10분만 쓸 “고정비 점검 리스트”를 만든다: 통신/구독/보험/교통 (4개만)`,
        `이번 주 남은 기간 ‘지출 금지 카테고리’ 1개를 지정하고 앱 알림(리마인더)을 켠다`,
      ];
    case "career":
      return [
        `컴퓨터에서 이력서/포트폴리오 파일을 “열기”만 한다 (수정 금지, 3분)`,
        `지원/프로젝트/학습 중 하나를 고르고, 오늘 할 수 있는 “가장 작은 제출물” 1개를 만든다 (예: 10줄 요약, 1페이지 슬라이드)`,
        `채용 사이트/사내 공고/프로젝트 보드 중 1곳을 열고 “저장/북마크” 3개만 찍는다`,
        `메일/카톡으로 ‘도움 요청 메시지’ 1개를 보낸다: “OO 관련 10분만 조언 가능할까요?”`,
        `오늘 밤 20분 타이머를 켜고, ${t}와 연결되는 결과물 1개를 ‘완성’한다 (초안이어도 OK)`,
      ];
    case "relationship":
      return [
        `카톡/메신저를 열고 “답장 미룬 대화” 1개를 선택해 1문장 답장을 보낸다 (길게 쓰지 말기)`,
        `관계 스트레스를 주는 사람 1명을 정하고, 앞으로 7일간 ‘응답 시간 규칙’을 만든다: “내가 답장하는 시간은 20:00~20:30”`,
        `고마운 사람 1명에게 감사 문장 2줄을 복사해 보낸다: “덕분에 OO가 편해졌어요. 고마워요.”`,
        `이번 주 만날 사람 1명을 정하고 캘린더에 30분만 블록을 만든다 (장소 미정이어도 OK)`,
        `${t}를 방해하는 관계 요인을 1개 끊는다: “단톡 알림 끄기/뮤트/차단” 중 하나를 실행한다`,
      ];
    case "health":
      return [
        `오늘 ‘운동’ 대신 “운동복을 꺼내 문 앞에 걸어두기”를 실행한다 (1분)`,
        `물 500ml를 책상/침대 옆에 두고, 지금 바로 10번 마신다`,
        `내일 아침 알람을 10분 앞당기고, 알람 이름을 “기상=Day1 시작”으로 바꾼다`,
        `오늘 야식/간식 1개를 “구매하지 않기”로 바꾸기: 편의점 앱/배달앱을 24시간 삭제한다`,
        `밤 23:30에 “불 끄기” 리마인더를 켠다 (한 번만)`,
      ];
    case "selfDevelopment":
      return [
        `배우고 싶은 주제와 관련된 무료 강의/글 1개를 열고, ‘재생 5분’만 한다 (끝까지 보지 말기)`,
        `노트 앱을 열고 제목을 “${t}를 막는 패턴”으로 만든 뒤, 떠오르는 단어 3개만 적는다`,
        `오늘 25분 타이머를 켜고, 한 가지 자료만 정리한다: 폴더 이름을 “DAY1”로 만들고 파일 3개 이동`,
        `${v ? `“${v}”` : "3개월 뒤 원하는 변화"}를 향해, 내일 할 행동 1개를 캘린더에 ‘시간’으로 박는다 (예: 20:30~20:50)`,
        `SNS/유튜브 중독 차단: 앱 1개를 홈 화면 2페이지 뒤로 밀어 ‘접근 비용’을 올린다`,
      ];
    case "workLifeBalance":
      return [
        `책상 위에서 “가장 신경 쓰이는 물건/서류” 3개만 골라 즉시 치운다 (버리기/파쇄/서랍 넣기 중 택1)`,
        `오늘 업무/할일 앱에서 “해야 할 것” 1개를 삭제한다 (삭제가 어렵다면 ‘다음 달’로 미루기)`,
        `타이머 15분을 켜고, ${t}를 ‘준비 단계’만 끝낸다: 파일 열기/도구 꺼내기/첫 줄 쓰기 중 1개`,
        `캘린더에 “무조건 쉬는 30분”을 내일 넣고, 그 시간엔 핸드폰을 다른 방에 둔다`,
        `오늘 밤, 내일 할 일 3개만 남기고 나머지는 ‘보류’로 이동한다 (3개 이상 금지)`,
      ];
  }
}

export function generate7DayRoadmap(
  primary: CategoryId,
  secondary: CategoryId,
  procrastination: string,
  concreteChange: string
): DayAction[] {
  const t = normalizeTask(procrastination);
  const v = concreteChange.trim();

  const p = getCategoryActionBank(primary, procrastination, concreteChange);
  const s = getCategoryActionBank(secondary, procrastination, concreteChange);

  // “해보세요/적어보세요” 금지: 행동을 직접 지정한다.
  const roadmap: DayAction[] = [
    {
      day: 1,
      focus: primary,
      title: `${CATEGORY_LABELS[primary]} 병목을 끊는 ‘첫 조치’`,
      actions: [p[0], p[1], `타이머 10분. ${t}의 “첫 화면/첫 도구/첫 파일”만 켜고 종료한다`],
      reflection:
        `오늘 ${t}가 “덜 무서워진” 순간이 있었다면, 그때의 조건(장소/시간/사람/기분)을 한 줄로 남긴다`,
    },
    {
      day: 2,
      focus: primary,
      title: `${CATEGORY_LABELS[primary]}에서 ‘속도’ 만들기`,
      actions: [p[2], p[3], `오늘 끝낼 단위는 “완성”이 아니라 “종료”다: 20분 후 무조건 종료한다`],
      reflection:
        `중간에 멈춘 이유를 감정으로 쓰지 말고 “사실”로만 쓴다: (예: 알림 3회, 자리 불편, 파일 찾기 5분)`,
    },
    {
      day: 3,
      focus: primary,
      title: `${t}를 막는 ‘환경/마찰’을 제거`,
      actions: [p[4], `핸드폰 알림을 2시간만 끈다 (집중 모드/방해금지)`, `작업 공간에서 “보이는 물건” 5개만 치운다`],
      reflection:
        `오늘은 의지가 아니라 “마찰”이 성과를 만들었다. 가장 효과 있었던 마찰 제거 1가지는 무엇이었나?`,
    },
    {
      day: 4,
      focus: primary,
      title: `${t}의 ‘첫 결과물’을 뽑는 날`,
      actions: [
        `타이머 30분. ${t}에서 “타인에게 보여줄 수 있는 조각” 1개를 만든다 (초안/스샷/목차/정리본 중 택1)`,
        `그 조각을 파일명에 날짜를 붙여 저장한다 (예: ${new Date().toISOString().slice(0, 10)})`,
        `보여줄 사람이 없으면 “미래의 나”에게 보낸다: 메일 임시보관함에 첨부하고 저장`,
      ],
      reflection:
        `오늘의 결과물 1개가 만든 심리적 변화는? (예: 마음이 가벼워짐/시작이 쉬워짐/현실감이 생김)`,
    },
    {
      day: 5,
      focus: secondary,
      title: `${CATEGORY_LABELS[secondary]} 잠재 리스크 차단`,
      actions: [s[0], s[1], `오늘은 “증거”를 만든다: 실행했다는 흔적(캡처/사진/완료표시) 1개 저장`],
      reflection:
        `Secondary 영역이 흔들리면 Primary도 같이 무너진다. 오늘 가장 위험했던 순간은 언제였나?`,
    },
    {
      day: 6,
      focus: secondary,
      title: `두 병목을 ‘한 번에’ 다루는 연결 동작`,
      actions: [
        s[2],
        `타이머 20분. ${t} 관련 행동을 “Secondary 방식”으로 단순화한다 (예: 연락 1통/삭제 1개/예약 1개)`,
        `내일의 Day7을 위해 캘린더에 30분 블록을 만든다 (시간만 박기)`,
      ],
      reflection:
        `오늘 만든 연결 동작이 내일의 진입장벽을 얼마나 낮췄나? 0~10점으로만 매긴다`,
    },
    {
      day: 7,
      focus: primary,
      title: `7일 성과를 ‘시스템’으로 고정`,
      actions: [
        `지난 6일 동안 저장한 “증거”를 한 폴더에 모은다 (사진/캡처/파일)`,
        `다음 7일에 반복할 ‘최소 루틴’ 1개를 고정한다: “매일 20분 타이머 + 첫 조각 만들기”`,
        v
          ? `“${v}”를 위해, 다음 주 달력에 ‘반복 2회’만 넣는다 (예: 화/목 20:30~20:50)`
          : `다음 주 달력에 ‘반복 2회’만 넣는다 (시간만, 내용은 비워도 됨)`,
      ],
      reflection:
        `결론: ${t}는 의지 문제가 아니라, ${CATEGORY_LABELS[primary]}×${CATEGORY_LABELS[secondary]} 조합이 만든 구조 문제였다. 내가 바꾼 구조 1가지는?`,
    },
  ];

  return roadmap;
}
