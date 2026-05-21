import type { ProgressData, QuizAnswer, GroupStat } from "@/types";

const STORAGE_KEY = "toeic_quiz_progress";

export function loadProgress(): ProgressData {
  if (typeof window === "undefined") {
    return { words: {}, sessions: [], groupStats: {} };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { words: {}, sessions: [], groupStats: {} };
    return JSON.parse(raw) as ProgressData;
  } catch {
    return { words: {}, sessions: [], groupStats: {} };
  }
}

export function saveProgress(data: ProgressData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function recordSession(
  group: number,
  answers: QuizAnswer[]
): ProgressData {
  const data = loadProgress();
  const score = answers.filter((a) => a.isCorrect).length;
  const total = answers.length;
  const now = new Date().toISOString();

  // Update per-word stats
  for (const answer of answers) {
    const key = String(answer.question.wordId);
    const existing = data.words[key] ?? { correct: 0, total: 0, lastTested: now };
    data.words[key] = {
      correct: existing.correct + (answer.isCorrect ? 1 : 0),
      total: existing.total + 1,
      lastTested: now,
    };
  }

  // Add session record
  data.sessions.push({ date: now, group, score, total });

  // Update group stats
  const existing: GroupStat = data.groupStats[String(group)] ?? {
    sessions: 0,
    bestScore: 0,
    lastPlayed: now,
    lastScore: 0,
  };
  const pct = Math.round((score / total) * 100);
  data.groupStats[String(group)] = {
    sessions: existing.sessions + 1,
    bestScore: Math.max(existing.bestScore, pct),
    lastPlayed: now,
    lastScore: pct,
  };

  saveProgress(data);
  return data;
}

export function getGroupStat(group: number): GroupStat | null {
  const data = loadProgress();
  return data.groupStats[String(group)] ?? null;
}

export function getWordAccuracy(wordId: number): number | null {
  const data = loadProgress();
  const stat = data.words[String(wordId)];
  if (!stat || stat.total === 0) return null;
  return Math.round((stat.correct / stat.total) * 100);
}

export function clearProgress(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
