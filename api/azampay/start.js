// POST: create the order and send the payment request to the customer's phone through AzamPay.
// The order stays "pending" until AzamPay's callback confirms the payment. Nothing is marked paid here.
const { onSale, rpc } = require("../_lib/shop.js");
const { PROVIDERS, enabled, mnoCheckout } = require("../_lib/azampay.js");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.status(405).json({ error: "method" }); return; }
  if (!enabled()) { res.status(503).json({ error: "disabled" }); return; }
  const o = (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body) || {};
  const provider = PROVIDERS[o.network];
  const phone9 = String(o.payPhone || o.phone || "").replace(/\D/g, "").slice(-9);
  if (!provider || !/^[67]\d{8}$/.test(phone9) || !onSale(o.subject, o.form, o.term)) { res.status(400).json({ error: "invalid" }); return; }

  let order;
  try {
    order = await rpc("sow_azam_create", {
      p_key: process.env.SOW_SERVER_KEY,
      o: { lang: o.lang === "en" ? "en" : "sw", name: o.name, phone: o.phone, region: o.region, district: o.district, school: o.school,
           subject: o.subject, form: o.form, term: o.term, ppw: o.ppw, provider: o.network, pkg: ["scheme", "start", "full"].includes(o.pkg) ? o.pkg : undefined },
    });
  } catch (e) { res.status(503).json({ error: "db" }); return; }
  if (order.error) { res.status(400).json({ error: order.error }); return; }

  let reply;
  try { reply = await mnoCheckout({ phone9, amount: order.amount, externalId: order.id, provider }); }
  catch (e) { reply = { httpOk: false, success: false, message: String(e.message || e) }; }

  if (!reply.httpOk || reply.success === false) {
    // AzamPay refused the request: close the order so it does not wait forever.
    try { await rpc("sow_azam_result", { p_key: process.env.SOW_SERVER_KEY, p_id: order.id, p_ok: false, p_amount: null, p_ref: null, p_note: `checkout: ${reply.message || reply.status}` }); } catch (e) {}
    res.status(502).json({ error: "checkout_failed" });
    return;
  }
  res.status(200).json({ id: order.id, txn: order.txn, phone: order.phone });
};
