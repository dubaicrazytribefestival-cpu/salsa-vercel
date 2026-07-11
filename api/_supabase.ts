// Thin REST helper for Supabase, server-side only.
// Uses the service_role key (SUPABASE_SERVICE_ROLE_KEY), which bypasses RLS.
// Safe here because this module only ever runs inside Vercel serverless
// functions and the key is never sent to the browser. The registrations and
// coupons tables have RLS enabled with zero policies, so the anon/publishable
// key (or any browser request) has no access at all.

function supabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return { url: url.replace(/\/$/, ""), serviceKey };
}

export async function supabaseInsert<T extends Record<string, unknown>>(
  table: string,
  row: T
): Promise<{ ok: true; data: unknown } | { ok: false; error: string }> {
  const cfg = supabaseConfig();
  if (!cfg) return { ok: false, error: "Supabase not configured" };

  const res = await fetch(`${cfg.url}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify(row),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    return { ok: false, error: `Supabase insert failed (${res.status}): ${detail}` };
  }
  const data = await res.json();
  return { ok: true, data };
}

export async function supabaseSelect(
  table: string,
  query: string
): Promise<{ ok: true; data: any[] } | { ok: false; error: string }> {
  const cfg = supabaseConfig();
  if (!cfg) return { ok: false, error: "Supabase not configured" };

  const res = await fetch(`${cfg.url}/rest/v1/${table}?${query}`, {
    method: "GET",
    headers: {
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
    },
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    return { ok: false, error: `Supabase select failed (${res.status}): ${detail}` };
  }
  const data = await res.json();
  return { ok: true, data };
}

export async function supabaseUpdate(
  table: string,
  query: string,
  patch: Record<string, unknown>
): Promise<{ ok: true } | { ok: false; error: string }> {
  const cfg = supabaseConfig();
  if (!cfg) return { ok: false, error: "Supabase not configured" };

  const res = await fetch(`${cfg.url}/rest/v1/${table}?${query}`, {
    method: "PATCH",
    headers: {
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(patch),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    return { ok: false, error: `Supabase update failed (${res.status}): ${detail}` };
  }
  return { ok: true };
}
