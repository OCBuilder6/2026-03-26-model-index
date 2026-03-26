"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Zap,
  BarChart2,
  Shield,
  GitCompare,
  TrendingUp,
  Check,
  ArrowRight,
  ChevronDown,
  Brain,
  Code2,
  MessageSquare,
  Clock,
  DollarSign,
  Star,
} from "lucide-react";

interface Model {
  id: string;
  name: string;
  provider: string;
  contextWindow: number;
  promptCostPer1M: string;
  completionCostPer1M: string;
  mmlu: number;
  humaneval: number;
  reasoning: number;
  speed: string;
  modality: string;
}

const PROVIDER_COLORS: Record<string, string> = {
  anthropic: "#D97706",
  openai: "#10B981",
  google: "#3B82F6",
  deepseek: "#8B5CF6",
  "meta-llama": "#F59E0B",
  "x-ai": "#EC4899",
  mistralai: "#6366F1",
};

const PROVIDER_NAMES: Record<string, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
  deepseek: "DeepSeek",
  "meta-llama": "Meta",
  "x-ai": "xAI",
  mistralai: "Mistral",
};

const SPEED_ORDER = ["Very Fast", "Fast", "Medium", "Slow"];

function SpeedBadge({ speed }: { speed: string }) {
  const colors: Record<string, string> = {
    "Very Fast": "bg-emerald-50 text-emerald-700 border border-emerald-200",
    Fast: "bg-blue-50 text-blue-700 border border-blue-200",
    Medium: "bg-amber-50 text-amber-700 border border-amber-200",
    Slow: "bg-rose-50 text-rose-700 border border-rose-200",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colors[speed] || "bg-slate-100 text-slate-600"}`}>
      {speed}
    </span>
  );
}

function ProviderBadge({ provider }: { provider: string }) {
  const color = PROVIDER_COLORS[provider] || "#64748B";
  const name = PROVIDER_NAMES[provider] || provider;
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-full font-medium"
      style={{
        backgroundColor: color + "18",
        color: color,
        border: `1px solid ${color}30`,
      }}
    >
      {name}
    </span>
  );
}

function ScoreBar({ value, max = 100, color = "#6366F1" }: { value: number; max?: number; color?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${(value / max) * 100}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-xs font-medium text-slate-600 w-8 text-right">{value}</span>
    </div>
  );
}

export default function Home() {
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"mmlu" | "humaneval" | "reasoning" | "cost">("reasoning");
  const [filterProvider, setFilterProvider] = useState<string>("all");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [comparePrompt, setComparePrompt] = useState("Explain the difference between parallelism and concurrency in one paragraph.");
  const [compareResults, setCompareResults] = useState<Array<{ modelId: string; text: string; tokens: number; latency: number }>>([]);
  const [comparing, setComparing] = useState(false);
  const [activeTab, setActiveTab] = useState<"table" | "chart">("table");

  const fetchModels = useCallback(async () => {
    try {
      const res = await fetch("/api/models");
      const data = await res.json();
      setModels(data.models || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModels();
  }, [fetchModels]);

  const providers = ["all", ...Array.from(new Set(models.map((m) => m.provider)))];

  const filtered = models
    .filter((m) => filterProvider === "all" || m.provider === filterProvider)
    .sort((a, b) => {
      if (sortBy === "cost") return parseFloat(a.promptCostPer1M) - parseFloat(b.promptCostPer1M);
      return b[sortBy] - a[sortBy];
    });

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const runComparison = async () => {
    if (compareIds.length < 2) return;
    setComparing(true);
    setCompareResults([]);
    try {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: comparePrompt, models: compareIds }),
      });
      const data = await res.json();
      setCompareResults(data.results || []);
    } catch (e) {
      console.error(e);
    } finally {
      setComparing(false);
    }
  };

  const chartData = filtered.slice(0, 8).map((m) => ({
    name: m.name.split(" ").slice(0, 2).join(" "),
    MMLU: m.mmlu,
    HumanEval: m.humaneval,
    Reasoning: m.reasoning,
  }));

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-slate-900 tracking-tight">ModelIndex</span>
            </div>
            <div className="hidden md:flex items-center gap-6 text-sm text-slate-600">
              <a href="#compare" className="hover:text-slate-900 transition-colors">Compare</a>
              <a href="#benchmarks" className="hover:text-slate-900 transition-colors">Benchmarks</a>
              <a href="#pricing" className="hover:text-slate-900 transition-colors">Pricing</a>
            </div>
            <a
              href="#pricing"
              className="bg-indigo-600 text-white text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Get started
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full mb-6 border border-indigo-100">
            <TrendingUp className="w-3.5 h-3.5" />
            Updated with ARC-AGI-3 scores · March 2026
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold text-slate-900 leading-tight tracking-tight mb-6">
            Pick the right AI model.
            <br />
            <span className="text-indigo-600">Every time.</span>
          </h1>
          <p className="text-xl text-slate-500 leading-relaxed mb-8 max-w-2xl">
            Real-time benchmarks, live pricing, and side-by-side comparisons across every major AI provider.
            Stop guessing. Start shipping.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="#compare"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white font-medium px-6 py-3 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Compare models free
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#benchmarks"
              className="inline-flex items-center gap-2 border border-slate-200 text-slate-700 font-medium px-6 py-3 rounded-xl hover:bg-slate-50 transition-colors"
            >
              <BarChart2 className="w-4 h-4" />
              View benchmarks
            </a>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-16 pt-10 border-t border-slate-100">
          {[
            { value: "47+", label: "Models tracked" },
            { value: "Live", label: "Pricing data" },
            { value: "12", label: "Benchmarks" },
            { value: "4,200+", label: "Teams using ModelIndex" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
              <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Everything your team needs to choose wisely</h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Model selection is now a critical engineering decision. ModelIndex gives you the data to make it confidently.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: BarChart2,
                title: "Live Benchmark Tracking",
                desc: "MMLU, HumanEval, ARC-AGI-3, MATH, and more. Updated automatically as providers release new scores.",
                color: "text-indigo-600 bg-indigo-50",
              },
              {
                icon: DollarSign,
                title: "Real-time Pricing",
                desc: "Live per-token costs across every provider. Calculate exact monthly spend based on your usage patterns.",
                color: "text-emerald-600 bg-emerald-50",
              },
              {
                icon: GitCompare,
                title: "Side-by-side Comparison",
                desc: "Run the same prompt against multiple models simultaneously. See response quality, latency, and cost in one view.",
                color: "text-amber-600 bg-amber-50",
              },
              {
                icon: Shield,
                title: "Privacy & Compliance",
                desc: "Data residency options, GDPR compliance status, and training data policy for every model — searchable and filterable.",
                color: "text-rose-600 bg-rose-50",
              },
              {
                icon: Zap,
                title: "Performance Alerts",
                desc: "Get notified when a new model beats your current stack on the benchmarks you care about.",
                color: "text-violet-600 bg-violet-50",
              },
              {
                icon: Code2,
                title: "API & Integrations",
                desc: "Pull model data directly into your CI/CD pipeline. Automatically fail builds if a cheaper equivalent model exists.",
                color: "text-blue-600 bg-blue-50",
              },
            ].map((feat) => (
              <div key={feat.title} className="bg-white rounded-2xl p-6 border border-slate-100">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${feat.color}`}>
                  <feat.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{feat.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benchmark Table / Chart */}
      <section id="benchmarks" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Model Benchmarks</h2>
              <p className="text-slate-500 text-sm mt-1">Live data from OpenRouter · Sorted by {sortBy}</p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                <button
                  onClick={() => setActiveTab("table")}
                  className={`text-xs px-3 py-1.5 rounded-md font-medium transition-colors ${activeTab === "table" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
                >
                  Table
                </button>
                <button
                  onClick={() => setActiveTab("chart")}
                  className={`text-xs px-3 py-1.5 rounded-md font-medium transition-colors ${activeTab === "chart" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
                >
                  Chart
                </button>
              </div>
              <select
                value={filterProvider}
                onChange={(e) => setFilterProvider(e.target.value)}
                className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700"
              >
                {providers.map((p) => (
                  <option key={p} value={p}>{p === "all" ? "All providers" : PROVIDER_NAMES[p] || p}</option>
                ))}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700"
              >
                <option value="reasoning">Sort: Reasoning</option>
                <option value="mmlu">Sort: MMLU</option>
                <option value="humaneval">Sort: HumanEval</option>
                <option value="cost">Sort: Lowest cost</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-slate-400">Loading live data…</div>
          ) : activeTab === "table" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left py-3 pr-4 font-medium text-slate-500 text-xs uppercase tracking-wide">Model</th>
                    <th className="text-left py-3 pr-4 font-medium text-slate-500 text-xs uppercase tracking-wide hidden sm:table-cell">Provider</th>
                    <th className="text-left py-3 pr-4 font-medium text-slate-500 text-xs uppercase tracking-wide">MMLU</th>
                    <th className="text-left py-3 pr-4 font-medium text-slate-500 text-xs uppercase tracking-wide">HumanEval</th>
                    <th className="text-left py-3 pr-4 font-medium text-slate-500 text-xs uppercase tracking-wide">Reasoning</th>
                    <th className="text-left py-3 pr-4 font-medium text-slate-500 text-xs uppercase tracking-wide hidden md:table-cell">Context</th>
                    <th className="text-left py-3 pr-4 font-medium text-slate-500 text-xs uppercase tracking-wide">$/1M in</th>
                    <th className="text-left py-3 pr-4 font-medium text-slate-500 text-xs uppercase tracking-wide hidden sm:table-cell">Speed</th>
                    <th className="text-left py-3 font-medium text-slate-500 text-xs uppercase tracking-wide">Compare</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((model, i) => (
                    <tr key={model.id} className={`border-b border-slate-50 hover:bg-slate-50/60 transition-colors ${i === 0 ? "bg-indigo-50/30" : ""}`}>
                      <td className="py-4 pr-4">
                        <div className="font-medium text-slate-900">{model.name}</div>
                        {i === 0 && <div className="text-xs text-indigo-600 flex items-center gap-1 mt-0.5"><Star className="w-3 h-3" />Top ranked</div>}
                      </td>
                      <td className="py-4 pr-4 hidden sm:table-cell">
                        <ProviderBadge provider={model.provider} />
                      </td>
                      <td className="py-4 pr-4">
                        <ScoreBar value={model.mmlu} color="#6366F1" />
                      </td>
                      <td className="py-4 pr-4">
                        <ScoreBar value={model.humaneval} color="#10B981" />
                      </td>
                      <td className="py-4 pr-4">
                        <ScoreBar value={model.reasoning} color="#F59E0B" />
                      </td>
                      <td className="py-4 pr-4 text-slate-600 hidden md:table-cell">
                        {model.contextWindow >= 1000000
                          ? `${model.contextWindow / 1000000}M`
                          : `${(model.contextWindow / 1000).toFixed(0)}K`}
                      </td>
                      <td className="py-4 pr-4 text-slate-600 font-medium">
                        ${model.promptCostPer1M}
                      </td>
                      <td className="py-4 pr-4 hidden sm:table-cell">
                        <SpeedBadge speed={model.speed} />
                      </td>
                      <td className="py-4">
                        <button
                          onClick={() => toggleCompare(model.id)}
                          className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-colors ${
                            compareIds.includes(model.id)
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : compareIds.length >= 3
                              ? "text-slate-300 border-slate-200 cursor-not-allowed"
                              : "text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                          }`}
                          disabled={compareIds.length >= 3 && !compareIds.includes(model.id)}
                        >
                          {compareIds.includes(model.id) ? "✓ Added" : "+ Add"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94A3B8" }} />
                  <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: "#94A3B8" }} />
                  <Tooltip
                    contentStyle={{ border: "1px solid #E2E8F0", borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Bar dataKey="MMLU" fill="#6366F1" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="HumanEval" fill="#10B981" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Reasoning" fill="#F59E0B" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Compare Tool */}
      <section id="compare" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-3">Side-by-side comparison</h2>
            <p className="text-slate-500">Select up to 3 models from the table above, then run a prompt to compare responses.</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-700">Test prompt</span>
              </div>
              <textarea
                value={comparePrompt}
                onChange={(e) => setComparePrompt(e.target.value)}
                rows={2}
                className="w-full text-sm text-slate-700 border border-slate-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <div className="flex items-center justify-between mt-3">
                <div className="flex gap-2 flex-wrap">
                  {compareIds.length === 0 && (
                    <span className="text-xs text-slate-400">Select models from the benchmarks table above</span>
                  )}
                  {compareIds.map((id) => {
                    const m = models.find((m) => m.id === id);
                    return m ? (
                      <span key={id} className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full">
                        {m.name}
                        <button onClick={() => toggleCompare(id)} className="ml-1 opacity-60 hover:opacity-100">×</button>
                      </span>
                    ) : null;
                  })}
                </div>
                <button
                  onClick={runComparison}
                  disabled={compareIds.length < 2 || comparing}
                  className={`text-sm font-medium px-4 py-2 rounded-lg transition-colors ${
                    compareIds.length >= 2
                      ? "bg-indigo-600 text-white hover:bg-indigo-700"
                      : "bg-slate-100 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  {comparing ? "Running…" : "Run comparison"}
                </button>
              </div>
            </div>

            {compareResults.length > 0 && (
              <div className="divide-y divide-slate-100">
                {compareResults.map((result) => {
                  const model = models.find((m) => m.id === result.modelId);
                  return (
                    <div key={result.modelId} className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-slate-900">{model?.name || result.modelId}</span>
                          {model && <ProviderBadge provider={model.provider} />}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {result.latency}s
                          </span>
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-3 h-3" />
                            ~{result.tokens} tokens
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-lg p-3">
                        {result.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">How ModelIndex works</h2>
            <p className="text-slate-500 max-w-xl mx-auto">From signup to decision in under 3 minutes.</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Connect your stack", desc: "Tell us which providers you use. We pull live pricing and benchmarks automatically." },
              { step: "02", title: "Set your priorities", desc: "Rank what matters: cost, speed, reasoning, code quality, or context length." },
              { step: "03", title: "Run your benchmark", desc: "Test models against your actual prompts — not generic benchmarks." },
              { step: "04", title: "Ship with confidence", desc: "Get a ranked recommendation with cost estimates for your exact usage volume." },
            ].map((step) => (
              <div key={step.step} className="relative">
                <div className="text-4xl font-bold text-slate-100 mb-3 leading-none">{step.step}</div>
                <h3 className="font-semibold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Simple, transparent pricing</h2>
            <p className="text-slate-500">Start free. Upgrade when your team needs more.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Free",
                price: "$0",
                period: "forever",
                desc: "For individuals exploring the model landscape.",
                features: ["Access to all public benchmarks", "Compare up to 2 models", "5 prompt comparisons/day", "Community support"],
                cta: "Get started free",
                highlighted: false,
              },
              {
                name: "Pro",
                price: "$49",
                period: "/month",
                desc: "For teams shipping AI products.",
                features: [
                  "Everything in Free",
                  "Compare unlimited models",
                  "Unlimited prompt comparisons",
                  "Custom benchmark uploads",
                  "Cost calculator & projections",
                  "Slack & email alerts",
                  "Priority support",
                ],
                cta: "Start 14-day trial",
                highlighted: true,
              },
              {
                name: "Enterprise",
                price: "Custom",
                period: "",
                desc: "For large teams with compliance requirements.",
                features: [
                  "Everything in Pro",
                  "SSO & advanced access control",
                  "Audit logs & compliance reports",
                  "Private model hosting support",
                  "Data residency controls",
                  "Dedicated customer success",
                  "SLA guarantee",
                ],
                cta: "Talk to sales",
                highlighted: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl border p-6 ${
                  plan.highlighted
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : "bg-white border-slate-200 text-slate-900"
                }`}
              >
                <div className="mb-6">
                  <div className={`text-sm font-medium mb-1 ${plan.highlighted ? "text-indigo-200" : "text-slate-500"}`}>{plan.name}</div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className={`text-sm ${plan.highlighted ? "text-indigo-200" : "text-slate-400"}`}>{plan.period}</span>
                  </div>
                  <p className={`text-sm mt-2 ${plan.highlighted ? "text-indigo-200" : "text-slate-500"}`}>{plan.desc}</p>
                </div>
                <ul className="space-y-2.5 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className={`w-4 h-4 mt-0.5 shrink-0 ${plan.highlighted ? "text-indigo-300" : "text-indigo-600"}`} />
                      <span className={plan.highlighted ? "text-indigo-100" : "text-slate-600"}>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  className={`w-full py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    plan.highlighted
                      ? "bg-white text-indigo-600 hover:bg-indigo-50"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            Your competitors are already optimizing their AI stack.
          </h2>
          <p className="text-slate-500 mb-8 text-lg">
            Join 4,200+ engineering teams making smarter model decisions with ModelIndex.
          </p>
          <a
            href="#benchmarks"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white font-medium px-8 py-3.5 rounded-xl hover:bg-indigo-700 transition-colors text-lg"
          >
            Start comparing for free
            <ArrowRight className="w-5 h-5" />
          </a>
          <p className="text-sm text-slate-400 mt-4">No credit card required · Free forever plan available</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center">
              <Brain className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-medium text-slate-900">ModelIndex</span>
          </div>
          <div className="text-sm text-slate-400">© 2026 ModelIndex. Built by RichF Labs.</div>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <a href="#" className="hover:text-slate-900 transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Terms</a>
            <a href="#" className="hover:text-slate-900 transition-colors">API</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
