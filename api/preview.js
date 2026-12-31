// Free preview: the first 3 rows of the scheme with all 12 columns of the PDF, and how many rows the full PDF has.
// The rest of the syllabus never leaves the server.
const { Core, CAL, TERMS, SYLLABUS, onSale } = require("./_lib/shop.js");

module.exports = (req, res) => {
  const q = req.query || {};
  const { subject, form, term } = q;
  if (!onSale(subject, form, term)) { res.status(400).json({ error: "bad_request" }); return; }
  const S = SYLLABUS.subjects[subject], F = S.forms[form];
  const ppw = Number(q.ppw) >= 1 && Number(q.ppw) <= 12 ? Number(q.ppw) : F.ppw;
  Core.setLang(S.lang);
  let total = 0, first = [];
  for (const n of TERMS[term]) {
    const { weeks } = Core.termWeeks(CAL[n]);
    const { items } = Core.place(F.rows.filter(r => r.term === n), weeks, ppw);
    total += items.length;
    if (first.length < 3) first = first.concat(items.slice(0, 3 - first.length).map(it => ({
      month: it.over ? "—" : it.month, week: it.over ? "—" : Core.weekLabel(it.ws), mc: it.r.mc, sc: it.r.sc, mla: it.r.mla, act: it.r.act, p: it.r.p,
      meth: it.r.meth, res: it.r.res, tool: it.r.tool, ref: Core.fullRef(it.r.ref, F.apa, S.syllabusApa),
    })));
  }
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.status(200).json({ rows: first, total, ppw, defaultPpw: F.ppw, lang: S.lang || "en" });
};
