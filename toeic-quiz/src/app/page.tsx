"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GROUPS, GROUP_NAMES, getWordsByGroup } from "@/data/words";
import { loadProgress } from "@/lib/progress";
import type { GroupStat } from "@/types";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export default function HomePage() {
  const [stats, setStats] = useState<Record<string, GroupStat>>({});

  useEffect(() => {
    const data = loadProgress();
    setStats(data.groupStats);
  }, []);

  return (
    <main className="min-h-screen px-4 py-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-block bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full mb-3">
          TOEIC L&R
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">金フレ 単語テスト</h1>
        <p className="text-slate-400 text-sm">500語 全5グループ · 1回20問</p>
      </div>

      {/* Group cards */}
      <div className="space-y-4 mb-8">
        {GROUPS.map((group) => {
          const words = getWordsByGroup(group);
          const stat = stats[String(group)];
          return (
            <Link key={group} href={`/quiz?group=${group}`}>
              <div className="card p-5 cursor-pointer hover:bg-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-900/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-600/20 flex items-center justify-center text-blue-400 font-bold text-lg">
                      {group}
                    </div>
                    <div>
                      <div className="font-semibold text-white text-lg">
                        グループ {group}
                      </div>
                      <div className="text-slate-400 text-sm">
                        {GROUP_NAMES[group]} · {words.length}語
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    {stat ? (
                      <>
                        <div
                          className={`text-2xl font-bold ${
                            stat.lastScore >= 80
                              ? "text-green-400"
                              : stat.lastScore >= 60
                              ? "text-yellow-400"
                              : "text-red-400"
                          }`}
                        >
                          {stat.lastScore}%
                        </div>
                        <div className="text-slate-500 text-xs">
                          最高 {stat.bestScore}% · {formatDate(stat.lastPlayed)}
                        </div>
                      </>
                    ) : (
                      <div className="text-slate-500 text-sm">未受験</div>
                    )}
                  </div>
                </div>

                {stat && (
                  <div className="mt-3">
                    <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          stat.bestScore >= 80
                            ? "bg-green-500"
                            : stat.bestScore >= 60
                            ? "bg-yellow-500"
                            : "bg-red-500"
                        }`}
                        style={{ width: `${stat.bestScore}%` }}
                      />
                    </div>
                    <div className="text-slate-600 text-xs mt-1">
                      {stat.sessions}回受験
                    </div>
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Footer link */}
      <div className="text-center">
        <Link
          href="/progress"
          className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
        >
          全体の進捗を見る →
        </Link>
      </div>
    </main>
  );
}
