import { getSupabaseAdmin } from "../supabaseAdmin";
import { randomUUID } from "node:crypto";

const lockName = "rss-ingest";
const defaultLockTtlMs = 15 * 60 * 1000;
const duplicateKeyErrorCode = "23505";

type IngestLockRow = {
  name: string;
  owner_id: string;
  locked_at: string;
  expires_at: string;
};

type AcquiredIngestLock = {
  name: string;
  ownerId: string;
  lockedAt: string;
  expiresAt: string;
  release: () => Promise<void>;
};

export type IngestLockAttempt =
  | {
      acquired: true;
      lock: AcquiredIngestLock;
    }
  | {
      acquired: false;
      message: string;
      lockedAt?: string;
      expiresAt?: string;
    };

export async function acquireIngestLock(ttlMs = defaultLockTtlMs): Promise<IngestLockAttempt> {
  const supabase = getSupabaseAdmin();
  const now = new Date();
  const nowIso = now.toISOString();
  const ownerId = randomUUID();
  const expiresAt = new Date(now.getTime() + ttlMs).toISOString();

  const { error: cleanupError } = await supabase
    .from("ingest_locks")
    .delete()
    .eq("name", lockName)
    .lte("expires_at", nowIso);

  if (cleanupError) {
    throw new Error(`Ingest lock cleanup failed: ${cleanupError.message}`);
  }

  const { data, error } = await supabase
    .from("ingest_locks")
    .insert({
      name: lockName,
      owner_id: ownerId,
      locked_at: nowIso,
      expires_at: expiresAt,
    })
    .select("name,owner_id,locked_at,expires_at")
    .single();

  if (!error && data) {
    const lockRow = data as IngestLockRow;

    return {
      acquired: true,
      lock: {
        name: lockRow.name,
        ownerId: lockRow.owner_id,
        lockedAt: lockRow.locked_at,
        expiresAt: lockRow.expires_at,
        release: () => releaseIngestLock(lockRow.owner_id),
      },
    };
  }

  if (error?.code === duplicateKeyErrorCode) {
    const currentLock = await getCurrentIngestLock();

    return {
      acquired: false,
      message: "RSS ingestion is already running. Try again after the current run finishes.",
      lockedAt: currentLock?.locked_at,
      expiresAt: currentLock?.expires_at,
    };
  }

  throw new Error(`Ingest lock acquisition failed: ${error?.message ?? "Unknown lock error"}`);
}

async function getCurrentIngestLock(): Promise<IngestLockRow | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("ingest_locks")
    .select("name,owner_id,locked_at,expires_at")
    .eq("name", lockName)
    .maybeSingle();

  if (error) {
    throw new Error(`Ingest lock lookup failed: ${error.message}`);
  }

  return (data as IngestLockRow | null) ?? null;
}

async function releaseIngestLock(ownerId: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("ingest_locks").delete().eq("name", lockName).eq("owner_id", ownerId);

  if (error) {
    console.error("rss.ingest.lock_release_error", { error: error.message });
  }
}
