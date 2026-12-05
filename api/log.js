// Forwards browser error reports from this site to the Nursing monitoring service.
// The ingest token lives only in Vercel environment variables (never in the page code):
//   NURSING_URL      e.g. https://nursing-40fa.onrender.com
//   NURSING_SITE_ID  the site id shown on the site's card in Nursing
//   NURSING_TOKEN    the ingest token on the same card (starts with nst_)
// With any of them missing this function does nothing, so it is safe to deploy first.

const ALLOWED_HOSTS = new Set(["hkdevelopers.fancyresults.in"]);
const KINDS = new Set(["error", "rejection", "resource", "csp"]);
const LIMIT = { message: 500, stack: 1500, url: 200 };
const MAX_BODY_BYTES = 4096;
const SAME_MESSAGE_SECONDS = 60;   // the same message is forwarded at most once a minute per server instance
const MAX_PER_MINUTE = 20;         // and at most this many reports per minute per server instance

const seen = new Map();
let windowStart = 0;
let windowCount = 0;

const clip = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end();
  }

  const { NURSING_URL, NURSING_SITE_ID, NURSING_TOKEN } = process.env;
  if (!NURSING_URL || !NURSING_SITE_ID || !NURSING_TOKEN) return res.status(204).end(); // not configured: ignore

  // Only our own pages may report. Browsers always send Origin on a POST; the Referer is a fallback.
  let host = "";
  try { host = new URL(req.headers.origin || req.headers.referer || "").hostname; } catch (e) { /* no host */ }
  const site = req.headers["sec-fetch-site"];
  if (!ALLOWED_HOSTS.has(host) || (site && site !== "same-origin")) return res.status(403).end();

  if (Number(req.headers["content-length"] || 0) > MAX_BODY_BYTES) return res.status(413).end();
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== "object" || Array.isArray(body)) return res.status(400).end();

  const kind = KINDS.has(body.kind) ? body.kind : "error";
  const message = clip(body.message, LIMIT.message).trim();
  if (!message) return res.status(400).end();

  // Throttle: duplicates and floods are dropped quietly (the reporter must never see an error).
  const now = Date.now();
  if (now - windowStart > 60000) { windowStart = now; windowCount = 0; }
  const key = `${kind}:${message}`;
  if ((seen.get(key) || 0) > now - SAME_MESSAGE_SECONDS * 1000 || windowCount >= MAX_PER_MINUTE) return res.status(204).end();
  seen.set(key, now);
  windowCount += 1;
  if (seen.size > 200) seen.clear();

  // Only these fields are forwarded. The level is fixed here, so a visitor can never choose it.
  const payload = {
    level: "error",
    message: `[${kind}] ${message}`,
    stack: clip(body.stack, LIMIT.stack),
    url: clip(body.url, LIMIT.url),
  };

  try {
    await fetch(`${NURSING_URL.replace(/\/+$/, "")}/api/maintenance/${encodeURIComponent(NURSING_SITE_ID)}/logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Ingest-Token": NURSING_TOKEN },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(4000),
    });
  } catch (e) { /* monitoring being down must never affect visitors */ }
  return res.status(204).end();
};
