// Reads an Airtel Money "money received" SMS (Kiswahili), as forwarded from the owner's phone.
// Known shapes (Dec 2026):
//   "Umepokea 12,000.00 TSh kutoka kwa NMB EVERIJIST MUGIS – XXXXXXX5991. Salio: 15,040.19 TSh . Muamala No: BW261129.1716.JC2144."
//   "Umepokea TSh 10,000 kutoka kwa Wakala: ALLY MZEE. Salio TSh122,995.19.TID: CI261204.1827.4A0174"
//   "Umepokea 5,000.00 TSh kutoka kwa Mixx By Yas ROSE JOHN - 719088671. Salio: 127,995.19 TSh. Muamala No: PP261204.1842.HW8487."
//   "Umepokea TSh 50,000 kutoka 784172814,JO SEPHLONYORI.Salio 50,025.19TSh.TID: PP261215.1629.HV4795"
// Returns null for any other SMS (sent money, airtime, adverts).

function parseAirtelSms(text) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (!/^Umepokea\b/i.test(t)) return null;

  const am = t.match(/^Umepokea\s+(?:TSh\.?\s*)?([\d,]+(?:\.\d{1,2})?)/i);
  const tx = t.match(/(?:Muamala\s*No|TID)\s*[:.]?\s*([A-Z0-9]{2,}(?:\.[A-Z0-9]+){1,4})/i);
  if (!am || !tx) return null;

  const amount = Math.floor(Number(am[1].replace(/,/g, "")));
  if (!Number.isFinite(amount) || amount <= 0) return null;

  let sender = "";
  const sm = t.match(/kutoka\s+(?:kwa\s+)?(.+?)\s*\.?\s*Salio/i);
  if (sm) sender = sm[1].replace(/\s*[-–]\s*[X\d]+$/i, "").replace(/^\d{6,}\s*,\s*/, "").replace(/[.\s]+$/, "").trim();

  return { amount, txn: tx[1].toUpperCase().replace(/\.+$/, ""), sender: sender.slice(0, 120) };
}

module.exports = { parseAirtelSms };
