import SectionHeader from "./SectionHeader";

export default function AIShowcase() {
  return (
    <section id="showcase" className="relative py-24 sm:py-32 scroll-mt-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <SectionHeader
          eyebrow="AI Studio"
          title={
            <>
              Watch a single thought become{" "}
              <span className="gradient-text">a high-performing post.</span>
            </>
          }
          description="Drop in a rough idea, a transcript, or even a half-finished sentence. Pulse turns it into a polished, on-brand LinkedIn post — instantly."
        />

        <div className="mt-16 grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
          {/* Input side */}
          <div className="card-glow relative rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-white/[0.01] p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
                  <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                    <path
                      d="M8 1v14M1 8h14"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="text-xs font-medium uppercase tracking-wider text-slate-300">
                  Input · Rough idea
                </span>
              </div>
              <span className="text-[10px] text-slate-500">42 words</span>
            </div>

            <div className="mt-5 rounded-xl border border-white/5 bg-slate-950/60 p-5 font-mono text-sm leading-relaxed text-slate-300">
              <p>
                <span className="text-slate-500">{">"}</span> Spent yesterday with
                a CFO who finally cancelled their{" "}
                <span className="rounded bg-emerald-500/15 px-1 text-emerald-300">$84k/yr</span>{" "}
                analytics tool because we did the same job in a Notion doc + 3
                Loom videos. Want to write about why most B2B tools are bloated.
                Make it sting a little.
              </p>
              <span className="ml-1 inline-block h-4 w-1.5 translate-y-0.5 animate-blink bg-emerald-400" />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {[
                "Tone: Direct",
                "Length: Medium",
                "Goal: Inbound leads",
                "Hook: Bold claim",
              ].map((c) => (
                <span
                  key={c}
                  className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300"
                >
                  {c}
                </span>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-5">
              <span className="text-[11px] text-slate-500">
                Pulse will analyze 5M+ posts to find the best angle
              </span>
              <button className="btn-shine inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 px-3 py-1.5 text-[11px] font-semibold text-white shadow-md shadow-emerald-500/30">
                ✨ Generate
              </button>
            </div>
          </div>

          {/* Arrow / connector (desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 hidden h-px w-32 -translate-x-1/2 -translate-y-1/2 lg:block"
          >
            <span className="block h-full w-full bg-gradient-to-r from-emerald-500/0 via-emerald-400/60 to-amber-500/0" />
          </div>

          {/* Output side */}
          <div className="card-glow relative rounded-2xl border border-white/10 bg-gradient-to-b from-emerald-500/[0.04] to-amber-500/[0.02] p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-300">
                  <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                    <path
                      d="M3 8.5l3 3 7-7"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="text-xs font-medium uppercase tracking-wider text-slate-300">
                  Output · Ready to publish
                </span>
              </div>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                94% voice match
              </span>
            </div>

            <div className="mt-5 rounded-xl border border-white/5 bg-slate-950/60 p-5 text-sm leading-relaxed text-slate-100">
              <p className="font-semibold text-white">
                Yesterday a CFO told me he just cancelled an $84,000/year
                analytics contract.
              </p>
              <p className="mt-3 text-slate-300">
                What replaced it? A Notion doc and 3 Loom videos.
              </p>
              <p className="mt-3 text-slate-300">
                Most B2B software isn&apos;t solving problems anymore. It&apos;s
                solving the founder&apos;s need to look serious.
              </p>
              <p className="mt-3 text-slate-300">
                The unsexy truth: your team probably doesn&apos;t need a new tool.
                They need 30 minutes of clarity from you.
              </p>
              <p className="mt-3 text-slate-300">Three questions to ask before any new contract:</p>
              <p className="mt-3 text-slate-300">
                1. What workflow does this replace?
                <br />
                2. Who on my team has actually used it for 30 days?
                <br />
                3. Could a $20 doc do 80% of the job?
              </p>
              <p className="mt-3 text-slate-300">
                Be honest. Most of the time, the answer is yes.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              {[
                { label: "Predicted reach", value: "14.2k" },
                { label: "Est. engagement", value: "9.8%" },
                { label: "Hook score", value: "A+" },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-white/5 bg-slate-900/60 px-3 py-2"
                >
                  <div className="text-base font-semibold text-white">
                    {m.value}
                  </div>
                  <div className="text-[10px] text-slate-400">{m.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-slate-200">
                Regenerate
              </button>
              <button className="rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 px-3 py-1.5 text-[11px] font-semibold text-white shadow-md shadow-emerald-500/30">
                Schedule for Tuesday
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
