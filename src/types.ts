export interface Question {
  id: string; // "Q0-1" 등
  stageIndex: number; // 0 ~ 5
  questionNumber: number; // 1 ~ 7
  title: string; // 📌 내용
  simpleExplanation: string; // 🙂 쉽게 말하면
  example: string; // 💡 예시
}

export interface Stage {
  index: number;
  name: string;
  difficulty: "초급" | "중급" | "고급";
  questionsCount: number;
}

export interface AnswerState {
  [questionId: string]: number; // 1 ~ 5점
}

export interface PersonaInfo {
  name: string;
  age?: string;
  job: string;
  description: string;
  scores: { [qId: string]: number };
}

export interface DiagnosticResult {
  isPartial: boolean;
  answeredCount: number;
  stageScores: number[]; // 0~5단계 환산 점수 (0~100)
  overallScore: number;  // 종합 점수 (0~100)
  overallLevel: "초급" | "중급" | "고급";
  answers: { [qId: string]: number }; // 최종 원점수 (미응답 대체 포함)
  originalAnswers: { [qId: string]: number }; // 실제 유저가 응답한 점수만
}
