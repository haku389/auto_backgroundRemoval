import type { Word, QuizQuestion } from "@/types";

const QUIZ_SIZE = 20;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateQuiz(words: Word[]): QuizQuestion[] {
  const pool = shuffle(words).slice(0, QUIZ_SIZE);
  const allMeanings = words.flatMap((w) => w.meanings.map((m) => m.ja));

  return pool.map((word) => {
    const meaningIndex = Math.floor(Math.random() * word.meanings.length);
    const correct = word.meanings[meaningIndex];

    // Build wrong choices from other words' meanings
    const wrongPool = allMeanings.filter((m) => m !== correct.ja);
    const wrongs = shuffle(wrongPool).slice(0, 3);

    const choices = shuffle([correct.ja, ...wrongs]);
    const correctIndex = choices.indexOf(correct.ja);

    return {
      wordId: word.id,
      word: word.word,
      pos: correct.pos,
      correctAnswer: correct.ja,
      choices,
      correctIndex,
    };
  });
}
