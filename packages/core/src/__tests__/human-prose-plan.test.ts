import { describe, expect, it } from "vitest";
import { loadLinkedSkillResources } from "../agent/skill-tool.js";
import { buildRevisionProtocol } from "../agents/reviser.js";
import { buildWriterSystemPrompt } from "../agents/writer-prompts.js";
import type { BookConfig } from "../models/book.js";
import { loadBuiltinAgentSkills } from "../skills/index.js";
import { renderDramaticChapterPlan } from "../utils/dramatic-plan.js";

const book: BookConfig = {
  id: "receipt",
  title: "Receipt",
  platform: "other",
  genre: "general",
  status: "active",
  targetChapters: 12,
  chapterWordCount: 2000,
  language: "zh",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("human prose planning", () => {
  it("renders the dramatic contract as writer tasks in the book's language", () => {
    const plan = {
      rhythm: "aftermath" as const,
      readerQuestion: "她还肯把收据交给谁",
      emotionalMovement: "她把收据按回掌心，不再解释",
      dialogue: "老板追问来源，她只重复已经说过的那半句",
      endState: "收据留在柜台上，她离开时没有回头",
      scenes: [{
        objective: "把封好的收据交回去",
        resistance: "老板要她说出经手人",
        turn: "她拒绝说出名字",
        consequence: "收据被收下，信任没有恢复",
      }],
      notes: "经手人的名字本章不能出现。",
    };
    const zh = renderDramaticChapterPlan(plan, "zh");
    expect(zh).toContain("## 本章戏剧任务");
    expect(zh).toContain("余波");
    expect(zh).toContain("她拒绝说出名字");
    expect(zh).toContain("经手人的名字本章不能出现。");
    const en = renderDramaticChapterPlan({ ...plan, notes: "  " }, "en");
    expect(en).toContain("Stay with the cost");
    expect(en).not.toContain("Further causal notes");
  });

  it("tells the writer to dramatize the memo instead of summarizing it", () => {
    const prompt = buildWriterSystemPrompt(book, null, "", "");
    expect(prompt).toContain("不要改成交一份剧情梗概");
    expect(prompt).toContain("说不出口的话");
    const english = buildWriterSystemPrompt({ ...book, language: "en" }, null, "", "");
    expect(english).toContain("Do not submit a synopsis");
  });

  it("asks an anti-detect revision to restore a scene rather than swap words", () => {
    expect(buildRevisionProtocol("anti-detect", "zh")).toContain("不要靠替换同义词");
    expect(buildRevisionProtocol("anti-detect", "en")).toContain("Do not swap synonyms");
  });

  it("keeps human prose and scene dialogue inside the long-writing method", async () => {
    const loaded = await loadBuiltinAgentSkills();
    const skill = loaded.skills.find((item) => item.id === "inkos-long-writing");
    expect(skill?.body).toContain("references/human-prose.md");
    expect(skill?.body).toContain("references/scene-dialogue-and-length-budget.md");
    const resources = await loadLinkedSkillResources(skill!);
    const prose = resources.find((resource) => resource.path === "references/human-prose.md");
    const dialogue = resources.find((resource) => resource.path === "references/scene-dialogue-and-length-budget.md");
    expect(prose?.body).toContain("People rarely announce the scene's point");
    expect(dialogue?.body).toContain("answer the wrong question");
  });
});
