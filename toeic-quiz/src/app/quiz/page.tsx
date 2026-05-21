"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { getWordsByGroup, GROUP_NAMES } from "@/data/words";
import { generateQuiz } from "@/lib/quiz";
import type { QuizQuestion, QuizAnswer } from "@/types";

type AnswerState = "unanswered" | "correct" | "wrong";

function QuizContent() {
  const router = useRouter();
  const params = useSearchParams();
  const group = Number(params.get("group") ?? "1");

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>("unanswered");

  useEffect(() => {
    const words = getWordsByGroup(group);
    if (words.length === 0) {
      router.replace("/");
      return;
    }
    setQuestions(generateQuiz(words));
  }, [group, router]);

  const handleChoice = useCallback(
    (idx: number) => {
      if (answerState !== "unanswered" || questions.length === 0) return;
      const q = questions[currentIdx];
      const isCorrect = idx === q.correctIndex;
      setSelected(idx);
      setAnswerState(isCorrect ? "correct" : "wrong");

      const answer: QuizAnswer = { question: q, selectedIndex: idx, isCorrect };
      const newAnswers = [...answers, answer];

      setTimeout(() => {
        if (currentIdx + 1 >= questions.length) {
          // Store answers in sessionStorage and navigate
          sessionStorage.setItem(
            "quiz_result",
            JSON.stringify({ group, answers: newAnswers })
          );
          router.push("/result");
        } else {
          setAnswers(newAnswers);
          setCurrentIdx((i) => i + 1);
          setSelected(null);
          setAnswerState("unanswered");
        }
      }, 1000);
    },
    [answerState, questions, currentIdx, answers, group, router]
  );

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-400">読み込み中...</div>
      </div>
    );
  }

  const q = questions[currentIdx];
  const progress = ((currentIdx + (answerState !== "unanswered" ? 1 : 0)) / questions.length) * 100;

  return (
    <main className="min-h-screen px-4 py-6 max-w-2xl mx-auto flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-400 text-sm">
            グループ {group} · {GROUP_NAMES[group]}
          </span>
          <span className="text-white font-semibold">
            {currentIdx + 1} / {questions.length}
          </span>
        </div>
        {/* Progress bar */}
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Word card */}
      <div className="card p-8 text-center mb-6 animate-slide-up flex-shrink-0">
        <div className="inline-block bg-slate-700 text-slate-300 text-xs px-3 py-1 rounded-full mb-4">
          {q.pos}
        </div>
        <div className="text-4xl font-bold text-white tracking-wide mb-2">
          {q.word}
        </div>
        <div className="text-slate-500 text-sm">日本語の意味は？</div>
      </div>

      {/* Choices */}
      <div className="space-y-3 flex-1">
        {q.choices.map((choice, idx) => {
          let style =
            "w-full text-left p-4 rounded-xl border font-medium transition-all duration-200 text-base ";

          if (answerState === "unanswered") {
            style +=
              "bg-slate-800 border-slate-600 text-white hover:bg-slate-700 hover:border-blue-500 cursor-pointer";
          } else if (idx === q.correctIndex) {
            style += "bg-green-900/50 border-green-500 text-green-300 cursor-default";
          } else if (idx === selected && !q.choices[idx].includes(q.correctAnswer)) {
            style += "bg-red-900/50 border-red-500 text-red-300 cursor-default";
          } else {
            style += "bg-slate-800 border-slate-700 text-slate-500 cursor-default";
          }

          return (
            <button
              key={idx}
              className={style}
              onClick={() => handleChoice(idx)}
              disabled={answerState !== "unanswered"}
            >
              <span className="inline-block w-6 h-6 rounded-full bg-slate-700 text-xs text-center leading-6 mr-3 flex-shrink-0">
                {["A", "B", "C", "D"][idx]}
              </span>
              {choice}
            </button>
          );
        })}
      </div>

      {/* Correct/Wrong feedback */}
      {answerState !== "unanswered" && (
        <div
          className={`mt-4 p-4 rounded-xl text-center font-bold text-lg animate-bounce-in ${
            answerState === "correct"
              ? "bg-green-900/40 text-green-400 border border-green-700"
              : "bg-red-900/40 text-red-400 border border-red-700"
          }`}
        >
          {answerState === "correct" ? "正解！" : `不正解　→　${q.correctAnswer}`}
        </div>
      )}
    </main>
  );
}

export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-400">
          読み込み中...
        </div>
      }
    >
      <QuizContent />
    </Suspense>
  );
}
