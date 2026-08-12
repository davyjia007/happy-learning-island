import { describe, expect, it } from "vitest";
import { generateChallenge, generateMathQuestion } from "./mathGenerator";

describe("math question generator", () => {
  it("always includes the correct answer", () => {
    for (const level of [1, 2, 3, 4] as const) {
      for (let i = 0; i < 50; i += 1) {
        const question = generateMathQuestion(level);
        expect(question.answers).toContain(question.correctAnswer);
      }
    }
  });

  it("creates a full seven-question challenge", () => {
    expect(generateChallenge(2)).toHaveLength(7);
  });

  it("keeps kindergarten challenges to five questions and two choices", () => {
    const challenge = generateChallenge(1);
    expect(challenge).toHaveLength(5);
    challenge.forEach((question) => {
      expect(question.answers).toHaveLength(2);
      expect(Number(question.correctAnswer)).toBeGreaterThanOrEqual(1);
      expect(Number(question.correctAnswer)).toBeLessThanOrEqual(3);
    });
  });

  it("never creates a negative subtraction answer", () => {
    for (let i = 0; i < 100; i += 1) {
      const question = generateMathQuestion(4, "subtraction");
      expect(Number(question.correctAnswer)).toBeGreaterThanOrEqual(0);
    }
  });
});
