// AzamPay mobile-money checkout (server only). All keys come from Vercel Environment Variables.
//   AZAMPAY_ENV            sandbox | live            (default sandbox)
//   AZAMPAY_APP_NAME       app name registered on the AzamPay portal
//   AZAMPAY_CLIENT_ID      client id from the portal
//   AZAMPAY_CLIENT_SECRET  client secret from the portal
//   AZAMPAY_API_KEY        X-API-Key / token shown on the portal (if your app has one)
//   AZAMPAY_CALLBACK_KEY   random text; also put it at the end of the Callback URL on the portal (?k=...)
//   SOW_SERVER_KEY         shared secret for the database functions sow_azam_create / sow_azam_result
const HOSTS = {
  sandbox: { auth: "https://authenticator-sandbox.azampay.co.tz", checkout: "https://sandbox.azampay.co.tz" },
  live: { auth: "https://authenticator.azampay.co.tz", checkout: "https://checkout.azampay.co.tz" },
};
// Networks shown to the customer → AzamPay provider names. Mixx by Yas (formerly Tigo Pesa) is "Tigo" in the API.
const PROVIDERS = { mpesa: "Mpesa", airtel: "Airtel", mixx: "Tigo", halopesa: "Halopesa", azampesa: "Azampesa" };

// Values are trimmed: a space or line break copied with a key makes AzamPay refuse it.
// Keys (ids, secret, api key) never contain spaces, so any space or line break inside them is removed too.
const NOSPACE = ["AZAMPAY_CLIENT_ID", "AZAMPAY_CLIENT_SECRET", "AZAMPAY_API_KEY"];
const env = () => new Proxy(process.env, { get: (o, k) => (typeof o[k] !== "string" ? o[k] : NOSPACE.includes(k) ? o[k].replace(/\s+/g, "") : o[k].trim()) });
const mode = () => (env().AZAMPAY_ENV === "live" ? "live" : "sandbox");
function enabled() {
  const e = env();
  return !!(e.AZAMPAY_APP_NAME && e.AZAMPAY_CLIENT_ID && e.AZAMPAY_CLIENT_SECRET && e.AZAMPAY_CALLBACK_KEY && e.SOW_SERVER_KEY);
}

let cached = { token: null, until: 0 };
async function token() {
  if (cached.token && Date.now() < cached.until) return cached.token;
  const e = env();
  const r = await fetch(`${HOSTS[mode()].auth}/AppRegistration/GenerateToken`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ appName: e.AZAMPAY_APP_NAME, clientId: e.AZAMPAY_CLIENT_ID, clientSecret: e.AZAMPAY_CLIENT_SECRET }),
  });
  const j = await r.json().catch(() => ({}));
  const t = j && j.data && j.data.accessToken;
  if (!r.ok || !t) throw new Error(`azampay token ${r.status}: ${(j && j.message) || "no token"}`);
  cached = { token: t, until: Date.now() + 50 * 60 * 1000 };
  return t;
}

// Sends the payment request to the customer's phone. Returns AzamPay's reply ({ success, transactionId, message }).
async function mnoCheckout({ phone9, amount, externalId, provider }) {
  const headers = { "content-type": "application/json", authorization: `Bearer ${await token()}` };
  if (env().AZAMPAY_API_KEY) headers["X-API-Key"] = env().AZAMPAY_API_KEY;
  const r = await fetch(`${HOSTS[mode()].checkout}/azampay/mno/checkout`, {
    method: "POST", headers,
    body: JSON.stringify({ accountNumber: "255" + phone9, amount: String(amount), currency: "TZS", externalId, provider }),
  });
  const j = await r.json().catch(() => ({}));
  return { httpOk: r.ok, status: r.status, ...j };
}

// Reads a field from the callback body whatever its letter case.
function field(body, ...names) {
  const lower = {};
  for (const k of Object.keys(body || {})) lower[k.toLowerCase()] = body[k];
  for (const n of names) if (lower[n.toLowerCase()] !== undefined && lower[n.toLowerCase()] !== null) return lower[n.toLowerCase()];
  return undefined;
}

module.exports = { PROVIDERS, enabled, mode, mnoCheckout, field, token };
