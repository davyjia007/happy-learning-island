import { describe, expect, it } from "vitest";
import { rainbowChapters, rainbowMissions } from "./rainbowAdventure";

describe("rainbow adventure curriculum", () => {
  it("contains four chapters with three missions each", () => {
    expect(rainbowChapters).toHaveLength(4);
    expect(rainbowMissions).toHaveLength(12);

    rainbowChapters.forEach((chapter) => {
      expect(
        rainbowMissions.filter((mission) => mission.chapter === chapter.index),
      ).toHaveLength(3);
    });
  });

  it("uses all three core interaction patterns", () => {
    expect(
      new Set(rainbowMissions.map((mission) => mission.interaction)),
    ).toEqual(new Set(["tap-count", "single-choice", "multi-choice"]));
  });

  it("keeps answer data compatible with each interaction", () => {
    rainbowMissions.forEach((mission) => {
      if (mission.interaction === "tap-count") {
        expect(typeof mission.answer).toBe("number");
        expect(mission.targetCount).toBe(mission.answer);
        return;
      }

      expect(mission.options?.length).toBeGreaterThanOrEqual(2);
      const optionIds = new Set(mission.options?.map((option) => option.id));
      const answers = Array.isArray(mission.answer)
        ? mission.answer
        : [mission.answer];
      answers.forEach((answer) =>
        expect(optionIds.has(String(answer))).toBe(true),
      );
    });
  });
});
