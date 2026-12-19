export type QuizStatus = "draft" | "published";

export interface QuizChoice {
  _id?: string;
  choice: string;
  correct: boolean;
}

export interface QuizQuestion {
  _id?: string;
  question: string;
  choices: QuizChoice[];
}

export interface QuizConfig {
  timeLimit: number;
  difficulty: string;
  shuffleQuestions: boolean;
  shuffleChoices: boolean;
}

export interface Quiz {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  status: QuizStatus;
  config: QuizConfig;
  questions: QuizQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuizPayload {
  title: string;
  description?: string;
  status: QuizStatus;
  config: QuizConfig;
  questions: QuizQuestion[];
}

export interface QuizListResponse {
  data: Quiz[];
  total: number;
  page: number;
  limit: number;
}