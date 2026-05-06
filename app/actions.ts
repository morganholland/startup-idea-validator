"use server";

import { z } from "zod";

const ValidationResultSchema = z.object({
  problemClarityScore: z.number().min(1).max(10),
  problemClarityExplanation: z.string(),
  marketSizeSignal: z.enum(["Small", "Medium", "Large", "Massive"]),
  marketSizeReasoning: z.string(),
  competitiveThreats: z.array(z.object({ name: z.string(), threat: z.string() })).length(3),
  fatalFlaws: z.array(z.string()).min(3).max(5),
  unfairAdvantageCheck: z.string(),
  recommendation: z.enum(["Go", "No-Go", "Pivot"]),
  confidenceLevel: z.enum(["Low", "Medium", "High"]),
  recommendationReasoning: z.string(),
  alternativePivots: z.array(z.object({ name: z.string(), why: z.string() })).length(3),
  summary: z.string(),
});

export type ValidationResult = z.infer<typeof ValidationResultSchema>;

export interface ActionState {
  result?: ValidationResult;
  error?: string;
}

const FALLBACK_RESULTS: Record<string, ValidationResult> = {
  default: {
    problemClarityScore: 6,
    problemClarityExplanation: "The idea addresses a real pain point, but the problem statement could be more specific. Who exactly feels this pain, and how often?",
    marketSizeSignal: "Medium",
    marketSizeReasoning: "There's an identifiable market but it may be niche. TAM estimates suggest $500M–$2B depending on how you define the boundary. Growth trends are moderate.",
    competitiveThreats: [
      { name: "Established incumbents", threat: "Well-funded competitors already own distribution and have brand trust." },
      { name: "DIY / spreadsheet substitutes", threat: "Many target users cobble together free tools and don't feel enough pain to switch." },
      { name: "Platform risk", threat: "If you depend on a single platform (e.g., Shopify, Salesforce), they could add your feature natively." },
    ],
    fatalFlaws: [
      "Customer acquisition cost may exceed lifetime value at current price points.",
      "No clear moat — the core feature could be replicated by a well-funded competitor in 3–6 months.",
      "Target audience may not have budget authority or willingness to pay.",
      "Market timing risk — too early means education costs, too late means commoditization.",
    ],
    unfairAdvantageCheck: "Without a proprietary dataset, network effect, or unique distribution channel, this idea is vulnerable to fast followers. Consider what you uniquely have access to.",
    recommendation: "Pivot",
    confidenceLevel: "Medium",
    recommendationReasoning: "The core insight is interesting but the current angle faces significant headwinds. A pivot to a narrower niche or different business model could unlock a clearer path.",
    alternativePivots: [
      { name: "Niche down to a specific vertical", why: "Owning one vertical deeply builds word-of-mouth and reduces competitive surface area." },
      { name: "Flip to a marketplace model", why: "If you can aggregate supply and demand, network effects create a defensible position." },
      { name: "Offer a free tool as a wedge", why: "A free diagnostic or generator builds an audience you can upsell into a premium product." },
    ],
    summary: "This idea has merit — it identifies a real problem worth solving. However, the current framing lacks a defensible moat and faces significant competition from both incumbents and substitutes. The path of least resistance is to narrow the focus dramatically: pick one vertical, one channel, and one pricing model, then validate with 10 paying customers before building more. A well-executed pivot could turn this from a tough market entry into a compelling niche play.",
  },
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function validateIdea(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const idea = formData.get("idea") as string;
  const targetCustomer = formData.get("targetCustomer") as string;
  const priceRange = formData.get("priceRange") as string;
  const channel = formData.get("channel") as string;

  if (!idea || idea.trim().length < 10) {
    return { error: "Please describe your idea in at least 10 characters." };
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    await sleep(800);
    return { result: FALLBACK_RESULTS.default };
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        input: [
          {
            role: "system",
            content: `You are a brutally honest startup idea validator. You have seen thousands of startup pitches and know the common failure modes. Assess ideas objectively — do not be encouraging for the sake of encouragement. If an idea is bad, say so clearly. If it's good, explain why with conviction. Always provide structured analysis.`,
          },
          {
            role: "user",
            content: `Evaluate this startup idea:

**Idea:** ${idea}
${targetCustomer ? `**Target Customer:** ${targetCustomer}` : ""}
${priceRange ? `**Price Range:** ${priceRange}` : ""}
${channel ? `**Channel:** ${channel}` : ""}

Provide a brutally honest viability assessment.`,
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "validation_result",
            strict: true,
            schema: {
              type: "object",
              properties: {
                problemClarityScore: { type: "number", description: "1-10 score" },
                problemClarityExplanation: { type: "string" },
                marketSizeSignal: { type: "string", enum: ["Small", "Medium", "Large", "Massive"] },
                marketSizeReasoning: { type: "string" },
                competitiveThreats: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      threat: { type: "string" },
                    },
                    required: ["name", "threat"],
                    additionalProperties: false,
                  },
                },
                fatalFlaws: { type: "array", items: { type: "string" } },
                unfairAdvantageCheck: { type: "string" },
                recommendation: { type: "string", enum: ["Go", "No-Go", "Pivot"] },
                confidenceLevel: { type: "string", enum: ["Low", "Medium", "High"] },
                recommendationReasoning: { type: "string" },
                alternativePivots: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      why: { type: "string" },
                    },
                    required: ["name", "why"],
                    additionalProperties: false,
                  },
                },
                summary: { type: "string" },
              },
              required: [
                "problemClarityScore",
                "problemClarityExplanation",
                "marketSizeSignal",
                "marketSizeReasoning",
                "competitiveThreats",
                "fatalFlaws",
                "unfairAdvantageCheck",
                "recommendation",
                "confidenceLevel",
                "recommendationReasoning",
                "alternativePivots",
                "summary",
              ],
              additionalProperties: false,
            },
          },
        },
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("OpenAI API error:", err);
      return { error: "AI service error. Using fallback analysis.", result: FALLBACK_RESULTS.default };
    }

    const data = await response.json();
    const outputText = data.output_text;
    const parsed = JSON.parse(outputText);
    const result = ValidationResultSchema.parse(parsed);
    return { result };
  } catch (err) {
    console.error("Validation error:", err);
    return { error: "Analysis failed. Using fallback.", result: FALLBACK_RESULTS.default };
  }
}
