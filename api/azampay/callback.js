// AzamPay calls this (HTTP POST) when a payment finishes.
// Callback URL on the portal: https://innovista-prime-scheme.vercel.app/api/azampay/callback?k=<AZAMPAY_CALLBACK_KEY>
// Safety: the secret ?k= must match; the order must be a pending AzamPay order; the amount must be at least the price.
const crypto = require("crypto");
const { rpc } = require("../_lib/shop.js");
const { field } = require("../_lib/azampay.js");

function same(a, b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
}

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "method" }); return; }
  const key = process.env.AZAMPAY_CALLBACK_KEY;
  if (!key || !same((req.query || {}).k, key)) { res.status(401).json({ error: "unauthorized" }); return; }

  const body = (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body) || {};
  // If AzamPay sends a callback password and you saved it in Vercel, it must match too.
  if (process.env.AZAMPAY_CALLBACK_PASSWORD && !same(field(body, "password"), process.env.AZAMPAY_CALLBACK_PASSWORD)) {
    res.status(401).json({ error: "unauthorized" }); return;
  }

  const id = String(field(body, "utilityref", "utilityRef", "externalId", "externalreference") || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) { res.status(400).json({ error: "no_reference" }); return; }
  const status = String(field(body, "transactionstatus", "transactionStatus", "status") || "").toLowerCase();
  const amount = Math.floor(Number(field(body, "amount")));
  const ref = String(field(body, "reference", "transactionId", "fspReferenceId") || "");
  const note = [field(body, "operator"), field(body, "message")].filter(Boolean).join(" · ");

  try {
    const r = await rpc("sow_azam_result", {
      p_key: process.env.SOW_SERVER_KEY, p_id: id, p_ok: status === "success",
      p_amount: Number.isFinite(amount) ? amount : null, p_ref: ref, p_note: note,
    });
    res.status(200).json({ received: true, status: r.status || r.error });
  } catch (e) {
    res.status(500).json({ error: "db" }); // AzamPay may retry
  }
};
