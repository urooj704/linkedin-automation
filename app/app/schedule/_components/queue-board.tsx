"use client";

import { useState, useTransition } from "react";

import type { ScheduledPost } from "@/lib/scheduling-shared";

import { cancelQueuedAction, requeueFailedAction } from "../actions";

type QueueBoardProps = {
  initialQueued: ScheduledPost[];
  initialHistory: ScheduledPost[];
  timezone: string;
};

const STATUS_LABELS: Record<string, string> = {
  queued: "Queued",
  publishing: "Publishing",
  published: "Published",
  failed: "Failed",
  cancelled: "Cancelled",
};

const STATUS_STYLES: Record<string, string> = {
  queued: "border-violet-400/30 bg-violet-500/10 text-violet-100",
  publishing: "border-cyan-400/30 bg-cyan-500/10 text-cyan-100",
  published: "border-emerald-400/30 bg-emerald-500/10 text-emerald-100",
  failed: "border-rose-400/30 bg-rose-500/10 text-rose-100",
  cancelled: "border-zinc-400/20 bg-zinc-500/10 text-zinc-300",
};

function formatScheduled(iso: string, timezone: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      timeZone: timezone,
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toLocaleString();
  }
}

export default function QueueBoard({
  initialQueued,
  initialHistory,
  timezone,
}: QueueBoardProps) {
  const [queued, setQueued] = useState<ScheduledPost[]>(initialQueued);
  const [history, setHistory] = useState<ScheduledPost[]>(initialHistory);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function handleCancel(id: string) {
    setError(null);
    setPendingId(id);
    const previous = queued;
    setQueued((prev) => prev.filter((p) => p.id !== id));
    startTransition(async () => {
      const result = await cancelQueuedAction(id);
      setPendingId(null);
      if (!result.ok) {
        setQueued(previous);
        setError(result.error);
      }
    });
  }

  function handleRequeue(id: string) {
    setError(null);
    setPendingId(id);
    const previousHistory = history;
    startTransition(async () => {
      const result = await requeueFailedAction(id);
      setPendingId(null);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const post = previousHistory.find((p) => p.id === id);
      setHistory((prev) => prev.filter((p) => p.id !== id));
      if (post) {
        const requeued: ScheduledPost = {
          ...post,
          status: "queued",
          scheduled_at: result.scheduledAt,
          error_message: null,
          attempts: 0,
        };
        setQueued((prev) =>
          [...prev, requeued].sort(
            (a, b) =>
              new Date(a.scheduled_at).getTime() -
              new Date(b.scheduled_at).getTime()
          )
        );
      }
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-white/[0.06] bg-zinc-900/40 p-6 backdrop-blur-xl">
        <header className="flex items-baseline justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono font-medium uppercase tracking-[0.2em] text-violet-300/80">
              Queue
            </div>
            <h2 className="mt-1 text-lg font-semibold text-white">
              Upcoming posts
              <span className="ml-2 text-sm font-normal text-zinc-500">
                ({queued.length})
              </span>
            </h2>
          </div>
        </header>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-100">
            {error}
          </div>
        )}

        {queued.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-white/[0.08] bg-zinc-950/40 p-8 text-center text-sm text-zinc-400">
            No queued posts yet. Compose one above and hit{" "}
            <span className="text-zinc-200">Add to queue</span>.
          </div>
        ) : (
          <ol className="mt-5 space-y-3">
            {queued.map((post) => (
              <li
                key={post.id}
                className="group relative overflow-hidden rounded-xl border border-white/[0.06] bg-zinc-950/40 p-4 transition-colors hover:border-white/10"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill status={post.status} />
                      <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                        {formatScheduled(post.scheduled_at, timezone)}
                      </span>
                    </div>
                    {post.topic_title && (
                      <div className="mt-1 truncate text-[11px] text-zinc-500">
                        Topic: {post.topic_title}
                      </div>
                    )}
                    <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-zinc-200">
                      {post.body}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCancel(post.id)}
                    disabled={pendingId === post.id || post.status === "publishing"}
                    className="shrink-0 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
                    title={
                      post.status === "publishing"
                        ? "Already being published"
                        : "Cancel"
                    }
                  >
                    Cancel
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="rounded-2xl border border-white/[0.06] bg-zinc-900/40 p-6 backdrop-blur-xl">
        <header className="flex items-baseline justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono font-medium uppercase tracking-[0.2em] text-violet-300/80">
              History
            </div>
            <h2 className="mt-1 text-lg font-semibold text-white">Recent activity</h2>
          </div>
        </header>

        {history.length === 0 ? (
          <p className="mt-5 text-sm text-zinc-400">
            Published, failed, and cancelled posts will show up here.
          </p>
        ) : (
          <ol className="mt-5 space-y-3">
            {history.map((post) => (
              <li
                key={post.id}
                className="rounded-xl border border-white/[0.06] bg-zinc-950/40 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill status={post.status} />
                      <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                        {post.published_at
                          ? formatScheduled(post.published_at, timezone)
                          : formatScheduled(post.scheduled_at, timezone)}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-zinc-200">
                      {post.body}
                    </p>
                    {post.error_message && (
                      <p className="mt-2 line-clamp-2 text-xs text-rose-200/90">
                        {post.error_message}
                      </p>
                    )}
                    {post.post_urn && (
                      <p className="mt-1 break-all font-mono text-[10px] text-emerald-200/70">
                        {post.post_urn}
                      </p>
                    )}
                  </div>
                  {post.status === "failed" && (
                    <button
                      type="button"
                      onClick={() => handleRequeue(post.id)}
                      disabled={pendingId === post.id}
                      className="shrink-0 rounded-lg border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 text-[11px] font-medium text-violet-100 transition-colors hover:bg-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Re-queue
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const cls = STATUS_STYLES[status] ?? STATUS_STYLES.queued;
  const label = STATUS_LABELS[status] ?? status;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${cls}`}
    >
      {label}
    </span>
  );
}
