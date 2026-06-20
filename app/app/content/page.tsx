import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { getCreatorProfile } from "@/lib/creator-profile";
import { getLinkedinConnection } from "@/lib/linkedin-connection";

import ContentBoard from "./content-board";
import { pickTopics } from "./sample-topics";

export const metadata = {
  title: "Content suggestions — Pulse",
};

export default async function ContentSuggestionsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in?next=/app/content");
  }

  const [profile, linkedinConnection] = await Promise.all([
    getCreatorProfile(user.id),
    getLinkedinConnection(user.id),
  ]);
  const hasProfile =
    !!profile && (profile.description.trim().length > 0 || profile.categories.length > 0);

  const initialSeed = hashSeed(user.id);
  const initialTopics = pickTopics(initialSeed, 6);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3">
        <p className="text-[11px] font-mono font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          Create · Content suggestions
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-[2.5rem]">
              Pick a post to write next.
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400">
              A rotating board of LinkedIn topics, formats, and hooks. Hit
              <span className="mx-1 font-medium text-zinc-200">Load new set</span>
              for AI-generated ideas, then click
              <span className="mx-1 font-medium text-zinc-200">Draft post</span>
              on a card to have GPT-5.4 write it.
            </p>
          </div>

          {!hasProfile && (
            <Link
              href="/app/settings/preferences"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-sm font-medium text-emerald-100 transition-colors hover:bg-emerald-500/20 sm:self-auto"
            >
              <SparkleSmall />
              <span>Tune to your voice in Preferences</span>
            </Link>
          )}
        </div>
      </header>

      <ContentBoard
        initialTopics={initialTopics}
        hasLinkedinConnection={!!linkedinConnection}
      />
    </div>
  );
}

function SparkleSmall() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 1.5l1.5 3.5 3.5 1.5-3.5 1.5L8 11.5 6.5 8 3 6.5 6.5 5 8 1.5z" />
    </svg>
  );
}

function hashSeed(value: string): number {
  let hash = 2166136261 >>> 0;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash || 1;
}
