import { describe, expect, it } from "vitest";
import { generateAdventureQuestion } from "./adventureQuestions";

describe("adventure question generator", () => {
  it("generates playable questions for every learning power", () => {
    for (const subject of ["math", "chinese", "english"] as const) {
      const question = generateAdventureQuestion(subject);
      expect(question.subject).toBe(subject);
      expect(question.answers).toContain(question.correctAnswer);
      expect(question.visual).toBeTruthy();
      expect(question.explanation).toBeTruthy();
    }
  });
});
