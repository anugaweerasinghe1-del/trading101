import type { CourseLesson } from "./coursesData";

type Quiz = CourseLesson["quiz"];

/** Restore only answers which still name a question and option in this lesson. */
export function currentQuizAnswers(quiz: Quiz, draft: Record<number, number>): Record<number, number> {
  const answers: Record<number, number> = {};
  quiz.forEach((question, index) => {
    const choice = draft[index];
    if (Number.isInteger(choice) && choice >= 0 && choice < question.options.length) answers[index] = choice;
  });
  return answers;
}

export function isQuizAnswered(quiz: Quiz, answers: Record<number, number>): boolean {
  return quiz.length > 0 && quiz.every((question, index) => {
    const choice = answers[index];
    return Number.isInteger(choice) && choice >= 0 && choice < question.options.length;
  });
}
