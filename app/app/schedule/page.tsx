import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { getLinkedinConnection } from "@/lib/linkedin-connection";
import {
  getPostingScheduleOrDefault,
  listScheduledPosts,
  listTakenSlots,
} from "@/lib/scheduling";
import { computeNextSlot } from "@/lib/scheduling-slots";

import Composer from "./_components/composer";
import QueueBoard from "./_components/queue-board";
import ScheduleConfigForm from "./_components/schedule-config-form";

export const metadata = {
  title: "Schedule — Pulse",
};

export default async function SchedulePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in?next=/app/schedule");
  }

  const [schedule, queued, history, linkedinConnection] = await Promise.all([
    getPostingScheduleOrDefault(user.id),
    listScheduledPosts(user.id, {
      statuses: ["queued", "publishing"],
      limit: 100,
      order: "asc",
    }),
    listScheduledPosts(user.id, {
      statuses: ["published", "failed", "cancelled"],
      limit: 20,
      order: "desc",
    }),
    getLinkedinConnection(user.id),
  ]);

  const taken = await listTakenSlots(user.id);
  const previewSlot =
    schedule.is_active && schedule.days_of_week.length > 0
      ? computeNextSlot(schedule, taken, new Date())
      : null;

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3">
        <p className="text-[11px] font-mono font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          Create · Schedule
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-[2.5rem]">
              Queue posts. Ship on autopilot.
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400">
              Compose a post (or have GPT-5.4 draft one), drop it in the queue,
              and Pulse will publish it to LinkedIn at the next configured slot.
            </p>
          </div>

          {!linkedinConnection && (
            <a
              href="/api/linkedin/connect"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-sm font-medium text-emerald-100 transition-colors hover:bg-emerald-500/20 sm:self-auto"
            >
              <LinkedInIcon />
              <span>Connect LinkedIn to publish</span>
            </a>
          )}
        </div>
      </header>

      <Composer
        hasLinkedinConnection={!!linkedinConnection}
        scheduleActive={schedule.is_active && schedule.days_of_week.length > 0}
        timezone={schedule.timezone}
        previewSlot={previewSlot ? previewSlot.toISOString() : null}
      />

      <section className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 space-y-6">
          <QueueBoard
            initialQueued={queued}
            initialHistory={history}
            timezone={schedule.timezone}
          />
        </div>

        <div className="lg:col-span-2">
          <ScheduleConfigForm initial={schedule} />
        </div>
      </section>

      {!linkedinConnection && (
        <div className="rounded-2xl border border-amber-400/20 bg-amber-500/[0.04] p-5 text-sm text-amber-100">
          <div className="font-semibold">LinkedIn isn&apos;t connected.</div>
          <p className="mt-1 text-amber-100/80">
            You can still queue drafts, but they won&apos;t publish until you connect
            your LinkedIn account.
          </p>
          <Link
            href="/app/settings/connections"
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber-300/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-500/20"
          >
            Manage connections
          </Link>
        </div>
      )}
    </div>
  );
}

function LinkedInIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v11H3v-11zM10 9.5h3.84v1.5h.05c.54-1 1.85-2.06 3.81-2.06 4.07 0 4.82 2.68 4.82 6.16V20.5h-4v-4.7c0-1.12-.02-2.56-1.56-2.56-1.57 0-1.81 1.22-1.81 2.48V20.5h-4v-11z" />
    </svg>
  );
}
