import Link from "next/link";

import { getCurrentUser } from "@/lib/auth";
import { getCreatorProfile } from "@/lib/creator-profile";
import { getLinkedinConnection } from "@/lib/linkedin-connection";
import { countQueuedPosts } from "@/lib/scheduling";

type Step = {
  title: string;
  description: string;
  cta: string;
  href: string;
  done: boolean;
  doneCta?: string;
  doneHref?: string;
};

export default async function AppDashboardPage() {
  const user = await getCurrentUser();
  const [profile, linkedinConnection, queuedCount] = await Promise.all([
    user ? getCreatorProfile(user.id) : Promise.resolve(null),
    user ? getLinkedinConnection(user.id) : Promise.resolve(null),
    user ? countQueuedPosts(user.id) : Promise.resolve(0),
  ]);
  const greetingName = user?.profile?.name?.trim().split(/\s+/)[0] ?? "there";
  const profileComplete =
    !!profile && (profile.description.trim().length > 0 || profile.categories.length > 0);
  const linkedinConnected = !!linkedinConnection;

  const STAT_CARDS = [
    {
      label: "Posts published",
      value: "0",
      trend: linkedinConnected ? "Drafts published from Pulse will count here" : "Connect LinkedIn to start",
    },
    {
      label: "Scheduled posts",
      value: queuedCount.toLocaleString(),
      trend:
        queuedCount > 0
          ? `${queuedCount === 1 ? "Post" : "Posts"} waiting in your queue`
          : "Add a draft from the Schedule tab",
    },
    { label: "Engagement (7d)", value: "—", trend: "We'll surface metrics here" },
    { label: "Followers gained", value: "—", trend: "Sync to begin tracking" },
  ];

  const NEXT_STEPS: Step[] = [
    {
      title: "Connect your LinkedIn",
      description: linkedinConnected
        ? `Linked as ${linkedinConnection?.linkedin_name ?? linkedinConnection?.linkedin_email ?? "your LinkedIn account"}.`
        : "Link your profile so Pulse can publish on your behalf and learn your voice.",
      cta: "Connect",
      href: "/api/linkedin/connect",
      done: linkedinConnected,
      doneCta: "Manage",
      doneHref: "/app/settings/connections",
    },
    {
      title: "Tell us what you write about",
      description:
        "Share a short bio + the categories you want to be known for. We use this to pitch topics.",
      cta: "Set preferences",
      href: "/app/settings/preferences",
      done: profileComplete,
      doneCta: "Update",
      doneHref: "/app/settings/preferences",
    },
    {
      title: "Browse content suggestions",
      description:
        "A live board of LinkedIn topics, formats, and hooks to help you ship the next post.",
      cta: "Open board",
      href: "/app/content",
      done: false,
    },
    {
      title: "Queue your first post",
      description:
        queuedCount > 0
          ? `${queuedCount} ${queuedCount === 1 ? "post is" : "posts are"} waiting to publish.`
          : "Compose a post (or have AI draft one) and let Pulse publish it on schedule.",
      cta: queuedCount > 0 ? "Open schedule" : "Open schedule",
      href: "/app/schedule",
      done: queuedCount > 0,
      doneCta: "Manage queue",
      doneHref: "/app/schedule",
    },
  ];

  return (
    <div className="space-y-10">
      <section>
        <p className="text-[11px] font-mono font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          Workspace · Dashboard
        </p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-[2.5rem]">
            Welcome back,{" "}
            <span className="bg-gradient-to-r from-emerald-200 via-amber-200 to-rose-200 bg-clip-text text-transparent">
              {greetingName}.
            </span>
          </h1>
          <Link
            href="/app/content"
            className="group inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <SparkleSmall />
            <span>Browse content ideas</span>
            <ArrowIcon />
          </Link>
        </div>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400">
          You&apos;re signed in to Pulse. This is your control room — set up your
          LinkedIn engine, monitor what&apos;s shipping, and double down on what works.
        </p>
      </section>

      {!profileComplete && (
        <section
          className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/40 p-6 backdrop-blur-xl"
          aria-labelledby="onboarding-heading"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-emerald-500/40 via-amber-500/30 to-transparent blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -left-20 -bottom-20 h-56 w-56 rounded-full bg-gradient-to-tr from-rose-500/30 to-transparent blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
          <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-100">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-300" />
                </span>
                Smarter drafts
              </div>
              <h2 id="onboarding-heading" className="mt-2 text-xl font-semibold text-white">
                Tell Pulse what you want to write about
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-zinc-300">
                Add a short description and a few categories. Every topic suggestion
                gets sharper the moment you save it.
              </p>
            </div>
            <Link
              href="/app/settings/preferences"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition-all hover:shadow-amber-500/40"
            >
              <span className="relative z-10 inline-flex items-center gap-2">
                Set up preferences
                <ArrowIcon />
              </span>
              <span
                aria-hidden
                className="absolute inset-0 -z-0 bg-gradient-to-r from-amber-500 via-emerald-500 to-emerald-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            </Link>
          </div>
        </section>
      )}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STAT_CARDS.map((card) => (
          <div
            key={card.label}
            className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-zinc-900/40 p-5 backdrop-blur-xl"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
            />
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              {card.label}
            </div>
            <div className="mt-2 text-3xl font-semibold tracking-tight text-white">
              {card.value}
            </div>
            <div className="mt-1 text-xs text-zinc-500">{card.trend}</div>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-white/[0.06] bg-zinc-900/40 p-6 backdrop-blur-xl">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Get started</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Three quick steps to put your LinkedIn growth on autopilot.
            </p>
          </div>
        </div>
        <ol className="grid gap-3 md:grid-cols-3">
          {NEXT_STEPS.map((step, idx) => {
            const done = step.done;
            const ctaHref = done && step.doneHref ? step.doneHref : step.href;
            const ctaLabel = done && step.doneCta ? step.doneCta : step.cta;
            return (
              <li
                key={step.title}
                className={`relative overflow-hidden rounded-xl border p-4 transition-colors ${
                  done
                    ? "border-emerald-400/30 bg-emerald-500/[0.04]"
                    : "border-white/[0.06] bg-zinc-950/40 hover:border-white/[0.1]"
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                      done
                        ? "bg-emerald-500/20 text-emerald-200"
                        : "bg-emerald-500/20 text-emerald-200"
                    }`}
                  >
                    {done ? (
                      <svg
                        className="h-3 w-3"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.5 8.5l3 3 6-7"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <span className={done ? "text-emerald-300/80" : "text-emerald-300/80"}>
                    {done ? "Done" : `Step ${idx + 1}`}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-white">{step.title}</h3>
                <p className="mt-1 text-sm text-zinc-400">{step.description}</p>
                {ctaHref.startsWith("/api/") ? (
                  <a
                    href={ctaHref}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/[0.07]"
                  >
                    {ctaLabel}
                    <ArrowIcon />
                  </a>
                ) : (
                  <Link
                    href={ctaHref}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/[0.07]"
                  >
                    {ctaLabel}
                    <ArrowIcon />
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-zinc-900/40 p-6 backdrop-blur-xl lg:col-span-2">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
          />
          <h2 className="text-lg font-semibold text-white">Recent activity</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Your scheduled and published posts will appear here.
          </p>
          <div className="mt-6 rounded-xl border border-dashed border-white/[0.08] bg-zinc-950/40 p-8 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500/20 to-amber-500/15 text-emerald-200">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 6h16M4 12h10M4 18h7"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <p className="mt-3 text-sm text-zinc-300">No posts yet.</p>
            <p className="mt-1 text-xs text-zinc-500">
              Once your account is connected, drafts and published posts show up here.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-zinc-900/40 p-6 backdrop-blur-xl">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
            />
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Creator profile</h2>
              <Link
                href="/app/settings/preferences"
                className="text-xs font-medium text-emerald-300 hover:text-emerald-200"
              >
                Edit
              </Link>
            </div>
            {profileComplete ? (
              <dl className="mt-4 space-y-3 text-sm">
                {profile?.description && (
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                      About
                    </dt>
                    <dd className="mt-0.5 line-clamp-3 text-zinc-200">
                      {profile.description}
                    </dd>
                  </div>
                )}
                {profile && profile.categories.length > 0 && (
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                      Categories
                    </dt>
                    <dd className="mt-1.5 flex flex-wrap gap-1.5">
                      {profile.categories.map((c) => (
                        <span
                          key={c}
                          className="inline-flex items-center rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-100"
                        >
                          {c}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
                {profile?.target_audience && (
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                      Audience
                    </dt>
                    <dd className="mt-0.5 text-zinc-200">{profile.target_audience}</dd>
                  </div>
                )}
                {profile?.tone && (
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                      Tone
                    </dt>
                    <dd className="mt-0.5 capitalize text-zinc-200">
                      {profile.tone.replace(/-/g, " ")}
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="mt-4 text-sm text-zinc-400">
                You haven&apos;t set up your creator profile yet. Add your description and
                categories so we can suggest the right topics.
              </p>
            )}
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-zinc-900/40 p-6 backdrop-blur-xl">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
            />
            <h2 className="text-lg font-semibold text-white">Account</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                  Email
                </dt>
                <dd className="mt-0.5 text-white">{user?.email}</dd>
              </div>
              {user?.profile?.name && (
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                    Name
                  </dt>
                  <dd className="mt-0.5 text-white">{user.profile.name}</dd>
                </div>
              )}
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                  Member since
                </dt>
                <dd className="mt-0.5 text-white">
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : "—"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}

function ArrowIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 8h10m0 0L9 4m4 4l-4 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SparkleSmall() {
  return (
    <svg className="h-3.5 w-3.5 text-emerald-300" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 1.5l1.5 3.5 3.5 1.5-3.5 1.5L8 11.5 6.5 8 3 6.5 6.5 5 8 1.5z" />
    </svg>
  );
}
