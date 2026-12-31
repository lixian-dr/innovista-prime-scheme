// Innovista Prime – Scheme of Work shop (public page)
// Flow: details → free preview (api/preview) → pay by Airtel Money + transaction ID (sow_create_order)
//       → waiting (polls sow_lookup) → confirmed: download scheme and logbook PDFs (api/pdf with the order's secret token).
(function () {
  "use strict";
  const PAY_NUMBER = "0692 219 480"; // Airtel Money ya Bahame Njogoma (Lipa Namba ya zamani imefungwa)
  const SB_URL = "https://fdfezzqqzdqoxbkweffo.supabase.co";
  const SB_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZkZmV6enFxemRxb3hia3dlZmZvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTU2MTcsImV4cCI6MjExMTgzMTYxN30.VippVTQv1sUvDT36VPgmgA87w7srEnhac519sxdwPyY";

  const TXT = {
    sw: {
      eyebrow: "Nyaraka za mwalimu · O-Level", heroTitle: "Scheme of Work iliyopangwa tayari, kwa dakika chache",
      heroSub: "Chagua somo na kidato, hakiki bure, kisha lipia upate PDF ya kuchapisha.",
      points: ["Umahiri mkuu na mahususi (main & specific competences) kutoka syllabus ya 2023", "Wiki na vipindi vinafuata kalenda rasmi ya mihula ya 2027", "Logbook ipo ndani ya vifurushi, pamoja na maandalio ya somo au notes"],
      priceNote: "Somo moja · kidato kimoja · mwaka mzima", lookLink: "Tayari umelipa? Pakua tena", help: "Msaada:",
      steps: ["Taarifa", "Hakiki", "Malipo", "Pakua"],
      title: "Tengeneza Scheme of Work", name: "Jina lako kamili", phone: "Namba ya simu (WhatsApp)", region: "Mkoa", pickRegion: "Chagua mkoa",
      district: "Halmashauri / Wilaya", pickDistrict: "Chagua wilaya", regionFirst: "Chagua mkoa kwanza", school: "Shule yako",
      subject: "Somo", form: "Kidato", term: "Muhula", periods: "Vipindi kwa wiki",
      forms: ["Kidato cha I", "Kidato cha II", "Kidato cha III", "Kidato cha IV"], formSoon: " (kinaandaliwa)", terms: { ALL: "Mwaka mzima", I: "Muhula wa I", II: "Muhula wa II" },
      calNote: "Tarehe za wiki zinafuata kalenda ya mihula ya 2027 (Waraka wa Elimu Na. 04 wa 2026), pamoja na majaribio, likizo fupi na mitihani.",
      make: "Tengeneza hakiki (bure)", loading: "Inatengeneza…",
      errFill: "Jaza jina, namba ya simu, mkoa, wilaya na shule.", errPhone: "Namba ya simu si sahihi. Mfano: 0712 345 678.", errPeriods: "Vipindi kwa wiki viwe kati ya 1 na 12.", errNet: "Imeshindikana kuunganisha. Angalia intaneti ujaribu tena.",
      ready: "Hakiki ya scheme yako", swipe: "Telezesha jedwali kushoto kuona columns zote 12 →",
      previewNote: (n) => `Hivi ndivyo azimio lako litakavyoonekana. Hii ni mistari 3 kati ya ${n}; PDF kamili ina mistari yote, pamoja na majaribio, likizo na mitihani.`,
      edit: "Badilisha taarifa", payName: "Jina litakaloonekana", amount: "Kiasi",
      pkTitle: "Chagua unachohitaji", pkSave: (n) => `Unaokoa TSh ${n}`, pkOffer: (d, p) => `Ofa hadi ${d}. Bei ya kawaida ni TSh ${p}.`,
      pk: {
        scheme: ["Azimio la kazi pekee", "Azimio la kazi la mwaka au muhula uliouchagua (PDF)."],
        start: ["Kifurushi cha Kuanza Muhula", "Azimio la kazi, logbook ya somo, na maandalio ya somo ya topic ya kwanza."],
        full: ["Kifurushi Kamili", "Azimio la kazi, logbook ya somo, na notes zote za kidato ulichochagua."],
      },
      pkHow: { scheme: "Unapakua hapa hapa malipo yakithibitishwa.", start: "Azimio na logbook unapakua hapa hapa. Maandalio tunakutumia WhatsApp.", full: "Azimio na logbook unapakua hapa hapa. Notes tunakutumia WhatsApp." },
      fullNote: (l) => l ? `Kifurushi Kamili (pamoja na notes zote) kipo kwa ${l}. Kwa masomo mengine, tuulize WhatsApp.` : "",
      payBtn: (p) => `Endelea – kuanzia TSh ${p}`, payTitle: (p) => `Lipia TSh ${p}`, azPay: (p) => `Lipa TSh ${p} sasa`,
      payHow: (p) => `Tuma TSh ${p} kwa namba hapo juu, kisha weka namba ya muamala (au bandika SMS nzima) hapa chini.`,
      nextTitle: { start: "Bado: maandalio ya somo ya topic ya kwanza", full: "Bado: notes zote za kidato" },
      nextText: "Bonyeza hapa chini kututumia ujumbe WhatsApp, nasi tutakutumia mafaili yako.", nextBtn: "Omba mafaili yangu WhatsApp",
      nextMsg: { start: (o) => `Habari Innovista Prime, nimelipia Kifurushi cha Kuanza Muhula (muamala ${o.txn}): ${o.sum}. Naomba maandalio ya somo ya topic ya kwanza.`, full: (o) => `Habari Innovista Prime, nimelipia Kifurushi Kamili (muamala ${o.txn}): ${o.sum}. Naomba notes zote za kidato.` },
      upTitle: (n) => `Ongeza TSh ${n} upate pia maandalio na logbook`, upText: "Unapata maandalio ya somo ya topic ya kwanza na logbook ya somo hili.", upBtn: "Ongeza kupitia WhatsApp",
      upMsg: (o) => `Habari Innovista Prime, nimenunua azimio (muamala ${o.txn}): ${o.sum}. Naomba kuongeza TSh ${o.diff} nipate Kifurushi cha Kuanza Muhula.`,
      payPhone: "Namba uliyolipia nayo", payPhoneHint: "Namba ya simu iliyotuma pesa (Airtel, M-Pesa, Mixx, Halopesa…). Inatusaidia kuthibitisha malipo yako haraka.",
      txn: "Namba ya muamala", send: "Tuma ombi", back: "Rudi",
      errTxn: "Weka namba ya muamala kama ilivyo kwenye SMS.", errUsed: "Namba hii ya muamala imeshatumika. Kama ni yako, tumia \"Pakua tena\".", errMany: "Una maombi mengi yanayosubiri. Wasiliana nasi WhatsApp.", errInvalid: "Baadhi ya taarifa si sahihi. Rudi ukague fomu.",
      doneTitle: "Ombi lako limepokelewa", status: "Hali ya ombi:", pending: "Inasubiri uthibitisho",
      doneText: (o) => `Tunathibitisha muamala ${o.txn} wa ${o.sum}. Ukurasa huu utabadilika wenyewe malipo yakithibitishwa, na vitufe vya kupakua vitatokea.`,
      waitNote: "Unaweza kufunga ukurasa. Ukirudi baadaye, bonyeza \"Tayari umelipa? Pakua tena\" na utumie namba yako ya simu na namba ya muamala.",
      again: "Tengeneza scheme nyingine", okTitle: "Malipo yamethibitishwa", dlScheme: "Pakua Scheme of Work (PDF)", dlLog: "Pakua Logbook (PDF)", dlShort: "Scheme", dlLogShort: "Logbook",
      okNote: "Unaweza kupakua tena wakati wowote kupitia \"Tayari umelipa? Pakua tena\" ukitumia namba yako ya simu na namba ya muamala.",
      lookTitle: "Pakua tena", lookSub: "Weka namba ya simu uliyotumia na namba ya muamala.", lookBtn: "Tafuta oda yangu",
      errLook: "Hatukupata oda yenye taarifa hizo. Hakikisha namba ya simu na namba ya muamala ni sahihi.",
      stOk: "Imethibitishwa · tayari kupakua", stWait: "Inasubiri uthibitisho wa malipo", stNo: "Malipo hayakuthibitishwa. Wasiliana nasi WhatsApp.",
      azHow: "Lipa moja kwa moja: chagua mtandao wako, kisha thibitisha malipo kwa PIN kwenye simu yako. PDF itafunguka yenyewe.",
      azNet: "Mtandao", azPhone: "Namba ya simu ya kulipia", azOr: "au tuma kwa Airtel Money",
      azSandbox: "Hali ya majaribio (sandbox): hakuna pesa halisi itakayokatwa.", azBusy: "Inatuma ombi…",
      azFail: "Ombi la malipo halikufika. Jaribu tena au tuma kwa Airtel Money hapa chini.",
      azText: (o) => `Tumetuma ombi la malipo kwenye simu yako. Weka PIN kuthibitisha. Oda ${o.txn} (${o.sum}) itathibitishwa yenyewe, na vitufe vya kupakua vitatokea.`,
    },
    en: {
      eyebrow: "Teacher documents · O-Level", heroTitle: "A ready-made Scheme of Work in minutes",
      heroSub: "Choose your subject and form, preview for free, then pay to get a print-ready PDF.",
      points: ["Main and specific competences from the 2023 syllabus", "Weeks and periods follow the official 2027 term calendar", "The logbook comes in the packages, with lesson plans or notes"],
      priceNote: "One subject · one form · whole year", lookLink: "Already paid? Download again", help: "Help:",
      steps: ["Details", "Preview", "Payment", "Download"],
      title: "Create your Scheme of Work", name: "Your full name", phone: "Phone number (WhatsApp)", region: "Region", pickRegion: "Select region",
      district: "Council / District", pickDistrict: "Select district", regionFirst: "Select a region first", school: "Your school",
      subject: "Subject", form: "Form", term: "Term", periods: "Periods per week",
      forms: ["Form I", "Form II", "Form III", "Form IV"], formSoon: " (coming soon)", terms: { ALL: "Whole year", I: "Term I", II: "Term II" },
      calNote: "Week dates follow the 2027 term calendar (Education Circular No. 04 of 2026), including tests, the short break and examinations.",
      make: "Generate preview (free)", loading: "Generating…",
      errFill: "Fill in your name, phone number, region, district and school.", errPhone: "The phone number is not valid. Example: 0712 345 678.", errPeriods: "Periods per week must be between 1 and 12.", errNet: "Could not connect. Check your internet and try again.",
      ready: "Preview of your scheme", swipe: "Swipe the table left to see all 12 columns →",
      previewNote: (n) => `This is how your scheme will look. It shows 3 of ${n} rows; the full PDF has every row, with tests, breaks and exams.`,
      edit: "Edit details", payName: "Name shown", amount: "Amount",
      pkTitle: "Choose what you need", pkSave: (n) => `You save TSh ${n}`, pkOffer: (d, p) => `Offer until ${d}. The usual price is TSh ${p}.`,
      pk: {
        scheme: ["Scheme of work only", "The scheme of work for the year or term you chose (PDF)."],
        start: ["Term Starter package", "Scheme of work, subject logbook, and lesson plans for the first topic."],
        full: ["Complete package", "Scheme of work, subject logbook, and all the notes for your form."],
      },
      pkHow: { scheme: "Download it here once payment is confirmed.", start: "Download the scheme and logbook here. We send the lesson plans on WhatsApp.", full: "Download the scheme and logbook here. We send the notes on WhatsApp." },
      fullNote: (l) => l ? `The Complete package (with all the notes) is available for ${l}. For other subjects, ask us on WhatsApp.` : "",
      payBtn: (p) => `Continue – from TSh ${p}`, payTitle: (p) => `Pay TSh ${p}`, azPay: (p) => `Pay TSh ${p} now`,
      payHow: (p) => `Send TSh ${p} to the number above, then enter the transaction ID (or paste the whole SMS) below.`,
      nextTitle: { start: "Still to come: lesson plans for the first topic", full: "Still to come: all the notes for your form" },
      nextText: "Tap below to message us on WhatsApp and we will send your files.", nextBtn: "Ask for my files on WhatsApp",
      nextMsg: { start: (o) => `Hello Innovista Prime, I have paid for the Term Starter package (transaction ${o.txn}): ${o.sum}. Please send the lesson plans for the first topic.`, full: (o) => `Hello Innovista Prime, I have paid for the Complete package (transaction ${o.txn}): ${o.sum}. Please send all the notes for the form.` },
      upTitle: (n) => `Add TSh ${n} for lesson plans and a logbook`, upText: "You get lesson plans for the first topic and the logbook for this subject.", upBtn: "Add on WhatsApp",
      upMsg: (o) => `Hello Innovista Prime, I bought a scheme (transaction ${o.txn}): ${o.sum}. I would like to add TSh ${o.diff} for the Term Starter package.`,
      payPhone: "Number you paid from", payPhoneHint: "The phone number that sent the money (Airtel, M-Pesa, Mixx, Halopesa…). It helps us confirm your payment quickly.",
      txn: "Transaction ID", send: "Send request", back: "Back",
      errTxn: "Enter the transaction ID exactly as in the SMS.", errUsed: "This transaction ID has already been used. If it is yours, use \"Download again\".", errMany: "You have many requests waiting. Contact us on WhatsApp.", errInvalid: "Some details are not valid. Go back and check the form.",
      doneTitle: "Your request has been received", status: "Request status:", pending: "Awaiting confirmation",
      doneText: (o) => `We are confirming transaction ${o.txn} for ${o.sum}. This page will update by itself once payment is confirmed, and the download buttons will appear.`,
      waitNote: "You can close this page. When you come back, tap \"Already paid? Download again\" and use your phone number and transaction ID.",
      again: "Create another scheme", okTitle: "Payment confirmed", dlScheme: "Download Scheme of Work (PDF)", dlLog: "Download Logbook (PDF)", dlShort: "Scheme", dlLogShort: "Logbook",
      okNote: "You can download again any time from \"Already paid? Download again\" using your phone number and transaction ID.",
      lookTitle: "Download again", lookSub: "Enter the phone number you used and your transaction ID.", lookBtn: "Find my order",
      errLook: "No order found with those details. Check your phone number and transaction ID.",
      stOk: "Confirmed · ready to download", stWait: "Awaiting payment confirmation", stNo: "Payment was not confirmed. Contact us on WhatsApp.",
      azHow: "Pay directly: choose your network, then confirm the payment with your PIN on your phone. The PDF opens by itself.",
      azNet: "Network", azPhone: "Phone number to pay from", azOr: "or send by Airtel Money",
      azSandbox: "Test mode (sandbox): no real money will be taken.", azBusy: "Sending request…",
      azFail: "The payment request did not go through. Try again or send by Airtel Money below.",
      azText: (o) => `We sent a payment request to your phone. Enter your PIN to confirm. Order ${o.txn} (${o.sum}) will be confirmed by itself, and the download buttons will appear.`,
    },
  };
  // Preview columns, same order as the PDF: [field, English heading, Kiswahili heading, width %]
  const COLS = [["mc", "Main Competence", "Umahiri Mkuu", 8.8], ["sc", "Specific Competences", "Umahiri Mahususi", 9.3], ["mla", "Main Learning Activities", "Shughuli Kuu za Ujifunzaji", 9.8], ["act", "Specific Learning Activities", "Shughuli Mahususi za Ujifunzaji", 12.5],
    ["month", "Month", "Mwezi", 6.5], ["week", "Week", "Wiki", 4.4], ["p", "No. of Periods", "Idadi ya Vipindi", 5.6], ["meth", "Teaching and Learning Methods", "Mbinu za Ufundishaji na Ujifunzaji", 9.8], ["res", "Teaching and Learning Resources", "Zana/Vifaa vya Ufundishaji na Ujifunzaji", 9.8], ["tool", "Assessment Tools", "Zana za Upimaji", 8.3], ["ref", "References", "Marejeo", 9.8], ["remark", "Remarks", "Maoni", 5.4]];
  const MERGE = { mc: ["mc"], sc: ["mc", "sc"], mla: ["mc", "sc", "mla"], res: ["mc", "sc", "res"] };
  const FORM_CODES = ["I", "II", "III", "IV"];
  // Form IV still follows the old syllabus in 2027 and our rows are from the 2023 one: shown, but it cannot be chosen.
  // To open it again: add "IV" here and to OPEN_FORMS in api/_lib/shop.js.
  const OPEN_FORMS = ["I", "II", "III"];
  // Prices, the offer and the notes list come from the database (sow_prices). The owner changes them on admin.html, "Bei na ofa".
  let prices = null;
  async function loadPrices() { const p = await rpc("sow_prices", {}); if (!p || !p.scheme) throw new Error("prices"); prices = p; renderPrices(); }
  const MONTHS = { sw: "Januari Februari Machi Aprili Mei Juni Julai Agosti Septemba Oktoba Novemba Desemba".split(" "), en: "January February March April May June July August September October November December".split(" ") };
  const niceDate = d => { const [y, m, x] = d.split("-").map(Number); return `${x} ${MONTHS[lang][m - 1]} ${y}`; };
  // "Biology Kidato I–III na Chemistry Kidato I–II"
  function readyText(ready) {
    const parts = Object.keys(ready).filter(k => ready[k].length).map(k => {
      const f = FORM_CODES.filter(c => ready[k].includes(c)), a = FORM_CODES.indexOf(f[0]), run = f.every((c, i) => FORM_CODES[a + i] === c);
      return `${k} ${lang === "sw" ? "Kidato" : f.length > 1 ? "Forms" : "Form"} ${run && f.length > 1 ? f[0] + "–" + f[f.length - 1] : f.join(", ")}`;
    });
    const last = parts.pop(); return parts.length ? parts.join(", ") + (lang === "sw" ? " na " : " and ") + last : last || "";
  }
  const WA = "https://wa.me/255692219480?text=";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  let lang = store.get("ip:lang") === "en" ? "en" : "sw";
  let step = 0, data = null, preview = null, order = store.get("ip:order"), pollTimer = null;
  let pkg = { start: "start", full: "full" }[new URLSearchParams(location.search).get("pkg")] || "scheme";
  const t = () => TXT[lang];
  const tsh = n => Number(n).toLocaleString("en-US");
  const hasNotes = () => !!(data && ((prices && prices.notes_ready[data.subject]) || []).includes(data.form));
  const phone9 = p => String(p || "").replace(/\D/g, "").slice(-9);
  const validPhone = p => /^(?:\+?255|0)?[67]\d{8}$/.test(String(p || "").replace(/[\s-]/g, ""));
  const summary = o => `${o.subject} · ${t().forms[FORM_CODES.indexOf(o.form)]} · ${t().terms[o.term]} 2027`;
  const pdfUrl = (token, kind) => `/api/pdf?doc=${kind}&token=${encodeURIComponent(token)}`;

  async function rpc(name, args) {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/${name}`, { method: "POST", headers: { apikey: SB_ANON, authorization: `Bearer ${SB_ANON}`, "content-type": "application/json" }, body: JSON.stringify(args) });
    if (!r.ok) throw new Error("db " + r.status);
    return r.json();
  }
  // Customers often paste the whole confirmation SMS: keep only the transaction number (same rules as the database)
  function extractTxn(v) {
    const t = String(v || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (t.length <= 30 && !t.includes(" ")) return t;
    let m = t.match(/(?:MUAMALA\s*NO|TID|KUMB(?:UKUMBU)?\s*NO|REF(?:ERENCE)?(?:\s*NO)?|TXN\s*ID|TRANSACTION\s*ID)\s*[:.]?\s*([A-Z0-9]{2,}(?:\.[A-Z0-9]+){1,4})/);
    if (m) return m[1].replace(/\.+$/, "");
    m = t.match(/\b([A-Z]{2}\d{6}\.\d{4}\.[A-Z0-9]{4,8})/); if (m) return m[1];
    m = t.match(/\b(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])([A-Z0-9]{8,14})\b/); if (m) return m[1];
    return t.slice(0, 40);
  }
  function tidyTxn(el) { const v = el.value; if (v.trim().length > 30 || /\s/.test(v.trim())) el.value = extractTxn(v); }
  ["#txn", "#lf [name=txn]"].forEach(sel => { const el = $(sel); if (el) { el.addEventListener("paste", () => setTimeout(() => tidyTxn(el), 0)); el.addEventListener("change", () => tidyTxn(el)); } });
  function showErr(section, msg) { const e = $(".err", section); e.textContent = msg || ""; e.hidden = !msg; if (msg) e.scrollIntoView({ behavior: "smooth", block: "center" }); }

  // ---------- language ----------
  function paint() {
    const T = t();
    document.documentElement.lang = lang;
    $$("[data-t]").forEach(el => { const v = T[el.dataset.t]; if (typeof v === "string") el.textContent = v; });
    $$(".lang button").forEach(b => b.classList.toggle("on", b.dataset.lang === lang));
    $("#points").innerHTML = T.points.map(p => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg><span></span></li>`).join("");
    $$("#points span").forEach((s, i) => { s.textContent = T.points[i]; });
    // selects whose labels depend on language
    const f = $("#formSel"), fv = f.value || "I"; f.innerHTML = ""; FORM_CODES.forEach((c, i) => f.add(new Option(T.forms[i] + (OPEN_FORMS.includes(c) ? "" : T.formSoon), c))); f.value = fv; syncForms();
    const m = $("#termSel"), mv = m.value || "ALL"; m.innerHTML = ""; ["ALL", "I", "II"].forEach(c => m.add(new Option(T.terms[c], c))); m.value = mv;
    const r = $("#region"), rv = r.value; r.options[0] ? (r.options[0].text = T.pickRegion) : null; r.value = rv;
    fillDistricts(true);
    $("#lipa").textContent = PAY_NUMBER;
    renderPrices(); renderSteps(); if (step === 1) renderPreview(); if (step === 3) renderWaiting(); if (step === 4) renderConfirmed();
  }
  // ---------- packages and prices ----------
  function renderPrices() {
    if (!prices) return;
    if (pkg === "full" && data && !hasNotes()) pkg = "scheme";
    const T = t(), p = tsh(prices[pkg]);
    $("#sidePrice").textContent = "TSh " + tsh(prices.scheme);
    $("#sideOffer").textContent = prices.offer ? T.pkOffer(niceDate(prices.offer_until), tsh(prices.usual)) : ""; $("#sideOffer").hidden = !prices.offer;
    $("#payBtn").textContent = T.payBtn(tsh(prices.scheme));
    $("#payTitle").textContent = T.payTitle(p); $("#payHow").textContent = T.payHow(p);
    $("#payAmount").textContent = "TSh " + p; if (!$("#azPay").disabled) $("#azPay").textContent = T.azPay(p);
    $("#fullNote").textContent = T.fullNote(readyText(prices.notes_ready)); $("#fullNote").hidden = !data || hasNotes() || !$("#fullNote").textContent;
    const box = $("#pkgs"), had = box.contains(document.activeElement); box.innerHTML = ""; box.setAttribute("aria-label", T.pkTitle);
    ["scheme", "start", "full"].forEach(k => {
      if (k === "full" && !hasNotes()) return;
      const save = k === "scheme" ? 0 : prices.scheme + (k === "start" ? prices.lesson_topic : prices.notes_form) - prices[k];
      const el = document.createElement("label"); el.className = "pkg" + (k === pkg ? " on" : "");
      el.innerHTML = '<input type="radio" name="pkg"><span class="pk-b"><b></b><span></span><small></small></span><span class="pk-p"><b></b><small></small></span>';
      const i = $("input", el); i.value = k; i.checked = k === pkg;
      $(".pk-b b", el).textContent = T.pk[k][0]; $(".pk-b span", el).textContent = T.pk[k][1]; $(".pk-b small", el).textContent = T.pkHow[k];
      $(".pk-p b", el).textContent = "TSh " + tsh(prices[k]); $(".pk-p small", el).textContent = save > 0 ? T.pkSave(tsh(save)) : "";
      i.addEventListener("change", () => { pkg = k; renderPrices(); });
      box.appendChild(el); if (had && k === pkg) i.focus();
    });
  }
  // Some subjects start later (Literature in English: Forms III–IV only)
  function syncForms() {
    const s = $("#f [name=subject]"), opt = s.options[s.selectedIndex], f = $("#formSel");
    const ok = ((opt && opt.dataset.forms) || "I,II,III,IV").split(",").filter(c => OPEN_FORMS.includes(c));
    [...f.options].forEach(o => { o.disabled = !ok.includes(o.value); });
    if (!ok.includes(f.value)) f.value = ok[0];
  }
  $("#f [name=subject]").addEventListener("change", syncForms);
  function fillRegions() {
    const r = $("#region"); r.add(new Option(t().pickRegion, ""));
    Object.keys(window.TZ_REGIONS).sort().forEach(k => r.add(new Option(k, k)));
  }
  function fillDistricts(keep) {
    const r = $("#region").value, d = $("#district"), dv = keep ? d.value : "";
    d.innerHTML = ""; d.add(new Option(r ? t().pickDistrict : t().regionFirst, ""));
    (window.TZ_REGIONS[r] || []).forEach(x => d.add(new Option(x, x)));
    d.disabled = !r; d.value = dv;
  }

  // ---------- steps ----------
  function renderSteps() {
    const cur = Math.min(step, 4) - (step === 4 ? 1 : 0);
    $("#steps").hidden = step === 5;
    $("#steps").innerHTML = t().steps.map((l, i) => `<li class="${i <= cur ? "on" : ""}"><i>${(i < cur || step === 4) ? "✓" : i + 1}</i><span></span></li>`).join("");
    $$("#steps span").forEach((s, i) => { s.textContent = t().steps[i]; });
  }
  function go(n) {
    step = n; $(".layout").classList.toggle("wide", n === 1);
    $$("section[data-step]").forEach(s => { s.hidden = Number(s.dataset.step) !== n; });
    $$(".err").forEach(e => { e.hidden = true; });
    renderSteps();
    clearInterval(pollTimer);
    if (n === 3) { renderWaiting(); pollTimer = setInterval(poll, order && order.azam ? 5000 : 8000); }
    if (n === 2 && data && !$("#azPhone").value) $("#azPhone").value = data.phone || "";
    if (n === 2 && data && !$("#payPhone").value) $("#payPhone").value = data.phone || "";
    if (n === 4) renderConfirmed();
    if (n === 1) renderPreview();
    if (n === 1 || n === 2) renderPrices();
    $(".card").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- 0 → 1: details and preview ----------
  $("#f").addEventListener("submit", async e => {
    e.preventDefault();
    const sec = $('section[data-step="0"]'), fd = Object.fromEntries(new FormData(e.target));
    fd.district = $("#district").value;
    if (!fd.name.trim() || !fd.phone.trim() || !fd.region || !fd.district || !fd.school.trim()) return showErr(sec, t().errFill);
    if (!validPhone(fd.phone)) return showErr(sec, t().errPhone);
    const btn = $("button[type=submit]", sec); btn.disabled = true; btn.textContent = t().loading;
    try {
      const q = new URLSearchParams({ subject: fd.subject, form: fd.form, term: fd.term, v: 2 }); // periods per week: always the syllabus number
      const r = await fetch("/api/preview?" + q); if (!r.ok) throw new Error();
      preview = await r.json();
      await loadPrices();  // fresh prices before the customer chooses and pays
      data = { name: fd.name.trim(), phone: fd.phone.trim(), region: fd.region, district: fd.district, school: fd.school.trim(), subject: fd.subject, form: fd.form, term: fd.term, ppw: preview.ppw };
      store.set("ip:draft", data);
      go(1);
    } catch (err) { showErr(sec, t().errNet); }
    finally { btn.disabled = false; btn.textContent = t().make; }
  });
  function renderPreview() {
    if (!preview || !data) return;
    $("#summary1").textContent = summary(data) + ` · ${data.ppw} ${lang === "sw" ? "vipindi/wiki" : "periods/week"}`;
    // Laid out like the PDF: same 12 columns in the same order, repeated cells merged, headings in the subject's language
    const sw = preview.lang === "sw", esc = (el, k, v) => { const d = document.createElement("div"), h = document.createElement("b"); h.textContent = k + ": "; d.append(h, v); el.appendChild(d); };
    $("#shTitle").textContent = sw ? "AZIMIO LA KAZI" : "SCHEME OF WORK";
    const hd = $("#shHead"); hd.innerHTML = "";
    const L = sw ? ["Jina la Shule", "Jina la Mwalimu", "Somo", "Mwaka", "Muhula", "Kidato"] : ["Name of School", "Teacher's Name", "Subject", "Year", "Term", "Form"];
    [data.school, data.name, data.subject, "2027", data.term === "II" ? "II" : "I", data.form].forEach((v, i) => esc(hd, L[i], v));
    const cols = $("#cols"); cols.innerHTML = ""; COLS.forEach(c => { const th = document.createElement("th"); th.textContent = c[sw ? 2 : 1]; th.style.width = c[3] + "%"; cols.appendChild(th); });
    const tb = $("#rows"); tb.innerHTML = "";
    preview.rows.forEach((r, i) => {
      const tr = tb.insertRow();
      COLS.forEach(([k]) => {
        const same = j => preview.rows[j] && MERGE[k] && MERGE[k].every(x => preview.rows[j][x] === r[x]);
        if (i && same(i - 1)) return;
        const td = tr.insertCell(); td.textContent = r[k] || ""; let n = 1; while (same(i + n)) n++; td.rowSpan = n;
        if (["month", "week", "p"].includes(k)) td.className = "c";
      });
    });
    for (let i = 0; i < 2; i++) { const tr = tb.insertRow(); tr.className = "blur"; tr.setAttribute("aria-hidden", "true"); COLS.forEach(([k]) => { tr.insertCell().textContent = ["month", "week", "p", "remark"].includes(k) ? "" : "Lorem ipsum dolor sit amet"; }); }
    $("#previewNote").textContent = t().previewNote(preview.total);
  }

  // ---------- 2 → 3: payment ----------
  $("#send").addEventListener("click", async () => {
    const sec = $('section[data-step="2"]'), txn = extractTxn($("#txn").value); $("#txn").value = txn;
    const payPhone = $("#payPhone").value.trim();
    if (!validPhone(payPhone)) return showErr(sec, t().errPhone);
    if (txn.length < 6) return showErr(sec, t().errTxn);
    const btn = $("#send"); btn.disabled = true;
    try {
      const res = await rpc("sow_create_order", { o: Object.assign({}, data, { lang, txn, pay_phone: payPhone, pkg }) });
      if (res.error === "txn_used") {
        // Sent twice (or came back later): if this phone owns that order, carry on with it instead of an error
        const f = await rpc("sow_lookup", { p_phone: data.phone, p_txn: txn });
        if (f && f.id && f.status !== "rejected") {
          order = { id: f.id, phone: data.phone, txn, subject: f.subject, form: f.form, term: f.term, status: f.status, token: f.token, pkg: f.pkg, amount: f.amount };
          store.set("ip:order", order);
          if (f.status === "confirmed" && f.token) go(4); else { go(3); setTimeout(poll, 4000); }
          return;
        }
      }
      if (res.error) return showErr(sec, { txn_used: t().errUsed, too_many: t().errMany }[res.error] || t().errInvalid);
      order = { id: res.id, phone: data.phone, txn: res.txn || txn, subject: data.subject, form: data.form, term: data.term, status: "pending", pkg: res.pkg, amount: res.amount };
      store.set("ip:order", order);
      go(3);
      if (res.status === "confirmed") poll();  // the Airtel SMS was already in: open the downloads at once
      else setTimeout(poll, 4000);              // the SMS often arrives a few seconds after the customer
    } catch (e) { showErr(sec, t().errNet); }
    finally { btn.disabled = false; }
  });
  function renderWaiting() { if (order) $("#doneText").textContent = (order.azam ? t().azText : t().doneText)({ txn: order.txn, sum: summary(order) }); }

  // ---------- 2 → 3: direct mobile-money payment (AzamPay) ----------
  fetch("/api/azampay/config").then(r => r.json()).then(c => {
    // In sandbox mode the box shows only for testing, at the page address ending in ?azamtest=1. In live mode everyone sees it.
    if (!c.enabled || (c.mode === "sandbox" && !/[?&]azamtest=1\b/.test(location.search))) return;
    $("#azam").hidden = false; $("#azMode").hidden = c.mode !== "sandbox";
  }).catch(() => {});
  $("#azPay").addEventListener("click", async () => {
    const err = $("#azErr"), btn = $("#azPay"), pp = $("#azPhone").value || (data && data.phone);
    err.hidden = true;
    if (!validPhone(pp)) { err.textContent = t().errPhone; err.hidden = false; return; }
    btn.disabled = true; btn.textContent = t().azBusy;
    try {
      const r = await fetch("/api/azampay/start", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.assign({}, data, { lang, pkg, network: $("#azNet").value, payPhone: pp })) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.id) { err.textContent = j.error === "too_many" ? t().errMany : t().azFail; err.hidden = false; return; }
      order = { id: j.id, phone: data.phone, txn: j.txn, subject: data.subject, form: data.form, term: data.term, status: "pending", azam: true, pkg };
      store.set("ip:order", order);
      go(3);
    } catch (e) { err.textContent = t().errNet; err.hidden = false; }
    finally { btn.disabled = false; renderPrices(); }
  });
  async function poll() {
    if (!order) return;
    try {
      const r = await rpc("sow_lookup", { p_phone: order.phone, p_txn: order.txn });
      if (r.status === "confirmed" && r.token) { order.token = r.token; order.status = "confirmed"; order.pkg = r.pkg; order.amount = r.amount; store.set("ip:order", order); go(4); }
      else if (r.status === "rejected") { order.status = "rejected"; store.set("ip:order", order); $(".wait").textContent = t().stNo; clearInterval(pollTimer); }
    } catch (e) { /* try again on the next tick */ }
  }
  function renderConfirmed() {
    if (!order || !order.token) return;
    $("#summary4").textContent = summary(order);
    $("#dlScheme").href = pdfUrl(order.token, "scheme");
    $("#dlLog").href = pdfUrl(order.token, "logbook"); $("#dlLog").hidden = order.pkg === "scheme";
    // What is still to be sent on WhatsApp (packages), or the package offered to someone who bought only the scheme
    const T = t(), o = { txn: order.txn, sum: summary(order), diff: prices ? tsh(prices.start - (order.amount || prices.scheme)) : "" };
    if (!prices) { $("#nextBox").hidden = true; return; }
    const kind = order.pkg === "start" || order.pkg === "full" ? "next" : order.pkg === "scheme" ? "up" : "";
    $("#nextBox").hidden = !kind; if (!kind) return;
    $("#nextTitle").textContent = kind === "up" ? T.upTitle(o.diff) : T.nextTitle[order.pkg];
    $("#nextText").textContent = kind === "up" ? T.upText : T.nextText;
    $("#nextBtn").textContent = kind === "up" ? T.upBtn : T.nextBtn;
    $("#nextBtn").href = WA + encodeURIComponent(kind === "up" ? T.upMsg(o) : T.nextMsg[order.pkg](o));
  }

  // ---------- 5: download again ----------
  $("#lf").addEventListener("submit", async e => {
    e.preventDefault();
    const sec = $('section[data-step="5"]'), fd = Object.fromEntries(new FormData(e.target)), box = $("#found");
    box.hidden = true;
    if (!validPhone(fd.phone) || fd.txn.trim().length < 6) return showErr(sec, t().errLook);
    try {
      const r = await rpc("sow_lookup", { p_phone: fd.phone, p_txn: extractTxn(fd.txn) });
      if (r.error) return showErr(sec, t().errLook);
      showErr(sec, "");
      const o = { id: r.id, phone: fd.phone, txn: fd.txn.trim().toUpperCase(), subject: r.subject, form: r.form, term: r.term, status: r.status, token: r.token, pkg: r.pkg, amount: r.amount };
      box.innerHTML = `<div><strong></strong><br><span class="muted"></span></div>`;
      $("strong", box).textContent = summary(o);
      $("span", box).textContent = r.status === "confirmed" ? t().stOk : r.status === "rejected" ? t().stNo : t().stWait;
      if (r.status === "confirmed" && r.token) {
        const d = document.createElement("div"); d.className = "dls";
        [["scheme", t().dlShort, "gold"], ["logbook", t().dlLogShort, "secondary"]].filter(x => x[0] !== "logbook" || r.pkg !== "scheme").forEach(([k, l, c]) => { const a = document.createElement("a"); a.className = c; a.href = pdfUrl(r.token, k); a.textContent = "⬇ " + l; d.appendChild(a); });
        if (r.pkg && r.pkg !== "legacy") { const m = document.createElement("button"); m.type = "button"; m.className = "secondary"; m.textContent = lang === "sw" ? "Fungua oda" : "Open order"; m.addEventListener("click", () => go(4)); d.appendChild(m); }
        box.appendChild(d);
      }
      if (r.status !== "rejected") { order = o; store.set("ip:order", o); }
      box.hidden = false;
    } catch (err) { showErr(sec, t().errNet); }
  });

  // ---------- wiring ----------
  $$(".lang button").forEach(b => b.addEventListener("click", () => { lang = b.dataset.lang; store.set("ip:lang", lang); paint(); }));
  $$("[data-go]").forEach(b => b.addEventListener("click", () => go(Number(b.dataset.go))));
  $$("[data-reset]").forEach(b => b.addEventListener("click", () => go(0)));
  $("#goLookup").addEventListener("click", () => {
    go(5);
    if (order) { $('#lf [name=phone]').value = order.phone; $('#lf [name=txn]').value = order.txn; }
  });
  $("#region").addEventListener("change", () => fillDistricts(false));

  fillRegions();
  const draft = store.get("ip:draft");
  if (draft) {
    const f = $("#f");
    ["name", "phone", "school", "subject"].forEach(k => { if (draft[k] != null) f.elements[k].value = draft[k]; });
    const sub = f.elements.subject, so = sub.options[sub.selectedIndex];
    if (!so || so.disabled) sub.selectedIndex = 0;  // the saved subject is paused
    $("#region").value = draft.region || ""; fillDistricts(false); $("#district").value = draft.district || "";
  }
  paint();
  if (draft) { $("#formSel").value = draft.form || "I"; $("#termSel").value = draft.term || "ALL"; syncForms(); }
  loadPrices().then(() => { if (step === 4) renderConfirmed(); }).catch(() => {});
  // resume a request waiting for confirmation
  if (order && order.status === "pending") { go(3); poll(); }
  else go(0);
})();
