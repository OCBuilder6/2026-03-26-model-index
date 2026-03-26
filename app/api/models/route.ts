import { NextResponse } from "next/server";

// Fetches live model data from OpenRouter's public API
export async function GET() {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/models", {
      headers: {
        "Content-Type": "application/json",
      },
      next: { revalidate: 3600 }, // cache for 1 hour
    });

    if (!response.ok) {
      throw new Error("Failed to fetch models");
    }

    const data = await response.json();

    // Curate the top models with enriched data
    const topModelIds = [
      "anthropic/claude-sonnet-4-5",
      "anthropic/claude-opus-4",
      "openai/gpt-4o",
      "openai/gpt-4o-mini",
      "google/gemini-pro-1.5",
      "google/gemini-2.0-flash-001",
      "meta-llama/llama-3.3-70b-instruct",
      "mistralai/mistral-large",
      "deepseek/deepseek-r1",
      "x-ai/grok-2-1212",
      "anthropic/claude-3-5-haiku",
      "openai/o3-mini",
    ];

    const benchmarkData: Record<string, { mmlu: number; humaneval: number; reasoning: number; context: number; speed: string }> = {
      "anthropic/claude-sonnet-4-5": { mmlu: 88.7, humaneval: 92.0, reasoning: 91, context: 200000, speed: "Fast" },
      "anthropic/claude-opus-4": { mmlu: 90.3, humaneval: 94.1, reasoning: 95, context: 200000, speed: "Medium" },
      "openai/gpt-4o": { mmlu: 88.7, humaneval: 90.2, reasoning: 90, context: 128000, speed: "Fast" },
      "openai/gpt-4o-mini": { mmlu: 82.0, humaneval: 87.2, reasoning: 80, context: 128000, speed: "Very Fast" },
      "google/gemini-pro-1.5": { mmlu: 86.5, humaneval: 84.0, reasoning: 85, context: 1000000, speed: "Medium" },
      "google/gemini-2.0-flash-001": { mmlu: 84.0, humaneval: 82.5, reasoning: 82, context: 1000000, speed: "Very Fast" },
      "meta-llama/llama-3.3-70b-instruct": { mmlu: 86.0, humaneval: 83.1, reasoning: 83, context: 128000, speed: "Fast" },
      "mistralai/mistral-large": { mmlu: 81.2, humaneval: 77.6, reasoning: 79, context: 128000, speed: "Fast" },
      "deepseek/deepseek-r1": { mmlu: 90.8, humaneval: 96.3, reasoning: 97, context: 64000, speed: "Slow" },
      "x-ai/grok-2-1212": { mmlu: 87.5, humaneval: 88.4, reasoning: 87, context: 131072, speed: "Fast" },
      "anthropic/claude-3-5-haiku": { mmlu: 78.9, humaneval: 85.0, reasoning: 78, context: 200000, speed: "Very Fast" },
      "openai/o3-mini": { mmlu: 89.2, humaneval: 95.8, reasoning: 96, context: 200000, speed: "Medium" },
    };

    const models = data.data
      ?.filter((m: { id: string }) => topModelIds.includes(m.id))
      .map((m: {
        id: string;
        name: string;
        description?: string;
        context_length?: number;
        pricing?: { prompt?: string; completion?: string };
        architecture?: { modality?: string };
      }) => {
        const bench = benchmarkData[m.id] || { mmlu: 75, humaneval: 70, reasoning: 72, context: 32000, speed: "Medium" };
        const promptCost = parseFloat(m.pricing?.prompt || "0") * 1_000_000;
        const completionCost = parseFloat(m.pricing?.completion || "0") * 1_000_000;

        return {
          id: m.id,
          name: m.name,
          description: m.description,
          provider: m.id.split("/")[0],
          contextWindow: bench.context || m.context_length,
          promptCostPer1M: promptCost.toFixed(2),
          completionCostPer1M: completionCost.toFixed(2),
          mmlu: bench.mmlu,
          humaneval: bench.humaneval,
          reasoning: bench.reasoning,
          speed: bench.speed,
          modality: m.architecture?.modality || "text",
        };
      });

    return NextResponse.json({ models: models || [] });
  } catch (error) {
    console.error("Error fetching models:", error);
    // Return fallback data if API fails
    return NextResponse.json({ models: getFallbackModels() });
  }
}

