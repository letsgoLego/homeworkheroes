// Calls one of the project's shared edge functions as the caller: their own
// bearer is forwarded, so the function's own checks decide what is allowed.
export async function callEdgeFunction(
  request: Request,
  name: string,
  body: unknown,
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> | null }> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const authorization = request.headers.get("Authorization");
  if (!url || !key || !authorization) return { ok: false, status: 500, data: null };
  const res = await fetch(`${url}/functions/v1/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: authorization, apikey: key },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  return { ok: res.ok && !data?.["error"], status: res.status, data };
}
