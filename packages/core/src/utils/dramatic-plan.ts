export const CHAPTER_RHYTHMS = ["pressure", "turn", "payoff", "aftermath", "breather"] as const;

export type ChapterRhythm = (typeof CHAPTER_RHYTHMS)[number];

export interface DramaticScene {
  readonly objective: string;
  readonly resistance: string;
  readonly turn: string;
  readonly consequence: string;
}

export interface DramaticChapterPlan {
  readonly rhythm: ChapterRhythm;
  readonly readerQuestion: string;
  readonly emotionalMovement: string;
  readonly dialogue: string;
  readonly endState: string;
  readonly scenes: ReadonlyArray<DramaticScene>;
  readonly notes?: string;
}

const RHYTHM_LABEL: Record<ChapterRhythm, { readonly zh: string; readonly en: string }> = {
  pressure: { zh: "加压", en: "Raise the pressure" },
  turn: { zh: "转折", en: "Turn the situation" },
  payoff: { zh: "兑现", en: "Pay off an active promise" },
  aftermath: { zh: "余波", en: "Stay with the cost" },
  breather: { zh: "缓拍", en: "A quieter durable change" },
};

/** Host-owned rendering of the planner's dramatic contract. The model does not write this heading structure. */
export function renderDramaticChapterPlan(plan: DramaticChapterPlan, language: "zh" | "en"): string {
  const en = language === "en";
  const rhythm = RHYTHM_LABEL[plan.rhythm][en ? "en" : "zh"];
  const scenes = plan.scenes.map((scene, index) => {
    const title = en ? `### Scene ${index + 1}` : `### 场景 ${index + 1}`;
    const lines = en
      ? [`- Attempt: ${scene.objective}`, `- Resistance: ${scene.resistance}`, `- Turn: ${scene.turn}`, `- Consequence: ${scene.consequence}`]
      : [`- 眼前要做成的事：${scene.objective}`, `- 阻力：${scene.resistance}`, `- 转折：${scene.turn}`, `- 事后仍成立的后果：${scene.consequence}`];
    return [title, ...lines].join("\n");
  }).join("\n\n");
  const contract = en
    ? [
        "## Dramatic job",
        `- Rhythm: ${rhythm}. Do not repeat the previous chapter's beat, and do not end on a new secret unless this job is pressure.`,
        `- Reader question: ${plan.readerQuestion}`,
        `- Feeling, shown as behavior: ${plan.emotionalMovement}`,
        `- Dialogue: ${plan.dialogue}`,
        `- End-state that must be true when the chapter stops: ${plan.endState}`,
        "",
        "## Scenes",
        scenes,
      ]
    : [
        "## 本章戏剧任务",
        `- 节奏：${rhythm}。不要重复上一章的同一拍；除非这一章的任务就是加压，否则不要用新秘密收尾。`,
        `- 读者此刻的问题：${plan.readerQuestion}`,
        `- 情绪变化，用行为写出：${plan.emotionalMovement}`,
        `- 对话：${plan.dialogue}`,
        `- 章末必须成立的变化：${plan.endState}`,
        "",
        "## 场景",
        scenes,
      ];
  const notes = plan.notes?.trim();
  if (!notes) return contract.join("\n");
  return [...contract, "", en ? "## Further causal notes" : "## 补充因果", notes].join("\n");
}
