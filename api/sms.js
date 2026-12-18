// Receives Airtel Money SMS forwarded from the owner's Android phone by the app "SMS to URL Forwarder"
// (F-Droid: tech.bogomolov.incomingsmsgateway). URL on the phone:
//   https://innovista-prime-scheme.vercel.app/api/sms?k=<sms_key from the private table sow_secrets>
// The database function sow_sms_in checks the key, saves the payment once, and confirms a pending order
// whose transaction ID matches and whose amount is at least the price. Customers then see the download buttons.
const { rpc } = require("./_lib/shop.js");
const { parseAirtelSms } = require("./_lib/airtelsms.js");

module.exports = async (req, res) => {
  const key = String((req.query || {}).k || "");
  if (req.method === "GET" && (req.query || {}).ping) {  // health check: is the database reachable and is this key right?
    try { res.status(200).json({ db: true, key: (await rpc("sow_sms_key_ok", { p_key: key })) === true }); }
    catch (e) { res.status(200).json({ db: false, error: String(e.message).slice(0, 80) }); }
    return;
  }
  if (req.method !== "POST") { res.status(405).json({ error: "method" }); return; }
  if (key.length < 20) { res.status(401).json({ error: "unauthorized" }); return; }

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body || "{}"); } catch (e) { body = { text: body }; } }
  body = body || {};
  const from = String(body.from || body.sender || "");
  const text = String(body.text || body.message || body.msg || body.body || "");

  // Check the key on every message, so the phone app's TEST button shows a wrong key as an error
  let keyOk = false;
  try { keyOk = await rpc("sow_sms_key_ok", { p_key: key }); } catch (e) { res.status(502).json({ error: "db" }); return; }
  if (keyOk !== true) { console.log("sms: wrong key"); res.status(401).json({ error: "unauthorized" }); return; }
  console.log(`sms: received from=${from.slice(0, 20)} len=${text.length}`);

  // Only the AirtelMoney sender counts (the phone app should also be set to forward only "AirtelMoney").
  if (from && !/airtel/i.test(from)) { res.status(200).json({ ok: true, ignored: "sender" }); return; }
  const p = parseAirtelSms(text);
  if (!p) { res.status(200).json({ ok: true, ignored: "not_payment" }); return; }

  try {
    const r = await rpc("sow_sms_in", { p_key: key, p_txn: p.txn, p_amount: p.amount, p_sender: p.sender, p_raw: text.slice(0, 500) });
    res.status(200).json(Object.assign({ txn: p.txn, amount: p.amount }, r));
  } catch (e) {
    const denied = /db 40[13]/.test(String(e.message));
    res.status(denied ? 401 : 502).json({ error: denied ? "unauthorized" : "db" });
  }
};
