import { describe, expect, it } from "vitest";
import { closeSync, existsSync, openSync, readSync, statSync } from "node:fs";
import { join } from "node:path";
import { chineseCharacters } from "./chinese/characters";
import { englishWords } from "./english/words";
import { knowledgeFacts } from "./knowledge/facts";
import { poems } from "./poems/poems";
import { speechAssetKeys } from "./speechAssets";
import { speechAssetHash } from "../services/sound";

describe("learning content library", () => {
  it("offers a substantial starter library across all subjects", () => {
    expect(chineseCharacters.length).toBeGreaterThanOrEqual(48);
    expect(englishWords.length).toBeGreaterThanOrEqual(68);
    expect(knowledgeFacts.length).toBeGreaterThanOrEqual(30);
    expect(poems.length).toBeGreaterThanOrEqual(28);
  });

  it("keeps every poem playable in all interaction modes", () => {
    expect(new Set(poems.map((poem) => poem.id)).size).toBe(poems.length);
    for (const poem of poems) {
      expect(poem.lines).toHaveLength(4);
      expect(poem.lines.every(Boolean)).toBe(true);
      expect(poem.blank.options).toContain(poem.blank.answer);
      expect(poem.note.length).toBeGreaterThan(8);
    }
  });

  it("keeps quiz answers inside their visible choices", () => {
    for (const fact of knowledgeFacts) {
      expect(fact.answers).toContain(fact.correctAnswer);
      expect(fact.answers).toHaveLength(3);
    }
  });

  it("ships every generated speech recording referenced by the app", () => {
    expect(speechAssetKeys.size).toBeGreaterThanOrEqual(580);
    for (const key of speechAssetKeys) {
      const language = key.slice(0, key.indexOf("|"));
      const file = join(
        process.cwd(),
        "public",
        "audio",
        "speech",
        language,
        `${speechAssetHash(key)}.wav`,
      );
      expect(existsSync(file), `missing speech asset for ${key}`).toBe(true);
      expect(statSync(file).size).toBeGreaterThan(44);
      const header = Buffer.alloc(4);
      const descriptor = openSync(file, "r");
      readSync(descriptor, header, 0, 4, 0);
      closeSync(descriptor);
      expect(header.toString()).toBe("RIFF");
    }
  });
});
