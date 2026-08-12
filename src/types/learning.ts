export type SubjectId =
  "chinese" | "math" | "english" | "poems" | "knowledge" | "games";

export interface LearningResult {
  subject: SubjectId;
  activityId: string;
  correct: number;
  total: number;
  stars?: number;
  coins?: number;
  learnedItems?: string[];
}

export interface SubjectProgress {
  completed: number;
  correct: number;
  attempts: number;
  learned: string[];
}

export interface DailyTask {
  id: string;
  subject: SubjectId;
  label: string;
  icon: string;
  target: number;
  progress: number;
}

export interface Question<T = string> {
  id: string;
  prompt: string;
  visual?: string;
  answers: T[];
  correctAnswer: T;
  explanation?: string;
  speak?: string;
}

export interface ActivityDefinition {
  id: SubjectId;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  route: string;
  unlockStars: number;
  order: number;
}
