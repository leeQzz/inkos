import { Type } from "@sinclair/typebox";

const ChapterSceneToolSchema = Type.Object({
  objective: Type.String({ minLength: 1, description: "The concrete thing the viewpoint is trying to do in this scene." }),
  resistance: Type.String({ minLength: 1, description: "The person, rule, shortage, or fear that blocks that attempt." }),
  turn: Type.String({ minLength: 1, description: "The choice, discovery, refusal, or cost that changes the attempt." }),
  consequence: Type.String({ minLength: 1, description: "What is different after the scene and will still be true." }),
}, { additionalProperties: false });

export const ChapterMemoToolSchema = Type.Object({
  goal: Type.String({ minLength: 1, description: "One concrete goal for the chapter." }),
  rhythm: Type.Union([
    Type.Literal("pressure"),
    Type.Literal("turn"),
    Type.Literal("payoff"),
    Type.Literal("aftermath"),
    Type.Literal("breather"),
  ], { description: "This chapter's dramatic job relative to the previous chapter. Do not assign pressure to every chapter." }),
  readerQuestion: Type.String({ minLength: 1, description: "The live reader question this chapter answers, deepens with evidence, or newly opens. Do not create a twist by hiding a fact the viewpoint already knows." }),
  emotionalMovement: Type.String({ minLength: 1, description: "How the viewpoint's behavior changes from the start of the chapter to the end. Name the behavior, not an emotion label." }),
  dialogue: Type.String({ minLength: 1, description: "Who speaks, what each person wants from the talk, and what they will not say outright. If nobody speaks, say which action carries that pressure." }),
  endState: Type.String({ minLength: 1, description: "The irreversible change in knowledge, relationship, position, resource, or cost." }),
  scenes: Type.Array(ChapterSceneToolSchema, {
    minItems: 1,
    maxItems: 5,
    description: "The scenes that spend the chapter. Use more than one when the length can hold a change of pressure. One scene is enough for a single confrontation or aftermath.",
  }),
  body: Type.String({ description: "Further causal notes that the structured fields do not already say. Use an empty string when nothing remains. Do not write chapter prose and do not restate the scenes." }),
  threadRefs: Type.Array(Type.String({ minLength: 1, description: "An existing thread or hook id from the supplied context." })),
});
