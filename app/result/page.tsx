"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import Link from "next/link";
import { CATEGORY_LABELS } from "@/lib/survey-data";
import type { CategoryId } from "@/lib/survey-data";
import { generate7DayRoadmap } from "@/lib/roadmap-generator";
import type { DayAction } from "@/lib/roadmap-generator";
import { generatePremiumReport } from "@/lib/premium-report";
import type {
  PremiumReport,
  CategoryCardInsight,
  ReportStyle,
} from "@/lib/premium-report";

const MAX_SCORE = 30; // 6문항 × 5점 (욕망 3 + 교차 1 + 행동 2)

interface ReportData {
  scores: Record<CategoryId, number>;
  primary: CategoryId;
  secondary: CategoryId;
  procrastination: string;
  concreteChange: string;
  emotionalBarrier: string;
  desireScores?: Record<CategoryId, number>;
  actionScores?: Record<CategoryId, number>;
  gapIndex?: number;
}

function ResultPageContent() {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [roadmap, setRoadmap] = useState<DayAction[]>([]);
  const [style, setStyle] = useState<ReportStyle>("pack");

  useEffect(() => {
    const stored = localStorage.getItem("diagnosis-result");
    if (stored) {
      const data = JSON.parse(stored) as ReportData;
      setReportData({
        ...data,
        desireScores: data.desireScores ?? data.scores,
        actionScores: data.actionScores ?? data.scores,
        gapIndex: data.gapIndex ?? 0,
      });
      const generated = generate7DayRoadmap(
        data.primary,
        data.secondary,
        data.procrastination,
        data.concreteChange || ""
      );
      setRoadmap(generated);
    }
  }, []);

  const report = useMemo<PremiumReport | null>(() => {
    if (!reportData) return null;
    return generatePremiumReport({ ...reportData, style });
  }, [reportData, style]);

  const handleCopyToNotion = async () => {
    if (!report || !roadmap.length) return;

    // 노션 스타일 마크다운 생성
    const notionMarkdown = generateNotionHTML(report, roadmap);
    
    // 클립보드에 복사
    try {
      await navigator.clipboard.writeText(notionMarkdown);
      
      // 성공 메시지 (더 나은 UX)
      const toast = document.createElement("div");
      toast.className = "fixed top-20 right-6 z-50 rounded-lg bg-green-500 px-6 py-3 text-white shadow-lg animate-fade-in";
      toast.textContent = "✅ 노션 템플릿이 클립보드에 복사되었습니다! 노션에 붙여넣으세요.";
      document.body.appendChild(toast);
      
      setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transition = "opacity 0.3s";
        setTimeout(() => document.body.removeChild(toast), 300);
      }, 3000);
    } catch (err) {
      // fallback: 텍스트 영역 사용
      const textarea = document.createElement("textarea");
      textarea.value = notionMarkdown;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      
      alert("✅ 노션 템플릿이 클립보드에 복사되었습니다!\n\n노션 페이지에 붙여넣으시면 자동으로 서식이 적용됩니다.");
    }
  };

  if (!reportData || !report || roadmap.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <p className="text-[var(--muted)]">진단 결과를 불러오는 중...</p>
          <Link href="/diagnosis" className="mt-4 text-[var(--accent)] hover:underline">
            진단 다시 시작하기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* 헤더 */}
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-white/95 backdrop-blur print:hidden">
        <div className="mx-auto max-w-5xl px-6 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              ← 홈
            </Link>
            <div className="flex items-center gap-3">
              <button
                onClick={handleCopyToNotion}
                className="group flex items-center gap-2.5 rounded-2xl border-2 border-[var(--border)] bg-white px-6 py-3 text-base font-semibold text-[var(--foreground)] transition-all hover:border-[var(--accent)] hover:bg-[var(--accent-light)] hover:text-[var(--accent)] shadow-sm"
                title="노션에 붙여넣을 수 있는 템플릿을 클립보드에 복사합니다"
              >
                <span className="text-xl">📝</span>
                <span>노션으로 기록하기</span>
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="group flex items-center gap-2.5 rounded-2xl bg-[var(--accent)] px-6 py-3 text-base font-semibold text-white shadow-md shadow-orange-500/25 transition-all hover:bg-[var(--accent-hover)] hover:shadow-lg hover:shadow-orange-500/30"
                title="PDF로 저장하거나 인쇄할 수 있습니다"
              >
                <span className="text-xl">📄</span>
                <span>PDF 보고서 다운로드</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="report-content mx-auto max-w-5xl px-6 py-10">
        {/* 컨설팅 보고서 커버 - PDF 첫 페이지용 */}
        <section className="report-cover mb-12 overflow-hidden rounded-3xl border-2 border-[var(--border)] bg-white shadow-lg print:shadow-none print:page-break-after-always print:min-h-screen print:flex print:flex-col print:justify-between">
          <div className="grid gap-0 lg:grid-cols-12">
            <div className="lg:col-span-8 p-10">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-light)] px-4 py-2 text-sm font-semibold text-[var(--accent)]">
                  프리미엄 리포트 · 7일 행동 지시서
                </div>
                {/* A/B 스타일 토글 */}
                <div className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setStyle("pack")}
                    className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                      style === "pack"
                        ? "bg-[var(--accent)] text-white shadow-md"
                        : "text-[var(--foreground)] hover:bg-[var(--accent-light)]"
                    }`}
                    aria-pressed={style === "pack"}
                  >
                    🔥 정신 번뜩! 팩폭 진단
                  </button>
                  <button
                    type="button"
                    onClick={() => setStyle("counsel")}
                    className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                      style === "counsel"
                        ? "bg-[var(--accent)] text-white shadow-md"
                        : "text-[var(--foreground)] hover:bg-[var(--accent-light)]"
                    }`}
                    aria-pressed={style === "counsel"}
                  >
                    🌿 마음 치유! 섬세 상담
                  </button>
                </div>
              </div>
              <h1 className="text-5xl font-bold leading-[1.5] tracking-tight text-[var(--foreground)] sm:text-6xl">
                당신이 멈춰있는
                <br />
                진짜 이유를
                <br />
                <span className="text-[var(--accent)]">정밀 분석</span>하겠습니다
              </h1>
              <p className="mt-8 max-w-2xl text-xl leading-relaxed text-[var(--muted)]">
                {report.oneLiner}
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--accent-light)]/20 p-6">
                  <p className="text-sm font-semibold text-[var(--muted)]">가장 무거운 과제</p>
                  <p className="mt-3 text-lg font-semibold leading-relaxed text-[var(--foreground)]">"{report.procrastination}"</p>
                </div>
                <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--accent-light)]/20 p-6">
                  <p className="text-sm font-semibold text-[var(--muted)]">기대되는 변화</p>
                  <p className="mt-3 text-lg font-semibold leading-relaxed text-[var(--foreground)]">"{report.concreteChange}"</p>
                </div>
                <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--accent-light)]/20 p-6">
                  <p className="text-sm font-semibold text-[var(--muted)]">심리적 저항선</p>
                  <p className="mt-3 text-lg font-semibold leading-relaxed text-[var(--foreground)]">"{report.emotionalBarrier}"</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-4 bg-[var(--accent-light)]/50 p-10">
              <p className="text-xs font-semibold text-[var(--accent)]">핵심 병목 조합</p>
              <div className="mt-4 rounded-2xl bg-white p-6 border border-[var(--border)]">
                <p className="text-xs font-semibold text-[var(--muted)]">1위(최악의 병목)</p>
                <p className="mt-1 text-2xl font-bold text-[var(--foreground)]">{CATEGORY_LABELS[report.primary]}</p>
                <p className="mt-4 text-xs font-semibold text-[var(--muted)]">2위(잠재적 위험)</p>
                <p className="mt-1 text-xl font-bold text-[var(--foreground)]">{CATEGORY_LABELS[report.secondary]}</p>
              </div>
              <p className="mt-6 text-sm leading-relaxed text-[var(--muted)]">
                이 리포트는 “동기부여”가 아니라, <span className="font-semibold text-[var(--foreground)]">시작 비용을 낮추고 유지 비용을 줄이는 설계</span>에 초점을 둡니다.
              </p>
            </div>
          </div>
        </section>

        {/* 욕망 vs 현실 괴리 지수 - PDF 표지 다음 첫 메인 지표 */}
        <section className="gap-index-section mb-12 overflow-hidden rounded-3xl border-2 border-[var(--border)] bg-white p-12 shadow-lg print:shadow-none print:page-break-before-always print:page-break-after-always">
          {(report.gapIndex ?? 0) >= 50 && (
            <div className="mb-6 rounded-2xl border-2 border-amber-500/80 bg-amber-50/90 px-6 py-5">
              <p className="text-lg font-bold leading-relaxed text-amber-800">
                당신은 현재 <span className="underline decoration-amber-600 decoration-2">[성장 환상]</span>에 빠져 있습니다
              </p>
              <p className="mt-2 text-base leading-relaxed text-amber-700/90">
                의지 점수는 높으나 실행 점수는 낮습니다. 욕망과 현실의 격차가 {report.gapIndex}점으로 수치화되었습니다. 구체적 행동 없이 마음만 굴리는 상태입니다.
              </p>
            </div>
          )}
          <h2 className="text-2xl font-bold leading-relaxed text-[var(--foreground)]">
            욕망 vs 현실 괴리 지수
          </h2>
          <p className="mt-2 text-base leading-relaxed text-[var(--muted)]">
            의지(욕망)와 실제 행동(현실)의 차이를 메타인지할 수 있는 핵심 지표입니다. 높을수록 메타인지 부전 상태입니다.
          </p>
          <div className="mt-8 flex flex-col items-center gap-8 lg:flex-row lg:items-stretch lg:justify-between">
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-[var(--border)] bg-[var(--accent-light)]/20 px-12 py-8">
              <p className="text-sm font-semibold text-[var(--muted)]">괴리 지수</p>
              <p className="mt-2 text-6xl font-bold text-[var(--accent)]">
                {report.gapIndex ?? 0}
              </p>
              <p className="text-2xl font-semibold text-[var(--foreground)]">/ 100</p>
              <p className="mt-3 rounded-full px-4 py-1.5 text-sm font-semibold text-white bg-[var(--accent)]">
                {((report.gapIndex ?? 0) >= 50 ? "메타인지 부전" : "메타인지 양호")}
              </p>
            </div>
            <div className="flex-1 min-w-0 lg:ml-8">
              <GapChart
                desireScores={report.desireScores ?? report.scores}
                actionScores={report.actionScores ?? report.scores}
              />
            </div>
          </div>
        </section>

        {/* 종합 진단 섹션 */}
        <section className="mb-12 rounded-3xl border-2 border-[var(--border)] bg-white p-12 shadow-lg print:shadow-none print:page-break-before-always">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold leading-relaxed text-[var(--foreground)]">진단 및 해설</h2>
              <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
                6개 영역을 단순 나열하지 않습니다. 1·2위 병목 조합이 어떻게 “심리적 감옥”을 만들었는지 근거 중심으로 해설합니다.
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-[var(--muted)]">리포트 생성일</p>
              <p className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                {new Date().toLocaleDateString("ko-KR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* 레이더 차트 + 점수 요약 */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--accent-light)]/20 p-8">
                <p className="text-base font-semibold text-[var(--foreground)]">6개 영역 그래프</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">낮을수록 병목이 큽니다.</p>
                <div className="mt-5">
                  <RadarChart
                    scores={reportData.scores}
                    primary={report.primary}
                    secondary={report.secondary}
                  />
                </div>
              </div>
            </div>

            {/* A4급 장문 해설 */}
            <div className="lg:col-span-7">
              <div className="space-y-8">
                {report.diagnosis.map((sec) => (
                    <div key={sec.title} className="rounded-2xl border-2 border-[var(--border)] bg-[var(--accent-light)]/20 p-8">
                      <h3 className="text-xl font-bold text-[var(--foreground)]">{sec.title}</h3>
                      <div className="mt-5 space-y-5 text-[var(--foreground)] leading-relaxed">
                        {sec.paragraphs.map((p, idx) => (
                          <p key={idx} className="text-base sm:text-lg leading-relaxed">{p}</p>
                        ))}
                      </div>
                      {sec.bullets && (
                        <ul className="mt-6 grid gap-3 text-base text-[var(--foreground)]">
                          {sec.bullets.map((b, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                              <span className="mt-2.5 h-2 w-2 rounded-full bg-[var(--accent)] shrink-0" />
                              <span className="leading-relaxed">{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                ))}
              </div>
            </div>
          </div>

          {/* 영역별 상세 점수 + 전문가 코멘트 박스 */}
          <div className="mt-10">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-[var(--foreground)]">영역별 상세 점수 & 전문가 코멘트</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  점수는 결과가 아니라 신호입니다. 낮은 영역은 지금 당신의 실행을 “막는 방식”이 다릅니다.
                </p>
              </div>
              <p className="text-sm font-semibold text-[var(--muted)]">0~30점</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {report.categoryCards.map((card) => (
                <CategoryCard
                  key={card.categoryId}
                  card={card}
                  isPrimary={card.categoryId === report.primary}
                  isSecondary={card.categoryId === report.secondary}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 7일 행동 로드맵 섹션 */}
        <section className="roadmap-section mb-12 rounded-3xl border-2 border-[var(--border)] bg-white p-12 shadow-lg print:shadow-none print:page-break-before-always">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold leading-relaxed text-[var(--foreground)]">
                7일 행동 지시서 · 워크북
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
                텍스트 리스트가 아닙니다. 체크하고, 기록하고, 다음 행동이 자동으로 나오게 만드는 워크북입니다.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] px-4 py-3">
              <p className="text-xs font-semibold text-[var(--muted)]">이번 주 핵심 과제</p>
              <p className="mt-1 text-sm font-semibold text-[var(--foreground)]">“{report.procrastination}”</p>
            </div>
          </div>

          <div className="space-y-8">
            {roadmap.map((day) => (
              <DayWorkbook
                key={day.day}
                day={day}
                style={style}
                primary={report.primary}
                secondary={report.secondary}
                procrastination={report.procrastination}
                concreteChange={report.concreteChange}
                emotionalBarrier={report.emotionalBarrier}
              />
            ))}
          </div>
        </section>

        {/* 워크시트 섹션(프린트/PDF용) */}
        <section className="mb-10 rounded-3xl border border-[var(--border)] bg-white p-10 shadow-sm print:shadow-none">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[var(--foreground)]">PDF 워크시트</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                인쇄/저장용입니다. 체크박스와 기록 칸만 남겨 “따라 하게” 만들었습니다.
              </p>
            </div>
            <span className="text-sm font-semibold text-[var(--muted)]">프린트 시 자동 최적화</span>
          </div>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border)] p-6">
              <p className="text-sm font-semibold text-[var(--foreground)]">이번 주 핵심 문장</p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {report.oneLiner}
              </p>
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <div className="mt-1 h-4 w-4 rounded border border-[var(--border)]" />
                  <p className="text-[var(--foreground)]">
                    Day1 시작 완료(10분): {report.procrastination}의 첫 화면/첫 도구/첫 파일을 켰다
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-1 h-4 w-4 rounded border border-[var(--border)]" />
                  <p className="text-[var(--foreground)]">
                    7일 동안 “증거”를 최소 7개 모았다(캡처/사진/파일)
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-1 h-4 w-4 rounded border border-[var(--border)]" />
                  <p className="text-[var(--foreground)]">
                    다음 주 캘린더에 반복 2회만 넣었다(완벽 금지)
                  </p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 rounded-2xl border border-[var(--border)] p-6">
              <p className="text-sm font-semibold text-[var(--foreground)]">메모(사실만)</p>
              <div className="mt-4 space-y-3">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="h-5 border-b border-dashed border-[var(--border)]" />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA 버튼 */}
        <div className="text-center pb-8">
          <button
            onClick={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="rounded-2xl bg-[var(--accent)] px-12 py-5 text-xl font-semibold text-white shadow-lg shadow-orange-500/25 transition-all hover:bg-[var(--accent-hover)] hover:shadow-xl hover:shadow-orange-500/30 hover:-translate-y-1"
          >
            오늘부터 바로 시작하기
          </button>
          <p className="mt-6 text-base leading-relaxed text-[var(--muted)]">
            Day 1의 첫 번째 액션은 “10분 진입”입니다. 완벽하게 하지 말고, 시작 비용만 낮추세요.
          </p>
        </div>
      </main>

      {/* Print 스타일 - PDF 출력 최적화 */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 2cm 1.5cm 2.8cm 1.5cm;
          }
          
          /* 모든 인터랙티브 요소 숨김 */
          header,
          button,
          .print\\:hidden,
          input[type="checkbox"],
          input[type="text"],
          textarea {
            display: none !important;
          }
          
          /* 배경색 강제 출력 */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
          
          body {
            background: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          
          /* 첫 페이지: 커버만 (제목 + 요약 차트) */
          section:first-of-type {
            page-break-after: always;
            break-after: page;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          
          /* 종합 진단 섹션: 두 번째 페이지 */
          section:nth-of-type(2) {
            page-break-before: always;
            break-before: page;
          }
          
          /* 7일 로드맵 섹션: 세 번째 페이지부터 */
          section:nth-of-type(3) {
            page-break-before: always;
            break-before: page;
          }
          
          /* 각 Day 워크북: 1일 1페이지 강제 - 무조건 새 페이지에서 시작 */
          .day-workbook {
            page-break-before: always !important;
            break-before: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            margin-bottom: 0;
            min-height: 0;
            overflow: hidden;
            padding-bottom: 2cm !important;
          }
          
          /* 첫 번째 Day만 섹션 시작 직후 첫 페이지 (나머지 Day는 각각 새 페이지) */
          .roadmap-section .day-workbook:first-child {
            page-break-before: auto !important;
            break-before: auto !important;
          }
          
          /* 차트와 그래프 색상 유지 */
          svg,
          .gap-index-section,
          .gap-index-section [style*="background"],
          .bg-\\[var\\(--accent\\)\\],
          .bg-\\[var\\(--accent-light\\)\\],
          .bg-slate-50 {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          
          /* 헤딩 페이지 분할 방지 */
          h1, h2, h3, h4 {
            page-break-after: avoid;
            break-after: avoid;
            page-break-inside: avoid;
          }
          
          /* 리스트 항목 분할 방지 */
          li {
            page-break-inside: avoid;
          }
          
          /* 워터마크가 본문을 가리지 않도록 하단 마진 확보 (위 @page margin 적용) */
          
          /* 여백 최적화 */
          main {
            padding: 0 !important;
          }
          
          section {
            margin-bottom: 1.5cm;
            padding: 1cm !important;
          }
        }
      `}</style>
    </div>
  );
}

function generateNotionHTML(
  report: PremiumReport,
  roadmap: DayAction[]
): string {
  const lines: string[] = [];
  
  // H1: 메인 제목 (노션이 자동으로 큰 제목으로 인식)
  lines.push(`# ${report.procrastination} - 7일 행동 지시서`);
  lines.push("");
  
  // Callout 박스 스타일 (노션 콜아웃)
  lines.push(`> 💡 **핵심 요약**`);
  lines.push(`> ${report.oneLiner}`);
  lines.push("");
  
  // 요약 정보 (Bullet Point)
  lines.push(`## 📊 진단 요약`);
  lines.push("");
  lines.push(`- **1위 병목**: ${CATEGORY_LABELS[report.primary]}`);
  lines.push(`- **2위 병목**: ${CATEGORY_LABELS[report.secondary]}`);
  lines.push(`- **욕망 vs 현실 괴리 지수**: ${report.gapIndex ?? 0}점 (메타인지 ${(report.gapIndex ?? 0) >= 50 ? "부전" : "양호"})`);
  lines.push(`- **해결 시 기대되는 변화**: "${report.concreteChange}"`);
  lines.push(`- **심리적 저항선**: "${report.emotionalBarrier}"`);
  lines.push(`- **해설 스타일**: ${report.style === "pack" ? "🔥 공격적 팩폭" : "🌿 섬세한 상담"}`);
  lines.push("");
  lines.push("---");
  lines.push("");
  
  // 진단 해설 (H2 섹션)
  report.diagnosis.forEach((section, idx) => {
    lines.push(`## ${section.title}`);
    lines.push("");
    
    // 문단들 (노션이 자동으로 인식)
    section.paragraphs.forEach((p) => {
      lines.push(p);
      lines.push("");
    });
    
    // Bullet 리스트 (노션 Bullet Point)
    if (section.bullets) {
      section.bullets.forEach((b) => {
        lines.push(`- ${b}`);
      });
      lines.push("");
    }
    
    // 섹션 구분선
    if (idx < report.diagnosis.length - 1) {
      lines.push("---");
      lines.push("");
    }
  });
  
  lines.push("---");
  lines.push("");
  
  // 7일 행동 지시서 (H2)
  lines.push(`## 📅 7일 행동 지시서`);
  lines.push("");
  lines.push(`**이번 주 핵심 과제**: "${report.procrastination}"`);
  lines.push("");
  
  // 각 Day (H3 + Toggle 스타일)
  roadmap.forEach((day, idx) => {
    lines.push(`### Day ${day.day}: ${day.title}`);
    lines.push("");
    
    // 포커스 영역 (Bold)
    lines.push(`**포커스 영역**: ${CATEGORY_LABELS[day.focus]}`);
    lines.push("");
    
    // 오늘의 액션 (Numbered List - 노션이 자동 인식)
    lines.push(`**오늘의 액션**:`);
    day.actions.forEach((action, actionIdx) => {
      lines.push(`${actionIdx + 1}. ${action}`);
    });
    lines.push("");
    
    // 성찰 (Callout 스타일)
    lines.push(`> 💭 **오늘의 성찰**`);
    lines.push(`> ${day.reflection}`);
    lines.push("");
    
    // Day 구분선
    if (idx < roadmap.length - 1) {
      lines.push("---");
      lines.push("");
    }
  });
  
  lines.push("---");
  lines.push("");
  
  // 푸터 (노션 작은 텍스트)
  lines.push(`*Powered by 넥스트 레벨 : 7일 행동 지시서 | next-level.kr*`);
  
  return lines.join("\n");
}

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-[var(--border)] border-t-[var(--accent)] mx-auto" />
            <p className="text-[var(--muted)]">로드맵을 생성하는 중...</p>
          </div>
        </div>
      }
    >
      <ResultPageContent />
    </Suspense>
  );
}

function CategoryCard({
  card,
  isPrimary,
  isSecondary,
}: {
  card: CategoryCardInsight;
  isPrimary: boolean;
  isSecondary: boolean;
}) {
  const percentage = (card.score / MAX_SCORE) * 100;
  return (
    <div className="rounded-2xl border-2 border-[var(--border)] bg-white p-8 shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h4 className="text-xl font-bold text-[var(--foreground)]">
              {CATEGORY_LABELS[card.categoryId]}
            </h4>
            {isPrimary && (
              <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-sm font-semibold text-white shadow-sm">
                1위 병목
              </span>
            )}
            {isSecondary && (
              <span className="rounded-full bg-[var(--muted)] px-3 py-1 text-sm font-semibold text-white shadow-sm">
                2위 위험
              </span>
            )}
          </div>
          <p className="mt-3 text-base font-semibold leading-relaxed text-[var(--foreground)]">
            {card.headline}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-[var(--muted)]">점수</p>
          <p className="mt-2 text-2xl font-bold text-[var(--foreground)]">
            {card.score} / {MAX_SCORE}
          </p>
        </div>
      </div>

      <div className="mt-5 h-3 overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className={`h-full rounded-full ${
            isPrimary ? "bg-[var(--accent)]" : isSecondary ? "bg-[var(--muted)]" : "bg-[var(--border)]"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-6 grid gap-5">
        <div className="rounded-2xl bg-[var(--accent-light)]/30 p-6 border-2 border-[var(--border)]">
          <p className="text-sm font-semibold text-[var(--muted)]">전문가 코멘트</p>
          <p className="mt-3 text-base leading-relaxed text-[var(--foreground)]">
            {card.expertComment}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--accent-light)]/20 p-5">
            <p className="text-sm font-semibold text-[var(--muted)]">이대로 두면</p>
            <p className="mt-3 text-base leading-relaxed text-[var(--foreground)]">
              {card.riskIfIgnored}
            </p>
          </div>
          <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--accent-light)]/20 p-5">
            <p className="text-sm font-semibold text-[var(--muted)]">오늘 바로 처방</p>
            <p className="mt-3 text-base leading-relaxed text-[var(--foreground)]">
              {card.quickFixToday}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function GapChart({
  desireScores,
  actionScores,
}: {
  desireScores: Record<CategoryId, number>;
  actionScores: Record<CategoryId, number>;
}) {
  const labels: CategoryId[] = [
    "money",
    "career",
    "relationship",
    "health",
    "selfDevelopment",
    "workLifeBalance",
  ];
  const maxBar = 15;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 text-xs font-semibold text-[var(--muted)]">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-[var(--accent)]" />
          욕망(의지)
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-slate-400" />
          행동(현실)
        </span>
      </div>
      {labels.map((id) => {
        const desire = desireScores[id] ?? 0;
        const action = actionScores[id] ?? 0;
        return (
          <div key={id} className="space-y-1">
            <p className="text-sm font-medium text-[var(--foreground)]">
              {CATEGORY_LABELS[id]}
            </p>
            <div className="flex gap-2 items-center">
              <div
                className="h-6 rounded-l-md bg-[var(--accent)] transition-all print:bg-[var(--accent)]"
                style={{
                  width: `${(desire / maxBar) * 100}%`,
                  minWidth: desire > 0 ? 8 : 0,
                }}
                title={`욕망 ${desire}`}
              />
              <div
                className="h-6 rounded-r-md bg-slate-400 transition-all"
                style={{
                  width: `${(action / maxBar) * 100}%`,
                  minWidth: action > 0 ? 8 : 0,
                }}
                title={`행동 ${action}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function RadarChart({
  scores,
  primary,
  secondary,
}: {
  scores: Record<CategoryId, number>;
  primary: CategoryId;
  secondary: CategoryId;
}) {
  const labels: CategoryId[] = [
    "money",
    "career",
    "relationship",
    "health",
    "selfDevelopment",
    "workLifeBalance",
  ];
  const size = 260;
  const center = size / 2;
  const radius = 95;

  const points = labels.map((id, idx) => {
    const angle = (Math.PI * 2 * idx) / labels.length - Math.PI / 2;
    const value = Math.max(0, Math.min(MAX_SCORE, scores[id] ?? 0));
    const r = (value / MAX_SCORE) * radius;
    const x = center + Math.cos(angle) * r;
    const y = center + Math.sin(angle) * r;
    return { id, x, y, angle, value };
  });

  const polygon = points.map((p) => `${p.x},${p.y}`).join(" ");

  const axis = labels.map((id, idx) => {
    const angle = (Math.PI * 2 * idx) / labels.length - Math.PI / 2;
    const x = center + Math.cos(angle) * radius;
    const y = center + Math.sin(angle) * radius;
    const lx = center + Math.cos(angle) * (radius + 22);
    const ly = center + Math.sin(angle) * (radius + 22);
    return { id, x, y, lx, ly };
  });

  return (
    <div className="flex items-center justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* grid */}
        {[0.25, 0.5, 0.75, 1].map((m) => (
          <circle
            key={m}
            cx={center}
            cy={center}
            r={radius * m}
            fill="none"
            stroke="var(--border)"
            strokeWidth="1"
          />
        ))}
        {/* axes */}
        {axis.map((a) => (
          <line
            key={a.id}
            x1={center}
            y1={center}
            x2={a.x}
            y2={a.y}
            stroke="var(--border)"
            strokeWidth="1"
          />
        ))}

        {/* data polygon */}
        <polygon
          points={polygon}
          fill="var(--accent)"
          fillOpacity="0.12"
          stroke="var(--accent)"
          strokeWidth="2"
        />

        {/* points */}
        {points.map((p) => (
          <circle
            key={p.id}
            cx={p.x}
            cy={p.y}
            r={p.id === primary ? 5 : p.id === secondary ? 4 : 3}
            fill={p.id === primary ? "var(--accent)" : p.id === secondary ? "var(--muted)" : "var(--border)"}
            stroke="white"
            strokeWidth="2"
          />
        ))}

        {/* labels */}
        {axis.map((a) => (
          <text
            key={`${a.id}-label`}
            x={a.lx}
            y={a.ly}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="11"
            fill="var(--muted)"
          >
            {CATEGORY_LABELS[a.id]}
          </text>
        ))}
      </svg>
    </div>
  );
}

function DayWorkbook({
  day,
  style,
  primary,
  secondary,
  procrastination,
  concreteChange,
  emotionalBarrier,
}: {
  day: DayAction;
  style: ReportStyle;
  primary: CategoryId;
  secondary: CategoryId;
  procrastination: string;
  concreteChange: string;
  emotionalBarrier: string;
}) {
  const [checked, setChecked] = useState<boolean[]>(
    () => new Array(day.actions.length).fill(false)
  );
  const [notes, setNotes] = useState<Record<string, string>>({});

  const headerTone =
    style === "pack"
      ? "오늘은 ‘기분’ 말고 ‘증거’만 남깁니다."
      : "오늘은 ‘완벽’ 말고 ‘진입’만 만들면 됩니다.";

  const situationComment =
    style === "pack"
      ? `팩폭으로 말하면, ${CATEGORY_LABELS[day.focus]}가 흔들리는 날엔 ${procrastination} 같은 핵심 과제가 가장 먼저 희생됩니다. 당신은 늘 “나중에”로 밀었고, 그 나중이는 오지 않았습니다. 오늘은 그 패턴을 끊는 날입니다.`
      : `상담 관점에서 보면, ${CATEGORY_LABELS[day.focus]}가 흔들리면 뇌는 안전을 우선으로 두기 때문에 ${procrastination} 같은 중요한 일을 회피하게 됩니다. 오늘은 안전감을 조금이라도 회복시키는 방식으로 움직여봅니다.`;

  const mindsetTip =
    style === "pack"
      ? `두려움이 올라오면 이렇게 자르세요: “나는 지금 겁나서 미루려 한다.” 인정하고, 바로 타이머를 켭니다. 생각이 길어지면 또 도망갑니다.`
      : `두려움이 올라오면 이렇게 다뤄주세요: “이건 중요한 일이어서 무서운 거야.”를 인정하고, “10분만”으로 기준을 낮춥니다. 두려움은 사라지지 않아도 움직일 수 있어요.`;

  const recordPrompts = getRecordPrompts(day.day, day.focus, procrastination);

  return (
    <section className="day-workbook rounded-3xl border-2 border-[var(--border)] bg-[var(--accent-light)]/30 p-10 shadow-lg print:shadow-none print:break-inside-avoid">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="rounded-full bg-[var(--accent)] px-5 py-2 text-base font-bold text-white shadow-md">
              Day {day.day}
            </span>
            <span className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[var(--foreground)] border-2 border-[var(--border)]">
              {CATEGORY_LABELS[day.focus]}
            </span>
            <span className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[var(--muted)] border-2 border-[var(--border)]">
              {style === "pack" ? "객관적 진단 ver" : "상담 ver"}
            </span>
          </div>
          <h3 className="text-2xl font-bold leading-relaxed text-[var(--foreground)]">
            {day.title}
          </h3>
          <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">{headerTone}</p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-white px-5 py-4">
          <p className="text-xs font-semibold text-[var(--muted)]">
            오늘 연결할 주관식 목표
          </p>
          <p className="mt-1 text-sm font-semibold text-[var(--foreground)]">
            “{procrastination}”
          </p>
          <p className="mt-2 text-xs text-[var(--muted)]">
            해결 시 변화: “{concreteChange}”
            <br />
            심리적 저항선: “{emotionalBarrier}”
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 상황 진단 */}
        <div className="lg:col-span-5 rounded-2xl border-2 border-[var(--border)] bg-white p-8">
          <p className="text-lg font-bold text-[var(--foreground)]">
            상황 진단
          </p>
          <p className="mt-4 text-base leading-relaxed text-[var(--foreground)]">
            {situationComment}
          </p>
          <div className="mt-6 rounded-2xl border-2 border-[var(--border)] bg-[var(--accent-light)]/30 p-5">
            <p className="text-sm font-semibold text-[var(--muted)]">
              오늘의 핵심 규칙
            </p>
            <p className="mt-3 text-base font-semibold leading-relaxed text-[var(--foreground)]">
              “완성” 금지. “진입(10~30분)”만 성공으로 인정.
            </p>
          </div>
        </div>

        {/* 오늘의 챌린지 */}
        <div className="lg:col-span-7 rounded-2xl border-2 border-[var(--border)] bg-white p-8">
          <p className="text-lg font-bold text-[var(--foreground)]">
            오늘의 챌린지 (가장 작은 단위의 행동 3개)
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            체크는 “완벽”이 아니라 “실행 증거”입니다.
          </p>
          <div className="mt-4 space-y-3">
            {day.actions.slice(0, 3).map((action, idx) => (
              <label
                key={idx}
                className="flex cursor-pointer items-start gap-4 rounded-2xl border-2 border-[var(--border)] bg-[var(--accent-light)]/30 px-6 py-5"
              >
                <input
                  type="checkbox"
                  className="mt-1 h-6 w-6 accent-[var(--accent)]"
                  checked={checked[idx] ?? false}
                  onChange={(e) =>
                    setChecked((prev) => {
                      const next = [...prev];
                      next[idx] = e.target.checked;
                      return next;
                    })
                  }
                />
                <div>
                  <p className="text-base font-semibold leading-relaxed text-[var(--foreground)]">
                    {action}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    완료 기준: “했다”는 증거(캡처/사진/파일)가 남아야 함
                  </p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* 행동 기록장 */}
        <div className="lg:col-span-8 rounded-2xl border-2 border-[var(--border)] bg-white p-8">
          <p className="text-lg font-bold text-[var(--foreground)]">
            행동 기록장 (증거를 만드는 질문)
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            “느낌” 금지. 파일명/첫 문장/시간 같은 사실만.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {recordPrompts.map((q) => (
              <div key={q.key}>
                <p className="text-sm font-semibold text-[var(--muted)]">
                  {q.label}
                </p>
                <input
                  value={notes[q.key] ?? ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [q.key]: e.target.value }))
                  }
                  placeholder={q.placeholder}
                  className="mt-3 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--accent-light)]/30 px-5 py-4 text-base text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                />
              </div>
            ))}
          </div>
          <div className="mt-6">
            <p className="text-sm font-semibold text-[var(--muted)]">
              오늘의 성찰 (짧게, 사실만)
            </p>
            <div className="mt-3 rounded-2xl border-2 border-[var(--border)] bg-[var(--accent-light)]/30 px-6 py-4">
              <p className="text-base leading-relaxed text-[var(--foreground)]">{day.reflection}</p>
            </div>
          </div>
        </div>

        {/* 심리 가이드 */}
        <div className="lg:col-span-4 rounded-2xl border-2 border-[var(--border)] bg-white p-8">
          <p className="text-lg font-bold text-[var(--foreground)]">
            심리적 솔루션 (두려움 다루기)
          </p>
          <p className="mt-4 text-base leading-relaxed text-[var(--foreground)]">
            {mindsetTip}
          </p>
          <div className="mt-5 rounded-xl border border-[var(--border)] bg-slate-50 p-4">
            <p className="text-xs font-semibold text-[var(--muted)]">
              오늘의 금지어
            </p>
            <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">
              “완벽하게” / “다 끝내고” / “준비되면”
            </p>
          </div>
          <div className="mt-5 rounded-xl border border-[var(--border)] bg-slate-50 p-4">
            <p className="text-xs font-semibold text-[var(--muted)]">
              오늘의 강제 문장
            </p>
            <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">
              {style === "pack"
                ? `“나는 지금 회피하려 한다. 그래서 타이머를 켠다.”`
                : `“나는 무서워도 된다. 그래서 10분만 시작한다.”`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function getRecordPrompts(day: number, focus: CategoryId, task: string) {
  const t = task;
  // Day1은 요구사항대로 ‘파일명/첫 문장’ 등 초구체 중심
  if (day === 1) {
    return [
      {
        key: "openedFile",
        label: "오늘 내가 연 파일/문서/앱 이름은?",
        placeholder: "예: resume_v3.docx / Notion-이직준비 / Gmail…",
      },
      {
        key: "firstSentence",
        label: "오늘 작성한 ‘첫 문장’은?",
        placeholder: "예: “이번 주 목표는 …” / “지원 동기는 …”",
      },
      {
        key: "timerMinutes",
        label: "타이머를 몇 분 켰나?",
        placeholder: "예: 10 / 20 / 30",
      },
      {
        key: "evidence",
        label: "남긴 증거(캡처/사진/파일명)는?",
        placeholder: "예: IMG_1234 / draft_2026-02-04…",
      },
    ];
  }

  // Day별로 조금씩 바뀌게 (A4 밀도 유지)
  const focusHint =
    focus === "workLifeBalance"
      ? "환경/경계"
      : focus === "career"
      ? "결과물/제출"
      : focus === "health"
      ? "회복/에너지"
      : focus === "money"
      ? "통제감/현금흐름"
      : focus === "relationship"
      ? "경계/소모"
      : "기준/습관";

  return [
    {
      key: `day${day}-start`,
      label: "오늘 시작한 시간(대략)은?",
      placeholder: "예: 20:35",
    },
    {
      key: `day${day}-friction`,
      label: `오늘 ${focusHint}에서 가장 큰 ‘마찰’ 1개는?`,
      placeholder: "예: 알림 / 자리 / 파일 찾기 / 사람…",
    },
    {
      key: `day${day}-cut`,
      label: `오늘 ${t}에서 ‘잘라낸 것(덜어낸 것)’ 1개는?`,
      placeholder: "예: 해야 할 일 1개 삭제 / 알림 끄기…",
    },
    {
      key: `day${day}-evidence`,
      label: "오늘 남긴 증거는?",
      placeholder: "예: 캡처 1장 / 사진 1장 / 파일 1개…",
    },
  ];
}
