"use client";

import { useActionState } from "react";
import { validateIdea, type ActionState, type ValidationResult } from "./actions";

function ScoreBar({ score, label }: { score: number; label: string }) {
  const pct = score * 10;
  const color =
    score >= 7 ? "bg-emerald-400" : score >= 4 ? "bg-amber-400" : "bg-red-400";
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="text-slate-300">{label}</span>
        <span className="font-semibold text-white">{score}/10</span>
      </div>
      <div className="score-bar-bg h-2.5">
        <div className={`score-bar-fill ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Badge({ children, variant }: { children: React.ReactNode; variant: "go" | "nogo" | "pivot" | "market" | "confidence" }) {
  const styles: Record<string, string> = {
    go: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    nogo: "bg-red-500/20 text-red-300 border-red-500/30",
    pivot: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    market: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    confidence: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  };
  return (
    <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full border ${styles[variant]}`}>
      {children}
    </span>
  );
}

function CopyButton({ result }: { result: ValidationResult }) {
  const markdown = `# Startup Idea Validation Report

## Problem Clarity: ${result.problemClarityScore}/10
${result.problemClarityExplanation}

## Market Size: ${result.marketSizeSignal}
${result.marketSizeReasoning}

## Competitive Threats
${result.competitiveThreats.map((t) => `- **${t.name}**: ${t.threat}`).join("\n")}

## Fatal Flaws
${result.fatalFlaws.map((f) => `- ${f}`).join("\n")}

## Unfair Advantage
${result.unfairAdvantageCheck}

## Recommendation: ${result.recommendation} (${result.confidenceLevel} confidence)
${result.recommendationReasoning}

## Alternative Pivots
${result.alternativePivots.map((p) => `1. **${p.name}** — ${p.why}`).join("\n")}

## Summary
${result.summary}
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(markdown);
    const btn = document.getElementById("copy-btn");
    if (btn) {
      btn.textContent = "✓ Copied!";
      setTimeout(() => { btn.textContent = "📋 Copy Report"; }, 2000);
    }
  };

  return (
    <button
      id="copy-btn"
      onClick={handleCopy}
      className="px-4 py-2 text-sm rounded-lg border border-slate-600 text-slate-300 hover:text-white hover:border-cyan-500/50 transition-all"
    >
      📋 Copy Report
    </button>
  );
}

function ResultDisplay({ result }: { result: ValidationResult }) {
  const recVariant = result.recommendation === "Go" ? "go" : result.recommendation === "No-Go" ? "nogo" : "pivot";

  return (
    <div className="glass-panel p-6 md:p-8 space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={recVariant}>{result.recommendation}</Badge>
        <Badge variant="confidence">{result.confidenceLevel} Confidence</Badge>
        <Badge variant="market">{result.marketSizeSignal} Market</Badge>
        <div className="ml-auto">
          <CopyButton result={result} />
        </div>
      </div>

      {/* Summary */}
      <div className="border-l-4 border-cyan-500/50 pl-4">
        <p className="text-slate-200 leading-relaxed">{result.summary}</p>
      </div>

      {/* Problem Clarity */}
      <div>
        <ScoreBar score={result.problemClarityScore} label="Problem Clarity" />
        <p className="mt-2 text-sm text-slate-400">{result.problemClarityExplanation}</p>
      </div>

      {/* Market Size */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-2">📊 Market Size</h3>
        <p className="text-sm text-slate-300">{result.marketSizeReasoning}</p>
      </div>

      {/* Competitive Threats */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-3">⚔️ Competitive Threats</h3>
        <div className="space-y-3">
          {result.competitiveThreats.map((t, i) => (
            <div key={i} className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
              <p className="font-medium text-white">{t.name}</p>
              <p className="text-sm text-slate-400 mt-1">{t.threat}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Fatal Flaws */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-3">💀 Fatal Flaws</h3>
        <ul className="space-y-2">
          {result.fatalFlaws.map((f, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="text-red-400 mt-0.5">✗</span>
              <span className="text-slate-300">{f}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Unfair Advantage */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-2">🛡️ Unfair Advantage Check</h3>
        <p className="text-sm text-slate-300">{result.unfairAdvantageCheck}</p>
      </div>

      {/* Recommendation Detail */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-2">🎯 Recommendation</h3>
        <p className="text-sm text-slate-300">{result.recommendationReasoning}</p>
      </div>

      {/* Alternative Pivots */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-3">🔄 Alternative Pivots</h3>
        <div className="grid gap-3 md:grid-cols-3">
          {result.alternativePivots.map((p, i) => (
            <div key={i} className="bg-slate-800/50 rounded-lg p-4 border border-cyan-500/20">
              <p className="font-medium text-cyan-300">{p.name}</p>
              <p className="text-xs text-slate-400 mt-1">{p.why}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ValidatorForm({ samples }: { samples: { idea: string; targetCustomer: string; priceRange: string; channel: string }[] }) {
  const [state, action, pending] = useActionState(validateIdea, {} as ActionState);

  return (
    <div className="space-y-8">
      <form action={action} className="glass-panel p-6 md:p-8 space-y-5">
        <div>
          <label htmlFor="idea" className="block text-sm font-medium text-slate-300 mb-2">
            Describe your startup idea <span className="text-cyan-400">*</span>
          </label>
          <textarea
            id="idea"
            name="idea"
            rows={5}
            required
            minLength={10}
            placeholder="e.g., An AI-powered tool that automatically generates property listing descriptions for real estate agents by analyzing photos and neighborhood data..."
            className="w-full rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all resize-none"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <label htmlFor="targetCustomer" className="block text-sm font-medium text-slate-300 mb-2">
              Target Customer
            </label>
            <input
              id="targetCustomer"
              name="targetCustomer"
              type="text"
              placeholder="e.g., Real estate agents"
              className="w-full rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all"
            />
          </div>
          <div>
            <label htmlFor="priceRange" className="block text-sm font-medium text-slate-300 mb-2">
              Price Range
            </label>
            <input
              id="priceRange"
              name="priceRange"
              type="text"
              placeholder="e.g., $29–$99/mo"
              className="w-full rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all"
            />
          </div>
          <div>
            <label htmlFor="channel" className="block text-sm font-medium text-slate-300 mb-2">
              Channel
            </label>
            <input
              id="channel"
              name="channel"
              type="text"
              placeholder="e.g., LinkedIn, SEO, AppSumo"
              className="w-full rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-500 text-black font-semibold text-sm transition-all cursor-pointer disabled:cursor-not-allowed"
        >
          {pending ? "Analyzing viability..." : "Validate My Idea →"}
        </button>
      </form>

      {state.error && !state.result && (
        <div className="glass-panel p-4 border-red-500/30 text-red-300 text-sm">
          ⚠️ {state.error}
        </div>
      )}

      {state.result && <ResultDisplay result={state.result} />}

      {/* Sample Ideas */}
      {!state.result && (
        <div>
          <p className="text-sm text-slate-500 text-center mb-3">Try a sample idea:</p>
          <div className="grid gap-3 md:grid-cols-3">
            {samples.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  const form = document.querySelector("form") as HTMLFormElement;
                  (form.idea as HTMLTextAreaElement).value = s.idea;
                  (form.targetCustomer as HTMLInputElement).value = s.targetCustomer;
                  (form.priceRange as HTMLInputElement).value = s.priceRange;
                  (form.channel as HTMLInputElement).value = s.channel;
                }}
                className="glass-panel p-4 text-left hover:border-cyan-500/40 transition-all cursor-pointer group"
              >
                <p className="text-sm text-slate-300 group-hover:text-white line-clamp-3">{s.idea}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
