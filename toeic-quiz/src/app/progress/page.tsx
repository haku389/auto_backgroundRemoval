"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { WORDS, GROUP_NAMES } from "@/data/words";
import { loadProgress, clearProgress } from "@/lib/progress";
import type { ProgressData } from "@/types";

export default function ProgressPage() {
  const [data, setData] = useState<ProgressData | null>(null);
  const [expandedGroup, setExpandedGroup] = useState<number | null>(null);

  useEffect(() => {
    setData(loadProgress());
  }, []);

  function handleClear() {
    if (confirm("全ての記録を削除しますか？")) {
      clearProgress();
      setData(loadProgress());
    }
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">
        読み込み中...
      </div>
    );
  }

  const totalSessions = data.sessions.length;
  const testedWordCount = Object.keys(data.words).length;
  const allCorrects = Object.values(data.words).reduce(
    (s, w) => s + w.correct,
    0
  );
  const allTotal = Object.values(data.words).reduce((s, w) => s + w.total, 0);
  const overallPct = allTotal > 0 ? Math.round((allCorrects / allTotal) * 100) : 0;

  const groups = [1, 2, 3, 4, 5];

  return (
    <main className="min-h-screen px-4 py-8 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">学習進捗</h1>
        <Link href="/" className="text-blue-400 hover:text-blue-300 text-sm">
          ← ホーム
        </Link>
      </div>

      {/* Overall stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-blue-400">{totalSessions}</div>
          <div className="text-slate-400 text-xs mt-1">受験回数</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-white">
            {testedWordCount}
            <span className="text-slate-500 text-sm">/500</span>
          </div>
          <div className="text-slate-400 text-xs mt-1">テスト済み語</div>
        </div>
        <div className="card p-4 text-center">
          <div
            className={`text-2xl font-bold ${
              overallPct >= 80
                ? "text-green-400"
                : overallPct >= 60
                ? "text-yellow-400"
                : "text-red-400"
            }`}
          >
            {overallPct}%
          </div>
          <div className="text-slate-400 text-xs mt-1">全体正解率</div>
        </div>
      </div>

      {/* Per-group breakdown */}
      <div className="mb-6 space-y-3">
        {groups.map((g) => {
          const stat = data.groupStats[String(g)];
          const groupWords = WORDS.filter((w) => w.group === g);
          const testedInGroup = groupWords.filter(
            (w) => data.words[String(w.id)]
          ).length;
          const isExpanded = expandedGroup === g;

          return (
            <div key={g} className="card overflow-hidden">
              <button
                className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-700/50 transition-colors"
                onClick={() => setExpandedGroup(isExpanded ? null : g)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center text-blue-400 font-bold">
                    {g}
                  </div>
                  <div>
                    <div className="text-white font-medium">グループ {g}</div>
                    <div className="text-slate-500 text-xs">
                      {GROUP_NAMES[g]} · {testedInGroup}/{groupWords.length}語
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {stat ? (
                    <div className="text-right">
                      <div
                        className={`font-bold ${
                          stat.bestScore >= 80
                            ? "text-green-400"
                            : stat.bestScore >= 60
                            ? "text-yellow-400"
                            : "text-red-400"
                        }`}
                      >
                        最高 {stat.bestScore}%
                      </div>
                      <div className="text-slate-500 text-xs">
                        {stat.sessions}回
                      </div>
                    </div>
                  ) : (
                    <div className="text-slate-600 text-sm">未受験</div>
                  )}
                  <span className="text-slate-500">{isExpanded ? "▲" : "▼"}</span>
                </div>
              </button>

              {/* Expanded word list */}
              {isExpanded && (
                <div className="border-t border-slate-700 max-h-80 overflow-y-auto">
                  {groupWords.map((word) => {
                    const wStat = data.words[String(word.id)];
                    const acc = wStat
                      ? Math.round((wStat.correct / wStat.total) * 100)
                      : null;
                    return (
                      <div
                        key={word.id}
                        className="px-4 py-2.5 flex items-center justify-between border-b border-slate-800/50 last:border-0 hover:bg-slate-800/30"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-white text-sm font-medium truncate">
                            {word.word}
                          </span>
                          <span className="text-slate-600 text-xs flex-shrink-0">
                            {word.meanings[0].pos}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {acc !== null ? (
                            <>
                              <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    acc >= 80
                                      ? "bg-green-500"
                                      : acc >= 50
                                      ? "bg-yellow-500"
                                      : "bg-red-500"
                                  }`}
                                  style={{ width: `${acc}%` }}
                                />
                              </div>
                              <span
                                className={`text-xs font-medium w-8 text-right ${
                                  acc >= 80
                                    ? "text-green-400"
                                    : acc >= 50
                                    ? "text-yellow-400"
                                    : "text-red-400"
                                }`}
                              >
                                {acc}%
                              </span>
                            </>
                          ) : (
                            <span className="text-slate-600 text-xs">-</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Session history */}
      {data.sessions.length > 0 && (
        <div className="mb-6">
          <h2 className="text-white font-semibold mb-3">受験履歴</h2>
          <div className="card divide-y divide-slate-700 max-h-64 overflow-y-auto">
            {[...data.sessions].reverse().map((s, i) => {
              const pct = Math.round((s.score / s.total) * 100);
              const d = new Date(s.date);
              return (
                <div key={i} className="px-4 py-3 flex items-center justify-between">
                  <div className="text-slate-400 text-sm">
                    <span className="text-white">グループ {s.group}</span>{" "}
                    {d.getMonth() + 1}/{d.getDate()}{" "}
                    {String(d.getHours()).padStart(2, "0")}:
                    {String(d.getMinutes()).padStart(2, "0")}
                  </div>
                  <span
                    className={`font-bold ${
                      pct >= 80
                        ? "text-green-400"
                        : pct >= 60
                        ? "text-yellow-400"
                        : "text-red-400"
                    }`}
                  >
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Clear data */}
      <div className="text-center">
        <button
          onClick={handleClear}
          className="text-slate-600 hover:text-red-400 text-sm transition-colors"
        >
          記録をリセット
        </button>
      </div>
    </main>
  );
}
