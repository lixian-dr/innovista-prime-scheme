// Shared server helpers for the Innovista Prime scheme-of-work shop.
const Core = require("../../core.js");
const SYLLABUS = require("./syllabus.json");

const SB_URL = "https://fdfezzqqzdqoxbkweffo.supabase.co";
const SB_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZkZmV6enFxemRxb3hia3dlZmZvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTU2MTcsImV4cCI6MjExMTgzMTYxN30.VippVTQv1sUvDT36VPgmgA87w7srEnhac519sxdwPyY";

// 2027 term calendar (Waraka wa Elimu Na. 04 wa 2026, Forms I–IV) — same as the Teaching Planner.
const YEAR = 2027;
const CAL = {
  I: { name: "I", open: "2027-01-11", bclose: "2027-03-25", bopen: "2027-04-05", close: "2027-06-08", tests: [11], exams: 2 },
  II: { name: "II", open: "2027-07-12", bclose: "2027-09-10", bopen: "2027-09-20", close: "2027-12-03", tests: [9], exams: 2 },
};
const SUBJECTS = Object.keys(SYLLABUS.subjects);
// Form IV is closed for 2027: it still follows the old syllabus, and our Form IV rows are from the 2023 syllabus.
const OPEN_FORMS = ["I", "II", "III"];
// Not for sale for now: waiting for review by religion teachers (31 Dec 2026). Orders already paid still download (pdf.js uses check).
// To sell again: remove the name here AND the "disabled" on its <option> in index.html.
const PAUSED = ["Bible Knowledge", "Elimu ya Dini ya Kiislamu"];
const FNAME = { I: "One", II: "Two", III: "Three", IV: "Four" };
const TERMS = { ALL: ["I", "II"], I: ["I"], II: ["II"] };

function check(subject, form, term) {
  return SUBJECTS.includes(subject) && OPEN_FORMS.includes(form) && Object.prototype.hasOwnProperty.call(TERMS, term)
    && SYLLABUS.subjects[subject] && SYLLABUS.subjects[subject].forms[form];
}

// For new sales (preview and payment): a real scheme that is not paused.
function onSale(subject, form, term) { return !PAUSED.includes(subject) && check(subject, form, term); }

function ctxFor(o) {
  const S = SYLLABUS.subjects[o.subject], F = S.forms[o.form];
  // Periods per week follow the 2023 curriculum, Tables 5 and 6. An order made with the number used before (ppwBefore)
  // gets the new one, because the rows are now divided for it; any other number on an order is kept.
  const ppw = Number(o.ppw) > 0 && Number(o.ppw) !== F.ppwBefore ? Number(o.ppw) : F.ppw;
  return {
    school: o.school, teacher: o.name, region: o.region || "", subject: o.subject, lang: S.lang || "en", year: YEAR, form: o.form, formName: FNAME[o.form], ppw,
    terms: TERMS[o.term].map(n => ({ name: n, cal: CAL[n], rows: F.rows.filter(r => r.term === n) })),
    references: [S.syllabusApa, F.apa].filter(Boolean), bookApa: F.apa, syllabusApa: S.syllabusApa,
  };
}

async function rpc(name, args) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${name}`, {
    method: "POST", headers: { apikey: SB_ANON, authorization: `Bearer ${SB_ANON}`, "content-type": "application/json" }, body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error(`db ${r.status}`);
  return r.json();
}

module.exports = { Core, SUBJECTS, SYLLABUS, YEAR, CAL, FNAME, TERMS, check, onSale, ctxFor, rpc };
