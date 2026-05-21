"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GROUP_NAMES } from "@/data/words";
import { recordSession } from "@/lib/progress";
import type { QuizAnswer } from "@/types";

function grade(pct: number): { label: string; color: string } {
  if (pct >= 95) return { label: "完璧！", color: "text-yellow-400" };
  if (pct >= 80) return { label: "優秀", color: "text-green-400" };
  if (pct >= 60) return { label: "合格", color: "text-blue-400" };
  return { label: "要復習", color: "text-red-400" };
}

export default function ResultPage() {
  const router = useRouter();
  const [group, setGroup] = useState(1);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("quiz_result");
    if (!raw) {
      router.replace("/");
      return;
    }
    const { group: g, answers: a } = JSON.parse(raw) as {
      group: number;
      answers: QuizAnswer[];
    };
    setGroup(g);
    setAnswers(a);
    recordSession(g, a);
    setLoaded(true);
  }, [router]);

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">
        読み込み中...
      </div>
    );
  }

  const correct = answers.filter((a) => a.isCorrect).length;
  const total = answers.length;
  const pct = Math.round((correct / total) * 100);
  const { label, color } = grade(pct);

  return (
    <main className="min-h-screen px-4 py-8 max-w-2xl mx-auto">
      {/* Score card */}
      <div className="card p-8 text-center mb-6 animate-bounce-in">
        <div className="text-slate-400 text-sm mb-2">
          グループ {group} · {GROUP_NAMES[group]}
        </div>
        <div className={`text-6xl font-bold mb-2 ${color}`}>{pct}%</div>
        <div className={`text-2xl font-semibold mb-4 ${color}`}>{label}</div>
        <div className="text-slate-400">
          {correct} / {total} 問正解
        </div>

        {/* Mini progress bar */}
        <div className="mt-4 h-3 bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              pct >= 80 ? "bg-green-500" : pct >= 60 ? "bg-blue-500" : "bg-red-500"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Answer review */}
      <div className="mb-6">
        <h2 className="text-white font-semibold text-lg mb-3">問題の振り返り</h2>
        <div className="space-y-2">
          {answers.map((a, i) => (
            <div
              key={i}
              className={`p-4 rounded-xl border ${
                a.isCorrect
                  ? "border-green-800 bg-green-900/20"
                  : "border-red-800 bg-red-900/20"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`text-lg flex-shrink-0 ${
                      a.isCorrect ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {a.isCorrect ? "○" : "×"}
                  </span>
                  <span className="text-white font-semibold">{a.question.word}</span>
                  <span className="text-slate-500 text-xs bg-slate-800 px-2 py-0.5 rounded">
                    {a.question.pos}
                  </span>
                </div>
                <div className="text-right text-sm flex-shrink-0">
                  <div className="text-green-400 text-xs">{a.question.correctAnswer}</div>
                  {!a.isCorrect && (
                    <div className="text-red-400 text-xs line-through">
                      {a.question.choices[a.selectedIndex]}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Link
          href={`/quiz?group=${group}`}
          className="flex-1 btn-primary text-center block"
        >
          もう一度
        </Link>
        <Link
          href="/"
          className="flex-1 text-center py-3 px-6 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-800 transition-all font-semibold"
        >
          グループ選択
        </Link>
      </div>
    </main>
  );
}
