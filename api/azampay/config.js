// Tells the page whether direct mobile-money payment (AzamPay) is switched on, and in which mode.
// With ?azamtest=1 in sandbox mode it also shows the LENGTH of each setting (never the value), to spot a half-copied key.
const { enabled, mode, token } = require("../_lib/azampay.js");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const out = { enabled: enabled(), mode: enabled() ? mode() : null };
  if ((req.query || {}).azamtest === "1" && mode() === "sandbox") {
    const len = k => (process.env[k] || "").trim().length;
    out.lengths = Object.fromEntries(["AZAMPAY_APP_NAME", "AZAMPAY_CLIENT_ID", "AZAMPAY_CLIENT_SECRET", "AZAMPAY_API_KEY", "AZAMPAY_CALLBACK_KEY", "SOW_SERVER_KEY"].map(k => [k, len(k)]));
    out.secretHasLineBreaks = /\s/.test((process.env.AZAMPAY_CLIENT_SECRET || "").trim());
    // Try to log in to AzamPay (no payment). Shows only "ok" or AzamPay's error message.
    try { await token(); out.tokenTest = "ok"; } catch (e) { out.tokenTest = String(e.message || e); }
  }
  res.status(200).json(out);
};
