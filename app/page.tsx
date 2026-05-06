import { ValidatorForm } from "./validator-form";

const samples = [
  {
    idea: "A Chrome extension that uses AI to detect passive-aggressive language in work emails and suggests clearer, more direct rewrites before you hit send.",
    targetCustomer: "Remote knowledge workers",
    priceRange: "$5–$10/mo",
    channel: "Chrome Web Store, LinkedIn",
  },
  {
    idea: "An app that connects dog owners with vetted local dog walkers in real-time for on-demand 30-minute walks, with GPS tracking and photo updates.",
    targetCustomer: "Busy urban professionals with dogs",
    priceRange: "$15–$25 per walk",
    channel: "Instagram, neighborhood Facebook groups",
  },
  {
    idea: "A B2B SaaS platform that automatically generates compliance documentation for SOC 2, GDPR, and HIPAA by scanning your codebase and infrastructure config.",
    targetCustomer: "Startup CTOs and compliance teams",
    priceRange: "$99–$499/mo",
    channel: "Dev communities, Y Combinator network",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#070B14] text-slate-100">
      <div className="hero-glow pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-3xl px-6 pt-20 pb-24">
        {/* Hero */}
        <div className="text-center mb-16">
          <p className="mb-4 inline-block rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs tracking-[0.2em] text-cyan-300">
            WATSONBUILDS.AI
          </p>
          <h1 className="text-4xl md:text-5xl font-semibold leading-tight">
            Validate your idea
            <span className="block text-cyan-300">before you quit your day job.</span>
          </h1>
          <p className="mt-5 text-slate-400 max-w-xl mx-auto leading-relaxed">
            Get a brutally honest viability assessment: market size, fatal flaws, competitive threats, and a clear go/no-go signal — powered by AI.
          </p>
        </div>

        {/* Benefits */}
        <div className="grid gap-4 md:grid-cols-3 mb-12">
          {[
            { icon: "🔍", title: "Problem Clarity", desc: "Score how well-defined your problem actually is" },
            { icon: "⚔️", title: "Competitive Reality", desc: "See who will crush you and why" },
            { icon: "🎯", title: "Go / No-Go Signal", desc: "Clear recommendation you can't argue with" },
          ].map((b) => (
            <div key={b.title} className="glass-panel p-5 text-center">
              <div className="text-2xl mb-2">{b.icon}</div>
              <h3 className="font-semibold text-white text-sm mb-1">{b.title}</h3>
              <p className="text-xs text-slate-400">{b.desc}</p>
            </div>
          ))}
        </div>

        {/* Form */}
        <ValidatorForm samples={samples} />

        {/* Footer */}
        <p className="mt-16 text-center text-xs text-slate-600">
          Built by <a href="https://watsonbuilds.ai" className="text-cyan-500/70 hover:text-cyan-400 transition-colors">WatsonBuilds.ai</a> — honest tools for builders.
        </p>
      </div>
    </main>
  );
}