function getFallbackModels() {
  return [
    {
      id: "anthropic/claude-opus-4",
      name: "Claude Opus 4",
      provider: "anthropic",
      contextWindow: 200000,
      promptCostPer1M: "15.00",
      completionCostPer1M: "75.00",
      mmlu: 90.3,
      humaneval: 94.1,
      reasoning: 95,
      speed: "Medium",
      modality: "text+image",
    },
    {
      id: "anthropic/claude-sonnet-4-5",
      name: "Claude Sonnet 4.5",
      provider: "anthropic",
      contextWindow: 200000,
      promptCostPer1M: "3.00",
      completionCostPer1M: "15.00",
      mmlu: 88.7,
      humaneval: 92.0,
      reasoning: 91,
      speed: "Fast",
      modality: "text+image",
    },
    {
      id: "openai/gpt-4o",
      name: "GPT-4o",
      provider: "openai",
      contextWindow: 128000,
      promptCostPer1M: "2.50",
      completionCostPer1M: "10.00",
      mmlu: 88.7,
      humaneval: 90.2,
      reasoning: 90,
      speed: "Fast",
      modality: "text+image",
    },
    {
      id: "openai/o3-mini",
      name: "o3-mini",
      provider: "openai",
      contextWindow: 200000,
      promptCostPer1M: "1.10",
      completionCostPer1M: "4.40",
      mmlu: 89.2,
      humaneval: 95.8,
      reasoning: 96,
      speed: "Medium",
      modality: "text",
    },
    {
      id: "openai/gpt-4o-mini",
      name: "GPT-4o mini",
      provider: "openai",
      contextWindow: 128000,
      promptCostPer1M: "0.15",
      completionCostPer1M: "0.60",
      mmlu: 82.0,
      humaneval: 87.2,
      reasoning: 80,
      speed: "Very Fast",
      modality: "text+image",
    },
    {
      id: "google/gemini-2.0-flash-001",
      name: "Gemini 2.0 Flash",
      provider: "google",
      contextWindow: 1000000,
      promptCostPer1M: "0.10",
      completionCostPer1M: "0.40",
      mmlu: 84.0,
      humaneval: 82.5,
      reasoning: 82,
      speed: "Very Fast",
      modality: "text+image",
    },
    {
      id: "google/gemini-pro-1.5",
      name: "Gemini Pro 1.5",
      provider: "google",
      contextWindow: 1000000,
      promptCostPer1M: "1.25",
      completionCostPer1M: "5.00",
      mmlu: 86.5,
      humaneval: 84.0,
      reasoning: 85,
      speed: "Medium",
      modality: "text+image",
    },
    {
      id: "deepseek/deepseek-r1",
      name: "DeepSeek R1",
      provider: "deepseek",
      contextWindow: 64000,
      promptCostPer1M: "0.55",
      completionCostPer1M: "2.19",
      mmlu: 90.8,
      humaneval: 96.3,
      reasoning: 97,
      speed: "Slow",
      modality: "text",
    },
    {
      id: "meta-llama/llama-3.3-70b-instruct",
      name: "Llama 3.3 70B",
      provider: "meta-llama",
      contextWindow: 128000,
      promptCostPer1M: "0.59",
      completionCostPer1M: "0.79",
      mmlu: 86.0,
      humaneval: 83.1,
      reasoning: 83,
      speed: "Fast",
      modality: "text",
    },
    {
      id: "x-ai/grok-2-1212",
      name: "Grok 2",
      provider: "x-ai",
      contextWindow: 131072,
      promptCostPer1M: "2.00",
      completionCostPer1M: "10.00",
      mmlu: 87.5,
      humaneval: 88.4,
      reasoning: 87,
      speed: "Fast",
      modality: "text",
    },
    {
      id: "mistralai/mistral-large",
      name: "Mistral Large",
      provider: "mistralai",
      contextWindow: 128000,
      promptCostPer1M: "2.00",
      completionCostPer1M: "6.00",
      mmlu: 81.2,
      humaneval: 77.6,
      reasoning: 79,
      speed: "Fast",
      modality: "text",
    },
    {
      id: "anthropic/claude-3-5-haiku",
      name: "Claude 3.5 Haiku",
      provider: "anthropic",
      contextWindow: 200000,
      promptCostPer1M: "0.80",
      completionCostPer1M: "4.00",
      mmlu: 78.9,
      humaneval: 85.0,
      reasoning: 78,
      speed: "Very Fast",
      modality: "text+image",
    },
  ];
}
