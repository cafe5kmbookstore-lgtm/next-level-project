"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CATEGORY_LABELS,
  getFlatQuestions,
  OPEN_ENDED_QUESTIONS,
  SCALE_LABELS,
  calculateDesireActionGap,
} from "@/lib/survey-data";
import type { CategoryId } from "@/lib/survey-data";

const TOTAL_SCALE_QUESTIONS = 36; // 6 category × 6 questions (3 desire + 1 cross + 2 action)
const TOTAL_QUESTIONS = 39; // 36 scale + 3 open-ended

type Phase = "survey" | "analyzing" | "result";

interface ScaleAnswers {
  [key: string]: number; // "categoryId-questionIndex" -> 1-5
}

interface OpenEndedAnswers {
  procrastination: string;
  concreteChange: string;
  emotionalBarrier: string;
}

export default function DiagnosisPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("survey");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scaleAnswers, setScaleAnswers] = useState<ScaleAnswers>({});
  const [openEndedAnswers, setOpenEndedAnswers] = useState<OpenEndedAnswers>({
    procrastination: "",
    concreteChange: "",
    emotionalBarrier: "",
  });
  const [showBridge, setShowBridge] = useState(false);
  const [bridgeMessage, setBridgeMessage] = useState("");
  const [result, setResult] = useState<{
    primary: CategoryId;
    secondary: CategoryId;
    scores: Record<CategoryId, number>;
    desireScores: Record<CategoryId, number>;
    actionScores: Record<CategoryId, number>;
    gapIndex: number;
  } | null>(null);

  const flatQuestions = getFlatQuestions();
  const isScaleQuestion = currentIndex < TOTAL_SCALE_QUESTIONS;
  const isOpenEnded = currentIndex >= TOTAL_SCALE_QUESTIONS;
  const progress = ((currentIndex + 1) / TOTAL_QUESTIONS) * 100;

  const currentFlatQuestion = isScaleQuestion
    ? flatQuestions[currentIndex]
    : null;
  const currentOpenEnded =
    isOpenEnded && currentIndex < TOTAL_QUESTIONS
      ? OPEN_ENDED_QUESTIONS[currentIndex - TOTAL_SCALE_QUESTIONS]
      : null;

  const answerKey = currentFlatQuestion?.answerKey ?? "";
  const currentScaleAnswer = scaleAnswers[answerKey];

  const handleNext = useCallback(() => {
    if (currentIndex >= TOTAL_QUESTIONS - 1) {
      // Calculate results and show analyzing
      const scores = calculateScores(scaleAnswers);
      const { primary, secondary } = findBottlenecks(scores);
      const { desireScores, actionScores, gapIndex } =
        calculateDesireActionGap(scaleAnswers);
      setResult({
        primary,
        secondary,
        scores,
        desireScores,
        actionScores,
        gapIndex,
      });
      setPhase("analyzing");
      return;
    }

    const nextIndex = currentIndex + 1;
    const nextFlat = flatQuestions[nextIndex];

    if (nextFlat?.bridgeMessage) {
      setBridgeMessage(nextFlat.bridgeMessage);
      setShowBridge(true);
      setTimeout(() => {
        setShowBridge(false);
        setCurrentIndex(nextIndex);
      }, 1500);
    } else {
      setCurrentIndex(nextIndex);
    }
  }, [currentIndex, flatQuestions, scaleAnswers]);

  const handleScaleSelect = useCallback(
    (value: number) => {
      setScaleAnswers((prev) => ({ ...prev, [answerKey]: value }));
      handleNext();
    },
    [answerKey, handleNext]
  );

  const handleOpenEndedNext = useCallback(() => {
    if (currentIndex === TOTAL_SCALE_QUESTIONS) {
      if (!openEndedAnswers.procrastination.trim()) return;
    }
    if (currentIndex === TOTAL_SCALE_QUESTIONS + 1) {
      if (!openEndedAnswers.concreteChange.trim()) return;
    }
    if (currentIndex === TOTAL_SCALE_QUESTIONS + 2) {
      if (!openEndedAnswers.emotionalBarrier.trim()) return;
      handleNext();
      return;
    }
    handleNext();
  }, [currentIndex, openEndedAnswers, handleNext]);

  const handleOpenEndedChange = useCallback(
    (field: keyof OpenEndedAnswers, value: string) => {
      setOpenEndedAnswers((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  // Analyzing phase: after 3 seconds, save data and redirect to /result
  if (phase === "analyzing") {
    return (
      <AnalyzingPhase
        onComplete={() => {
          if (result) {
            // Save to localStorage for /result page
            const reportData = {
              scores: result.scores,
              primary: result.primary,
              secondary: result.secondary,
              procrastination: openEndedAnswers.procrastination,
              concreteChange: openEndedAnswers.concreteChange,
              emotionalBarrier: openEndedAnswers.emotionalBarrier,
              desireScores: result.desireScores,
              actionScores: result.actionScores,
              gapIndex: result.gapIndex,
            };
            localStorage.setItem("diagnosis-result", JSON.stringify(reportData));
            router.push("/result");
          }
        }}
      />
    );
  }

  // Bridge overlay
  if (showBridge) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6">
        <p className="animate-fade-in text-center text-2xl font-bold leading-relaxed text-[var(--accent)]">
          {bridgeMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* 헤더 & Progress Bar */}
      <header className="sticky top-0 z-10 border-b-2 border-[var(--border)] bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-2xl px-6 py-4">
          <div className="mb-3 flex items-center justify-between">
            <Link
              href="/"
              className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              ← 홈
            </Link>
            <span className="text-sm font-medium text-[var(--muted)]">
              {currentIndex + 1} / {TOTAL_QUESTIONS}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--border)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-12 text-base leading-relaxed">
        {isScaleQuestion && currentFlatQuestion && (
          <ScaleQuestionView
            categoryName={currentFlatQuestion.categoryName}
            question={currentFlatQuestion.question}
            selectedValue={currentScaleAnswer}
            onSelect={handleScaleSelect}
          />
        )}

        {isOpenEnded && currentOpenEnded && (
          <OpenEndedQuestionView
            question={currentOpenEnded.question}
            placeholder={currentOpenEnded.placeholder}
            value={
              currentOpenEnded.id === "procrastination"
                ? openEndedAnswers.procrastination
                : currentOpenEnded.id === "concreteChange"
                ? openEndedAnswers.concreteChange
                : openEndedAnswers.emotionalBarrier
            }
            onChange={(v) =>
              handleOpenEndedChange(
                currentOpenEnded.id as keyof OpenEndedAnswers,
                v
              )
            }
            onNext={handleOpenEndedNext}
            canProceed={
              currentOpenEnded.id === "procrastination"
                ? openEndedAnswers.procrastination.trim().length > 0
                : currentOpenEnded.id === "concreteChange"
                ? openEndedAnswers.concreteChange.trim().length > 0
                : openEndedAnswers.emotionalBarrier.trim().length > 0
            }
            isLast={currentIndex === TOTAL_QUESTIONS - 1}
          />
        )}
      </main>
    </div>
  );
}

function ScaleQuestionView({
  categoryName,
  question,
  selectedValue,
  onSelect,
}: {
  categoryName: string;
  question: string;
  selectedValue?: number;
  onSelect: (value: number) => void;
}) {
  return (
    <div className="animate-fade-in">
      <span className="mb-4 inline-block rounded-full bg-[var(--accent-light)] px-4 py-1.5 text-sm font-medium text-[var(--accent)]">
        {categoryName}
      </span>
      <h2 className="mb-14 text-3xl font-bold leading-relaxed text-[var(--foreground)] sm:text-4xl">
        {question}
      </h2>
      <div className="flex flex-col gap-4">
        {([5, 4, 3, 2, 1] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => onSelect(value)}
            className={`flex items-center justify-between rounded-2xl border-2 px-8 py-5 text-left transition-all ${
              selectedValue === value
                ? "border-[var(--accent)] bg-[var(--accent-light)] shadow-md"
                : "border-[var(--border)] bg-white hover:border-[var(--accent)]/50 hover:bg-[var(--accent-light)]/50"
            }`}
          >
            <span className="text-lg font-semibold text-[var(--foreground)]">
              {value}점
            </span>
            <span className="text-base text-[var(--muted)]">{SCALE_LABELS[value]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function OpenEndedQuestionView({
  question,
  placeholder,
  value,
  onChange,
  onNext,
  canProceed,
  isLast,
}: {
  question: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
  canProceed: boolean;
  isLast: boolean;
}) {
  return (
    <div className="animate-fade-in">
      <span className="mb-4 inline-block rounded-full bg-[var(--accent-light)] px-4 py-1.5 text-sm font-medium text-[var(--accent)]">
        마지막 질문
      </span>
      <h2 className="mb-10 text-3xl font-bold leading-relaxed text-[var(--foreground)] sm:text-4xl">
        {question}
      </h2>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={5}
        className="mb-10 w-full resize-none rounded-2xl border-2 border-[var(--border)] px-6 py-5 text-lg text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
      />
      <button
        type="button"
        onClick={onNext}
        disabled={!canProceed}
        className="w-full rounded-2xl bg-[var(--accent)] px-8 py-5 text-lg font-semibold text-white shadow-lg shadow-orange-500/25 transition-all disabled:opacity-50 hover:bg-[var(--accent-hover)] hover:shadow-xl hover:shadow-orange-500/30 disabled:hover:bg-[var(--accent)] disabled:hover:shadow-lg"
      >
        {isLast ? "결과 보기" : "다음"}
      </button>
    </div>
  );
}

function AnalyzingPhase({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-6">
      <div className="mb-8 h-16 w-16 animate-spin rounded-full border-4 border-[var(--border)] border-t-[var(--accent)]" />
      <p className="text-2xl font-bold text-[var(--foreground)]">
        분석 중...
      </p>
      <p className="mt-4 text-lg leading-relaxed text-[var(--muted)]">
        오키로가 당신의 답변을 바탕으로 로드맵을 생성하고 있어요
      </p>
    </div>
  );
}

function calculateScores(scaleAnswers: ScaleAnswers): Record<CategoryId, number> {
  const scores: Record<CategoryId, number> = {
    money: 0,
    career: 0,
    relationship: 0,
    health: 0,
    selfDevelopment: 0,
    workLifeBalance: 0,
  };

  Object.entries(scaleAnswers).forEach(([key, value]) => {
    const categoryId = key.split("-")[0] as CategoryId;
    if (categoryId in scores) {
      scores[categoryId] += value;
    }
  });

  return scores;
}

function findBottlenecks(scores: Record<CategoryId, number>): {
  primary: CategoryId;
  secondary: CategoryId;
} {
  const sorted = (Object.entries(scores) as [CategoryId, number][]).sort(
    ([, a], [, b]) => a - b
  );
  return {
    primary: sorted[0][0],
    secondary: sorted[1][0],
  };
}

function ResultPage({
  primary,
  secondary,
  scores,
  openEndedAnswers,
}: {
  primary: CategoryId;
  secondary: CategoryId;
  scores: Record<CategoryId, number>;
  openEndedAnswers: OpenEndedAnswers;
}) {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-[var(--border)] bg-white">
        <div className="mx-auto max-w-2xl px-6 py-4">
          <Link
            href="/"
            className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            ← 홈
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-16">
        <div className="animate-fade-in">
          <span className="mb-4 inline-block rounded-full bg-[var(--accent-light)] px-4 py-2 text-sm font-medium text-[var(--accent)]">
            진단 결과
          </span>
          <h1 className="mb-4 text-3xl font-bold leading-tight text-[var(--foreground)]">
            당신의 성장 병목을 발견했어요
          </h1>
          <p className="mb-12 text-lg text-[var(--muted)]">
            6개 영역 중 가장 먼저 집중할 곳을 알려드릴게요.
          </p>

          {/* Primary Bottleneck */}
          <div className="mb-8 rounded-2xl border-2 border-[var(--accent)] bg-[var(--accent-light)]/50 p-8">
            <p className="mb-2 text-sm font-medium text-[var(--accent)]">
              Primary Bottleneck (1순위)
            </p>
            <h2 className="mb-2 text-2xl font-bold text-[var(--foreground)]">
              {CATEGORY_LABELS[primary]}
            </h2>
            <p className="text-[var(--muted)]">
              점수: {scores[primary]}점 / 25점 · 이 영역에 우선 투자해 보세요.
            </p>
          </div>

          {/* Secondary Bottleneck */}
          <div className="mb-12 rounded-2xl border-2 border-[var(--border)] bg-white p-8">
            <p className="mb-2 text-sm font-medium text-[var(--muted)]">
              Secondary Bottleneck (2순위)
            </p>
            <h2 className="mb-2 text-xl font-bold text-[var(--foreground)]">
              {CATEGORY_LABELS[secondary]}
            </h2>
            <p className="text-[var(--muted)]">
              점수: {scores[secondary]}점 / 25점 · Primary 이후 집중하면 좋아요.
            </p>
          </div>

          {/* 주관식 요약 */}
          {(openEndedAnswers.procrastination || openEndedAnswers.concreteChange) && (
            <div className="mb-12 rounded-2xl border border-[var(--border)] p-8">
              <h3 className="mb-4 font-semibold text-[var(--foreground)]">
                당신이 적어주신 내용
              </h3>
              {openEndedAnswers.procrastination && (
                <p className="mb-4">
                  <span className="text-[var(--muted)]">미루고 있는 일: </span>
                  {openEndedAnswers.procrastination}
                </p>
              )}
              {openEndedAnswers.concreteChange && (
                <p className="mb-4">
                  <span className="text-[var(--muted)]">해결 시 기대되는 변화: </span>
                  {openEndedAnswers.concreteChange}
                </p>
              )}
              {openEndedAnswers.emotionalBarrier && (
                <p>
                  <span className="text-[var(--muted)]">심리적 저항선: </span>
                  {openEndedAnswers.emotionalBarrier}
                </p>
              )}
            </div>
          )}

          <Link
            href="/"
            className="inline-block rounded-xl bg-[var(--accent)] px-8 py-4 font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            홈으로 돌아가기
          </Link>
        </div>
      </main>
    </div>
  );
}