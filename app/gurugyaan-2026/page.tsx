"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function GuruGyaanPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white">
      {/* Background decoration */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-120px] top-[-120px] h-[300px] w-[300px] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute bottom-[-150px] right-[-100px] h-[350px] w-[350px] rounded-full bg-purple-500/20 blur-3xl" />
      </div>

      <section className="relative mx-auto flex min-h-screen max-w-6xl items-center px-6 py-16">
        <div className="grid w-full gap-12 lg:grid-cols-2 lg:items-center">
          {/* Left */}
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-indigo-200 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              CampusLoop Presents
            </div>

            <h1 className="text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">
              Guru
              <span className="text-indigo-400">Gyaan</span>
              <br />
              <span className="text-white">2026</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
              Test your knowledge, challenge yourself, and celebrate the
              spirit of learning with the GuruGyaan 2026 Quiz.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
                <p className="text-xs text-slate-400">Event</p>
                <p className="font-semibold">GuruGyaan 2026</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
                <p className="text-xs text-slate-400">Platform</p>
                <p className="font-semibold">CampusLoop</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
                <p className="text-xs text-slate-400">Mode</p>
                <p className="font-semibold">Online Quiz</p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/gurugyaan-2026/register"
                className="rounded-xl bg-indigo-500 px-7 py-3.5 font-semibold shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400"
              >
                Register Now →
              </Link>

              <Link
                href="/gurugyaan-2026/quiz"
                className="rounded-xl border border-white/15 bg-white/5 px-7 py-3.5 font-semibold backdrop-blur transition hover:bg-white/10"
              >
                Start Quiz
              </Link>
            </div>
          </div>

          {/* Right card */}
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-indigo-500/10 blur-2xl" />

            <div className="relative rounded-[2rem] border border-white/10 bg-white/[0.07] p-8 shadow-2xl backdrop-blur-xl">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Knowledge Challenge</p>
                  <h2 className="mt-1 text-2xl font-bold">
                    Are You Ready?
                  </h2>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/20 text-2xl">
                  🧠
                </div>
              </div>

              <div className="space-y-4">
                <Feature
                  icon="⏱️"
                  title="Timed Quiz"
                  description="Answer questions within the given time."
                />

                <Feature
                  icon="📊"
                  title="Instant Results"
                  description="Get your score after submitting the quiz."
                />

                <Feature
                  icon="🏆"
                  title="Leaderboard"
                  description="See how you performed against other participants."
                />

                <Feature
                  icon="🎓"
                  title="Certificate"
                  description="Eligible participants can receive certification."
                />
              </div>

              <div className="mt-8 rounded-2xl border border-indigo-400/20 bg-indigo-500/10 p-5">
                <p className="text-sm text-indigo-200">
                  Powered by
                </p>
                <p className="mt-1 text-xl font-bold">
                  CampusLoop
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Learn • Build • Connect • Grow
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {mounted && (
        <div className="fixed bottom-4 right-4 rounded-full border border-white/10 bg-black/30 px-3 py-1.5 text-xs text-slate-500 backdrop-blur">
          GuruGyaan 2026
        </div>
      )}
    </main>
  );
}

function Feature({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4 rounded-2xl border border-white/5 bg-black/10 p-4 transition hover:border-white/10 hover:bg-white/5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xl">
        {icon}
      </div>

      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}