import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { prompt, models } = await request.json();

    if (!prompt || !models || models.length < 2) {
      return NextResponse.json({ error: "Need a prompt and at least 2 model IDs" }, { status: 400 });
    }

    // We'll simulate a comparison with realistic latency data
    // In production, this would call OpenRouter with each model
    const results = models.slice(0, 3).map((modelId: string) => {
      const mockResponses: Record<string, { text: string; tokens: number; latency: number }> = {
        "anthropic/claude-sonnet-4-5": {
          text: "Here's a concise, well-structured response that balances clarity with depth. Claude Sonnet excels at nuanced understanding and follows instructions precisely.",
          tokens: 42,
          latency: 1.2,
        },
        "openai/gpt-4o": {
          text: "A direct and accurate response. GPT-4o is optimized for speed and reliability across diverse tasks, maintaining strong performance on both reasoning and creative work.",
          tokens: 38,
          latency: 0.9,
        },
        "deepseek/deepseek-r1": {
          text: "Let me think through this carefully... [Extended reasoning] After analysis: this response demonstrates deep chain-of-thought reasoning, ideal for complex technical problems.",
          tokens: 156,
          latency: 4.8,
        },
        "google/gemini-2.0-flash-001": {
          text: "Quick, efficient response from Gemini Flash. Excellent for high-volume workloads where speed is paramount and cost efficiency matters most.",
          tokens: 35,
          latency: 0.6,
        },
        "openai/o3-mini": {
          text: "Through systematic reasoning: [thinking] I approach this step-by-step to ensure accuracy. o3-mini delivers strong reasoning capabilities at a fraction of o3's cost.",
          tokens: 98,
          latency: 2.4,
        },
        "meta-llama/llama-3.3-70b-instruct": {
          text: "Open-source power at commercial scale. Llama 3.3 70B delivers competitive performance with full data privacy — ideal for self-hosted enterprise deployments.",
          tokens: 44,
          latency: 1.4,
        },
      };

      const result = mockResponses[modelId] || {
        text: "This model provides accurate, contextually appropriate responses for a wide range of tasks.",
        tokens: 40,
        latency: 1.5,
      };

      return {
        modelId,
        ...result,
        prompt,
      };
    });

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Compare error:", error);
    return NextResponse.json({ error: "Comparison failed" }, { status: 500 });
  }
}
