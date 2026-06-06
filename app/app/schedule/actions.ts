"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/lib/auth";
import {
  cancelScheduledPost,
  getPostingScheduleOrDefault,
  insertScheduledPost,
  listTakenSlots,
  requeueFailedPost,
  upsertPostingSchedule,
} from "@/lib/scheduling";
import { computeNextSlot } from "@/lib/scheduling-slots";
import {
  isValidHHMM,
  isValidIanaTimezone,
  MAX_INTERVAL_HOURS,
  MAX_QUEUE_BODY,
  MAX_TIMES_OF_DAY,
  MIN_INTERVAL_HOURS,
  type PostingScheduleMode,
} from "@/lib/scheduling-shared";

function normalizeTimes(values: string[]): string[] {
  const cleaned = values
    .map((v) => v.trim())
    .filter((v) => isValidHHMM(v))
    .slice(0, MAX_TIMES_OF_DAY);
  return Array.from(new Set(cleaned)).sort((a, b) => a.localeCompare(b));
}

function normalizeDays(values: number[]): number[] {
  const seen = new Set<number>();
  for (const v of values) {
    if (Number.isInteger(v) && v >= 0 && v <= 6) seen.add(v);
  }
  return Array.from(seen).sort((a, b) => a - b);
}

// ---------------- Add to queue --------------------------------------------

export type AddToQueueInput = {
  body: string;
  topic_title?: string | null;
  topic_format?: string | null;
};

export type AddToQueueResult =
  | { ok: true; scheduledAt: string }
  | { ok: false; error: string; noActiveSchedule?: boolean };

export async function addToQueueAction(
  input: AddToQueueInput
): Promise<AddToQueueResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Your session has expired. Please sign in again." };
  }

  const body = (input?.body ?? "").trim();
  if (!body) return { ok: false, error: "The post is empty." };
  if (body.length > MAX_QUEUE_BODY) {
    return {
      ok: false,
      error: `Posts must be ${MAX_QUEUE_BODY.toLocaleString()} characters or fewer.`,
    };
  }

  const schedule = await getPostingScheduleOrDefault(user.id);
  if (!schedule.is_active) {
    return {
      ok: false,
      noActiveSchedule: true,
      error: "Your posting schedule is paused. Activate it to queue posts.",
    };
  }
  if (schedule.days_of_week.length === 0) {
    return {
      ok: false,
      noActiveSchedule: true,
      error: "Pick at least one day of the week in your posting schedule.",
    };
  }

  const taken = await listTakenSlots(user.id);
  const slot = computeNextSlot(schedule, taken, new Date());
  if (!slot) {
    return {
      ok: false,
      error: "No upcoming slots in the next 60 days for this schedule.",
    };
  }

  const insertResult = await insertScheduledPost(user.id, {
    body,
    scheduled_at: slot,
    topic_title: input.topic_title ?? null,
    topic_format: input.topic_format ?? null,
  });

  if (!insertResult.ok) {
    return { ok: false, error: insertResult.error };
  }

  revalidatePath("/app");
  revalidatePath("/app/schedule");

  return { ok: true, scheduledAt: insertResult.post.scheduled_at };
}

// ---------------- Cancel queued -------------------------------------------

export type CancelQueuedResult =
  | { ok: true }
  | { ok: false; error: string };

export async function cancelQueuedAction(id: string): Promise<CancelQueuedResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Your session has expired. Please sign in again." };
  }
  if (!id || typeof id !== "string") {
    return { ok: false, error: "Missing post id." };
  }

  const result = await cancelScheduledPost(user.id, id);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/app");
  revalidatePath("/app/schedule");
  return { ok: true };
}

// ---------------- Re-queue failed -----------------------------------------

export type RequeueResult =
  | { ok: true; scheduledAt: string }
  | { ok: false; error: string };

export async function requeueFailedAction(id: string): Promise<RequeueResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Your session has expired. Please sign in again." };
  }
  if (!id || typeof id !== "string") {
    return { ok: false, error: "Missing post id." };
  }

  const schedule = await getPostingScheduleOrDefault(user.id);
  if (!schedule.is_active) {
    return { ok: false, error: "Your posting schedule is paused." };
  }
  const taken = await listTakenSlots(user.id);
  const slot = computeNextSlot(schedule, taken, new Date());
  if (!slot) {
    return { ok: false, error: "No upcoming slots available." };
  }

  const result = await requeueFailedPost(user.id, { id, scheduled_at: slot });
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/app");
  revalidatePath("/app/schedule");
  return { ok: true, scheduledAt: slot.toISOString() };
}

// ---------------- Update schedule -----------------------------------------

export type UpdateScheduleInput = {
  timezone: string;
  days_of_week: number[];
  mode: PostingScheduleMode;
  times_of_day: string[];
  interval_hours: number;
  interval_start_time: string;
  is_active: boolean;
};

export type UpdateScheduleResult =
  | { ok: true }
  | { ok: false; error: string };

export async function updatePostingScheduleAction(
  input: UpdateScheduleInput
): Promise<UpdateScheduleResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Your session has expired. Please sign in again." };
  }

  const tz = String(input?.timezone ?? "").trim() || "UTC";
  if (!isValidIanaTimezone(tz)) {
    return { ok: false, error: `Unknown timezone: ${tz}` };
  }

  const mode: PostingScheduleMode = input.mode === "interval" ? "interval" : "times";

  const days = normalizeDays(Array.isArray(input.days_of_week) ? input.days_of_week : []);
  if (days.length === 0) {
    return { ok: false, error: "Pick at least one day of the week." };
  }

  const times = normalizeTimes(Array.isArray(input.times_of_day) ? input.times_of_day : []);
  if (mode === "times" && times.length === 0) {
    return { ok: false, error: "Pick at least one time of day." };
  }

  let intervalHours = Number(input.interval_hours);
  if (!Number.isFinite(intervalHours)) intervalHours = 4;
  intervalHours = Math.max(MIN_INTERVAL_HOURS, Math.min(MAX_INTERVAL_HOURS, Math.floor(intervalHours)));

  const intervalStart = String(input.interval_start_time ?? "").trim();
  if (mode === "interval" && !isValidHHMM(intervalStart)) {
    return { ok: false, error: "Pick a valid interval start time (HH:MM)." };
  }

  const result = await upsertPostingSchedule(user.id, {
    timezone: tz,
    days_of_week: days,
    mode,
    times_of_day: times.length > 0 ? times : ["09:00"],
    interval_hours: intervalHours,
    interval_start_time: isValidHHMM(intervalStart) ? intervalStart : "09:00",
    is_active: !!input.is_active,
  });

  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/app");
  revalidatePath("/app/schedule");
  return { ok: true };
}

// ---------------- Preview next slot ---------------------------------------

export type PreviewNextSlotResult = {
  scheduledAt: string | null;
  timezone: string;
};

export async function previewNextSlotAction(): Promise<PreviewNextSlotResult> {
  const user = await getCurrentUser();
  if (!user) return { scheduledAt: null, timezone: "UTC" };

  const schedule = await getPostingScheduleOrDefault(user.id);
  if (!schedule.is_active || schedule.days_of_week.length === 0) {
    return { scheduledAt: null, timezone: schedule.timezone };
  }
  const taken = await listTakenSlots(user.id);
  const slot = computeNextSlot(schedule, taken, new Date());
  return {
    scheduledAt: slot?.toISOString() ?? null,
    timezone: schedule.timezone,
  };
}
