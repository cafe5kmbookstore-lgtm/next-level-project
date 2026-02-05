import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* 히어로 섹션 */}
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-20 sm:px-8 lg:px-12">
        <div className="flex flex-col items-center text-center">
          {/* 브랜드 배지 */}
          <span className="mb-8 inline-block rounded-full bg-[var(--accent-light)] px-5 py-2.5 text-sm font-semibold text-[var(--accent)] shadow-sm">
            넥스트 레벨
          </span>

          {/* 메인 카피 */}
          <h1 className="mb-8 max-w-2xl text-4xl font-bold leading-[1.6] tracking-tight text-[var(--foreground)] sm:text-5xl lg:text-[3rem]">
            더 나은 삶을 원하지만,
            <br className="mb-2" />
            무엇부터 할지 모르는 당신을 위한
            <br className="mb-2" />
            <span className="text-[var(--accent)]">[7일 행동 지시서]</span>
          </h1>

          {/* 서브 카피 */}
          <p className="mb-14 max-w-xl text-xl leading-relaxed text-[var(--muted)] sm:text-2xl">
            30개의 날카로운 질문을 통해 당신의 성장을 가로막는 병목을 진단하고,
            <br className="hidden sm:block" />
            오키로가 제안하는 개인화 로드맵을 받아보세요.
          </p>

          {/* CTA 버튼 */}
          <Link
            href="/diagnosis"
            className="group flex items-center gap-3 rounded-2xl bg-[var(--accent)] px-10 py-5 text-xl font-semibold text-white shadow-lg shadow-orange-500/25 transition-all duration-200 hover:bg-[var(--accent-hover)] hover:shadow-xl hover:shadow-orange-500/30 hover:-translate-y-1 active:translate-y-0"
          >
            지금 바로 내 우선순위 진단하기
            <span className="text-base font-medium text-orange-50">
              (3분 소요)
            </span>
            <svg
              className="h-6 w-6 transition-transform group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </Link>

          {/* 신뢰 포인트 */}
          <div className="mt-20 flex flex-wrap items-center justify-center gap-10 text-base text-[var(--muted)]">
            <span className="flex items-center gap-3">
              <CheckIcon />
              30개 핵심 질문
            </span>
            <span className="flex items-center gap-3">
              <CheckIcon />
              오키로 정밀 진단 분석
            </span>
            <span className="flex items-center gap-3">
              <CheckIcon />
              7일 액션 로드맵
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      className="h-5 w-5 text-[var(--accent)]"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 13l4 4L19 7"
      />
    </svg>
  );
}
