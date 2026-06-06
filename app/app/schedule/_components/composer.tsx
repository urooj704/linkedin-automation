"use client";

import { useRef, useState, useTransition } from "react";

import {
  draftPostAction,
  loadTopicsAction,
  publishPostAction,
} from "@/app/app/content/actions";
import type { TopicSuggestion } from "@/lib/creator-profile-shared";
import { MAX_QUEUE_BODY } from "@/lib/scheduling-shared";

import {
  addToQueueAction,
  previewNextSlotAction,
  type AddToQueueResult,
} from "../actions";

const FORMAT_LABELS: Record<string, string> = {
  story: "Story",
  "tactical-list": "Tactical list",
  "contrarian-take": "Contrarian take",
  "case-study": "Case study",
  framework: "Framework",
  "data-drop": "Data drop",
};

type ComposerProps = {
  hasLinkedinConnection: boolean;
  scheduleActive: boolean;
  timezone: string;
  previewSlot: string | null;
};

type FeedbackState =
  | { kind: "idle" }
  | { kind: "queued"; scheduledAt: string }
  | { kind: "published"; postUrn?: string }
  | {
      kind: "error";
      message: string;
      needsReconnect?: boolean;
      notConnected?: boolean;
      noActiveSchedule?: boolean;
    };

function formatSlot(iso: string, timezone: string): string {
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

export default function Composer({
  hasLinkedinConnection,
  scheduleActive,
  timezone,
  previewSlot,
}: ComposerProps) {
  const [body, setBody] = useState("");
  const [feedback, setFeedback] = useState<FeedbackState>({ kind: "idle" });

  const [topics, setTopics] = useState<TopicSuggestion[]>([]);
  const [showTopics, setShowTopics] = useState(false);
  const [topicsError, setTopicsError] = useState<string | null>(null);
  const [activeTopic, setActiveTopic] = useState<TopicSuggestion | null>(null);

  const [topicsPending, startTopics] = useTransition();
  const [draftPending, startDraft] = useTransition();
  const [queuePending, startQueue] = useTransition();
  const [publishPending, startPublish] = useTransition();

  const [livePreviewSlot, setLivePreviewSlot] = useState<string | null>(previewSlot);
  const [livePreviewTz, setLivePreviewTz] = useState<string>(timezone);
  // Mirror props in state so that a server re-render (e.g. after a queue
  // operation) overrides any stale optimistic preview values. We adjust the
  // state during render instead of in an effect — see
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  const [lastSeenSlot, setLastSeenSlot] = useState(previewSlot);
  const [lastSeenTz, setLastSeenTz] = useState(timezone);
  if (previewSlot !== lastSeenSlot || timezone !== lastSeenTz) {
    setLastSeenSlot(previewSlot);
    setLastSeenTz(timezone);
    setLivePreviewSlot(previewSlot);
    setLivePreviewTz(timezone);
  }

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Refresh the slot preview after queueing so the user sees the next free
  // slot for their *next* draft.
  function refreshSlotPreview() {
    previewNextSlotAction()
      .then((res) => {
        setLivePreviewSlot(res.scheduledAt);
        setLivePreviewTz(res.timezone || timezone);
      })
      .catch(() => {});
  }

  function handleLoadTopics() {
    setTopicsError(null);
    setShowTopics(true);
    startTopics(async () => {
      const result = await loadTopicsAction();
      if (result.error) {
        setTopicsError(result.error);
        setTopics([]);
        return;
      }
      setTopics(result.topics ?? []);
    });
  }

  function handlePickTopic(topic: TopicSuggestion) {
    setActiveTopic(topic);
    setFeedback({ kind: "idle" });
    startDraft(async () => {
      const result = await draftPostAction(topic);
      if (result.error) {
        setFeedback({ kind: "error", message: result.error });
        return;
      }
      setBody(result.body);
      setShowTopics(false);
      requestAnimationFrame(() => {
        textareaRef.current?.focus();
        textareaRef.current?.setSelectionRange(0, 0);
      });
    });
  }

  function handleClearAi() {
    setActiveTopic(null);
    setShowTopics(false);
    setTopics([]);
    setTopicsError(null);
  }

  function handleAddToQueue() {
    if (!body.trim()) return;
    setFeedback({ kind: "idle" });
    startQueue(async () => {
      const result: AddToQueueResult = await addToQueueAction({
        body,
        topic_title: activeTopic?.title ?? null,
        topic_format: activeTopic?.format ?? null,
      });
      if (!result.ok) {
        setFeedback({
          kind: "error",
          message: result.error,
          noActiveSchedule: result.noActiveSchedule,
        });
        return;
      }
      setFeedback({ kind: "queued", scheduledAt: result.scheduledAt });
      setBody("");
      setActiveTopic(null);
      refreshSlotPreview();
    });
  }

  function handlePublishNow() {
    if (!body.trim()) return;
    setFeedback({ kind: "idle" });
    startPublish(async () => {
      const result = await publishPostAction({ body });
      if (!result.ok) {
        setFeedback({
          kind: "error",
          message: result.error ?? "Could not publish to LinkedIn.",
          needsReconnect: result.needsReconnect,
          notConnected: result.notConnected,
        });
        return;
      }
      setFeedback({ kind: "published", postUrn: result.postUrn });
      setBody("");
      setActiveTopic(null);
    });
  }

  const charCount = body.length;
  const overLimit = charCount > MAX_QUEUE_BODY;
  const busy = queuePending || publishPending || draftPending;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-zinc-900/40 p-6 backdrop-blur-xl">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-violet-500/30 via-fuchsia-500/20 to-transparent blur-3xl"
      />
      <div className="relative flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono font-medium uppercase tracking-[0.2em] text-violet-300/80">
              Compose
            </div>
            <h2 className="mt-1 text-xl font-semibold text-white">Write a new post</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Type your own or have GPT-5.4 draft it from a fresh topic.
            </p>
          </div>

          <NextSlotPill
            scheduledAt={livePreviewSlot}
            timezone={livePreviewTz}
            scheduleActive={scheduleActive}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadTopics}
            disabled={topicsPending || draftPending}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {topicsPending ? <Spinner /> : <SparkleIcon />}
            <span>{topicsPending ? "Generating ideas…" : "Suggest topics"}</span>
          </button>

          {activeTopic && (
            <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 text-[11px] text-violet-100">
              <span className="truncate">
                {FORMAT_LABELS[activeTopic.format] ?? "Topic"} · {activeTopic.title}
              </span>
              <button
                type="button"
                onClick={handleClearAi}
                className="-mr-0.5 rounded-full p-0.5 text-violet-200/70 transition-colors hover:bg-white/10 hover:text-violet-50"
                aria-label="Clear topic"
              >
                <CloseIcon className="h-2.5 w-2.5" />
              </button>
            </span>
          )}
        </div>

        {showTopics && (
          <div className="rounded-2xl border border-white/[0.06] bg-zinc-950/40 p-4">
            {topicsError ? (
              <p className="text-xs text-rose-200">{topicsError}</p>
            ) : topicsPending && topics.length === 0 ? (
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Spinner />
                <span>Generating fresh ideas…</span>
              </div>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {topics.map((t, idx) => (
                  <li key={`${t.title}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => handlePickTopic(t)}
                      disabled={draftPending}
                      className="group relative flex w-full flex-col gap-1 rounded-xl border border-white/[0.08] bg-zinc-900/40 p-3 text-left text-xs transition-all hover:border-white/[0.16] hover:bg-zinc-900/70 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span className="inline-flex w-fit items-center rounded-full border border-violet-400/20 bg-violet-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-violet-200">
                        {FORMAT_LABELS[t.format] ?? "Post"}
                      </span>
                      <span className="text-sm font-medium text-white">{t.title}</span>
                      {t.angle && <span className="text-zinc-400">{t.angle}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {draftPending && (
              <div className="mt-3 flex items-center gap-2 text-xs text-zinc-400">
                <Spinner />
                <span>Writing your post with GPT-5.4…</span>
              </div>
            )}
          </div>
        )}

        <label className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Post body
            </span>
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.2em] ${
                overLimit ? "text-rose-300" : "text-zinc-500"
              }`}
            >
              {charCount.toLocaleString()} / {MAX_QUEUE_BODY.toLocaleString()}
            </span>
          </div>
          <textarea
            ref={textareaRef}
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              if (
                feedback.kind === "queued" ||
                feedback.kind === "published" ||
                feedback.kind === "error"
              ) {
                setFeedback({ kind: "idle" });
              }
            }}
            disabled={draftPending && !body}
            placeholder="Share something useful with your audience…"
            rows={10}
            className="min-h-[220px] resize-y rounded-xl border border-white/[0.08] bg-zinc-950/60 px-4 py-3 text-sm leading-relaxed text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus:border-violet-400/40 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </label>

        {feedback.kind === "queued" && (
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
            <div className="font-medium">Added to the queue.</div>
            <div className="mt-0.5 text-xs text-emerald-200/80">
              Will publish on {formatSlot(feedback.scheduledAt, livePreviewTz)}.
            </div>
          </div>
        )}

        {feedback.kind === "published" && (
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
            <div className="font-medium">Published to LinkedIn.</div>
            {feedback.postUrn && (
              <div className="mt-0.5 break-all text-xs text-emerald-200/80">
                {feedback.postUrn}
              </div>
            )}
          </div>
        )}

        {feedback.kind === "error" && (
          <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            <div>{feedback.message}</div>
            {(feedback.needsReconnect || feedback.notConnected) && (
              <a
                href="/api/linkedin/connect"
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-rose-300/30 bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-100 transition-colors hover:bg-rose-500/25"
              >
                {feedback.notConnected ? "Connect LinkedIn" : "Reconnect LinkedIn"}
              </a>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/[0.06] pt-4">
          <button
            type="button"
            onClick={handleAddToQueue}
            disabled={busy || !body.trim() || overLimit || !scheduleActive}
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2 text-sm font-semibold text-zinc-100 transition-colors hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-60"
            title={!scheduleActive ? "Activate your posting schedule first" : undefined}
          >
            {queuePending ? <Spinner /> : <CalendarIcon />}
            <span>Add to queue</span>
          </button>

          {hasLinkedinConnection ? (
            <button
              type="button"
              onClick={handlePublishNow}
              disabled={busy || !body.trim() || overLimit}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-500/30 transition-all hover:shadow-fuchsia-500/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="relative z-10 inline-flex items-center gap-2">
                {publishPending ? <Spinner /> : <LinkedInIcon />}
                <span>Publish now</span>
              </span>
              <span
                aria-hidden
                className="absolute inset-0 -z-0 bg-gradient-to-r from-fuchsia-500 via-violet-500 to-violet-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            </button>
          ) : (
            <a
              href="/api/linkedin/connect"
              className="inline-flex items-center gap-2 rounded-xl border border-violet-400/30 bg-violet-500/15 px-4 py-2 text-sm font-semibold text-violet-100 transition-colors hover:bg-violet-500/25"
            >
              <LinkedInIcon />
              <span>Connect LinkedIn</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function NextSlotPill({
  scheduledAt,
  timezone,
  scheduleActive,
}: {
  scheduledAt: string | null;
  timezone: string;
  scheduleActive: boolean;
}) {
  if (!scheduleActive) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-100">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
        Schedule paused
      </span>
    );
  }
  if (!scheduledAt) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-400/20 bg-zinc-500/10 px-2.5 py-1 text-[11px] text-zinc-200">
        Next slot: —
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 text-[11px] text-violet-100">
      <CalendarSmallIcon />
      Next slot: {formatSlot(scheduledAt, timezone)}
    </span>
  );
}

function SparkleIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 1.5l1.5 3.5 3.5 1.5-3.5 1.5L8 11.5 6.5 8 3 6.5 6.5 5 8 1.5z" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
      <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className ?? "h-3 w-3"} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M6 18L18 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function CalendarSmallIcon() {
  return (
    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.5 9.5h17" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v11H3v-11zM10 9.5h3.84v1.5h.05c.54-1 1.85-2.06 3.81-2.06 4.07 0 4.82 2.68 4.82 6.16V20.5h-4v-4.7c0-1.12-.02-2.56-1.56-2.56-1.57 0-1.81 1.22-1.81 2.48V20.5h-4v-11z" />
    </svg>
  );
}
