export const LEARNING_PATH_KEY = "tradinghq_learning_progress_v2";
export type LearningPathProgress = { id: string; completed: boolean; locked: boolean };

export function readLearningPathProgress():
  { available: true; progress: LearningPathProgress[] | null } | { available: false } {
  try {
    const raw = localStorage.getItem(LEARNING_PATH_KEY);
    if (!raw) return { available: true, progress: null };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { available: false };
    const progress = parsed
      .filter(x => x && typeof x === "object" && typeof x.id === "string")
      .map(x => ({ id: String(x.id), completed: Boolean(x.completed), locked: Boolean(x.locked) }));
    return { available: true, progress };
  } catch { return { available: false }; }
}

export function saveLearningPathProgress(progress: readonly LearningPathProgress[]): boolean {
  try {
    localStorage.setItem(LEARNING_PATH_KEY, JSON.stringify(progress.map(({ id, completed, locked }) => ({ id, completed, locked }))));
    return true;
  } catch { return false; }
}
