// Helpers for bin_lookup_cache / purge_stale_bin_lookup_cache: these exist in
// migrations but aren't reflected in the auto-generated types.ts — that file
// gets resynced from Lovable Cloud's own schema snapshot and silently
// discards any hand-edit that doesn't match it yet (confirmed: an earlier
// hand-edit here was reverted mid-session). Isolating the resulting
// `as any` escape hatch to this one file, behind a typed return, keeps it
// from spreading into route code while callers still get full type safety.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

export interface BinLookupCacheRow {
  bin: string;
  status: number;
  body: unknown;
  created_at: string;
}

type AdminClient = SupabaseClient<Database>;

export async function readBinLookupCache(
  admin: AdminClient,
  bin: string,
): Promise<BinLookupCacheRow | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- bin_lookup_cache isn't in the generated Database type, see file header
  const { data } = await (admin.from as any)("bin_lookup_cache")
    .select("status, body, created_at")
    .eq("bin", bin)
    .maybeSingle();
  return (data as BinLookupCacheRow | null) ?? null;
}

export async function writeBinLookupCache(
  admin: AdminClient,
  row: Omit<BinLookupCacheRow, "created_at">,
): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- bin_lookup_cache isn't in the generated Database type, see file header
  await (admin.from as any)("bin_lookup_cache").upsert({
    ...row,
    created_at: new Date().toISOString(),
  });
}

export async function purgeStaleBinLookupCache(admin: AdminClient): Promise<number> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- purge_stale_bin_lookup_cache isn't in the generated Database type, see file header
  const { data, error } = await (admin.rpc as any)("purge_stale_bin_lookup_cache");
  if (error) throw error;
  return data as number;
}
