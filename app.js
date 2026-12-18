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
      points: ["Umahiri mkuu na mahususi (main & specific competences) kutoka syllabus ya 2023", "Wiki na vipindi vinafuata kalenda rasmi ya mihula ya 2027", "Logbook bure kwa kila scheme utakayonunua"],
      priceNote: "Somo moja · kidato kimoja · mwaka mzima", lookLink: "Tayari umelipa? Pakua tena", help: "Msaada:",
      steps: ["Taarifa", "Hakiki", "Malipo", "Pakua"],
      title: "Tengeneza Scheme of Work", name: "Jina lako kamili", phone: "Namba ya simu (WhatsApp)", region: "Mkoa", pickRegion: "Chagua mkoa",
      district: "Halmashauri / Wilaya", pickDistrict: "Chagua wilaya", regionFirst: "Chagua mkoa kwanza", school: "Shule yako",
      subject: "Somo", form: "Kidato", term: "Muhula", periods: "Vipindi kwa wiki",
      forms: ["Kidato cha I", "Kidato cha II", "Kidato cha III", "Kidato cha IV"], terms: { ALL: "Mwaka mzima", I: "Muhula wa I", II: "Muhula wa II" },
      ppwPh: "Ukiacha wazi: idadi ya syllabus", calNote: "Tarehe za wiki zinafuata kalenda ya mihula ya 2027 (Waraka wa Elimu Na. 04 wa 2026), pamoja na majaribio, likizo fupi na mitihani.",
      make: "Tengeneza hakiki (bure)", loading: "Inatengeneza…",
      errFill: "Jaza jina, namba ya simu, mkoa, wilaya na shule.", errPhone: "Namba ya simu si sahihi. Mfano: 0712 345 678.", errPeriods: "Vipindi kwa wiki viwe kati ya 1 na 12.", errNet: "Imeshindikana kuunganisha. Angalia intaneti ujaribu tena.",
      ready: "Hakiki ya scheme yako", month: "Mwezi", week: "Wiki",
      previewNote: (n) => `Hii ni mistari 3 kati ya ${n}. PDF kamili ina mistari yote, pamoja na majaribio, likizo na mitihani, na logbook ya bure.`,
      edit: "Badilisha taarifa", payBtn: "Lipia PDF kamili – TSh 2,000", payTitle: "Lipia TSh 2,000", payName: "Jina litakaloonekana", amount: "Kiasi",
      payHow: "Tuma TSh 2,000 kwenye namba ya Airtel Money hapo juu (unaweza kutuma kutoka mtandao wowote). Hakikisha jina linalotokea ni Bahame Njogoma. Ukipokea SMS ya uthibitisho, nakili namba ya muamala (mfano PP261215.1629.HV4795) au bandika SMS nzima hapa chini, mfumo utaichukua namba yenyewe. Malipo yakifika, PDF yako inafunguka yenyewe ndani ya dakika chache.",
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
      azNet: "Mtandao", azPhone: "Namba ya simu ya kulipia", azPay: "Lipa TSh 2,000 sasa", azOr: "au tuma kwa Airtel Money",
      azSandbox: "Hali ya majaribio (sandbox): hakuna pesa halisi itakayokatwa.", azBusy: "Inatuma ombi…",
      azFail: "Ombi la malipo halikufika. Jaribu tena au tuma kwa Airtel Money hapa chini.",
      azText: (o) => `Tumetuma ombi la malipo kwenye simu yako. Weka PIN kuthibitisha. Oda ${o.txn} (${o.sum}) itathibitishwa yenyewe, na vitufe vya kupakua vitatokea.`,
    },
    en: {
      eyebrow: "Teacher documents · O-Level", heroTitle: "A ready-made Scheme of Work in minutes",
      heroSub: "Choose your subject and form, preview for free, then pay to get a print-ready PDF.",
      points: ["Main and specific competences from the 2023 syllabus", "Weeks and periods follow the official 2027 term calendar", "Free logbook with every scheme you buy"],
      priceNote: "One subject · one form · whole year", lookLink: "Already paid? Download again", help: "Help:",
      steps: ["Details", "Preview", "Payment", "Download"],
      title: "Create your Scheme of Work", name: "Your full name", phone: "Phone number (WhatsApp)", region: "Region", pickRegion: "Select region",
      district: "Council / District", pickDistrict: "Select district", regionFirst: "Select a region first", school: "Your school",
      subject: "Subject", form: "Form", term: "Term", periods: "Periods per week",
      forms: ["Form I", "Form II", "Form III", "Form IV"], terms: { ALL: "Whole year", I: "Term I", II: "Term II" },
      ppwPh: "Leave blank: syllabus number", calNote: "Week dates follow the 2027 term calendar (Education Circular No. 04 of 2026), including tests, the short break and examinations.",
      make: "Generate preview (free)", loading: "Generating…",
      errFill: "Fill in your name, phone number, region, district and school.", errPhone: "The phone number is not valid. Example: 0712 345 678.", errPeriods: "Periods per week must be between 1 and 12.", errNet: "Could not connect. Check your internet and try again.",
      ready: "Preview of your scheme", month: "Month", week: "Week",
      previewNote: (n) => `This shows 3 of ${n} rows. The full PDF has every row, with tests, breaks and exams, plus a free logbook.`,
      edit: "Edit details", payBtn: "Pay for full PDF – TSh 2,000", payTitle: "Pay TSh 2,000", payName: "Name shown", amount: "Amount",
      payHow: "Send TSh 2,000 to the Airtel Money number above (you can send from any network). Check that the name shown is Bahame Njogoma. When you get the confirmation SMS, copy the transaction ID (for example PP261215.1629.HV4795) or paste the whole SMS below; the number is picked out for you. Once the payment arrives, your PDF opens by itself within a few minutes.",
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
      azNet: "Network", azPhone: "Phone number to pay from", azPay: "Pay TSh 2,000 now", azOr: "or send by Airtel Money",
      azSandbox: "Test mode (sandbox): no real money will be taken.", azBusy: "Sending request…",
      azFail: "The payment request did not go through. Try again or send by Airtel Money below.",
      azText: (o) => `We sent a payment request to your phone. Enter your PIN to confirm. Order ${o.txn} (${o.sum}) will be confirmed by itself, and the download buttons will appear.`,
    },
  };
  const FORM_CODES = ["I", "II", "III", "IV"];
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  let lang = store.get("ip:lang") === "en" ? "en" : "sw";
  let step = 0, data = null, preview = null, order = store.get("ip:order"), pollTimer = null;
  const t = () => TXT[lang];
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
    const f = $("#formSel"), fv = f.value || "I"; f.innerHTML = ""; FORM_CODES.forEach((c, i) => f.add(new Option(T.forms[i], c))); f.value = fv; syncForms();
    const m = $("#termSel"), mv = m.value || "ALL"; m.innerHTML = ""; ["ALL", "I", "II"].forEach(c => m.add(new Option(T.terms[c], c))); m.value = mv;
    const r = $("#region"), rv = r.value; r.options[0] ? (r.options[0].text = T.pickRegion) : null; r.value = rv;
    fillDistricts(true);
    $("#lipa").textContent = PAY_NUMBER;
    $("#f [name=ppw]").placeholder = T.ppwPh;
    renderSteps(); if (step === 1) renderPreview(); if (step === 3) renderWaiting(); if (step === 4) renderConfirmed();
  }
  // Some subjects start later (Literature in English: Forms III–IV only)
  function syncForms() {
    const s = $("#f [name=subject]"), opt = s.options[s.selectedIndex], f = $("#formSel");
    const ok = ((opt && opt.dataset.forms) || "I,II,III,IV").split(",");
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
    step = n;
    $$("section[data-step]").forEach(s => { s.hidden = Number(s.dataset.step) !== n; });
    $$(".err").forEach(e => { e.hidden = true; });
    renderSteps();
    clearInterval(pollTimer);
    if (n === 3) { renderWaiting(); pollTimer = setInterval(poll, order && order.azam ? 5000 : 8000); }
    if (n === 2 && data && !$("#azPhone").value) $("#azPhone").value = data.phone || "";
    if (n === 2 && data && !$("#payPhone").value) $("#payPhone").value = data.phone || "";
    if (n === 4) renderConfirmed();
    if (n === 1) renderPreview();
    $(".card").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- 0 → 1: details and preview ----------
  $("#f").addEventListener("submit", async e => {
    e.preventDefault();
    const sec = $('section[data-step="0"]'), fd = Object.fromEntries(new FormData(e.target));
    fd.district = $("#district").value;
    if (!fd.name.trim() || !fd.phone.trim() || !fd.region || !fd.district || !fd.school.trim()) return showErr(sec, t().errFill);
    if (!validPhone(fd.phone)) return showErr(sec, t().errPhone);
    const ppw = Number(fd.ppw);
    if (fd.ppw !== "" && !(ppw >= 1 && ppw <= 12)) return showErr(sec, t().errPeriods);
    const btn = $("button[type=submit]", sec); btn.disabled = true; btn.textContent = t().loading;
    try {
      const q = new URLSearchParams({ subject: fd.subject, form: fd.form, term: fd.term }); if (fd.ppw !== "") q.set("ppw", ppw);
      const r = await fetch("/api/preview?" + q); if (!r.ok) throw new Error();
      preview = await r.json();
      data = { name: fd.name.trim(), phone: fd.phone.trim(), region: fd.region, district: fd.district, school: fd.school.trim(), subject: fd.subject, form: fd.form, term: fd.term, ppw: preview.ppw };
      store.set("ip:draft", data);
      go(1);
    } catch (err) { showErr(sec, t().errNet); }
    finally { btn.disabled = false; btn.textContent = t().make; }
  });
  function renderPreview() {
    if (!preview || !data) return;
    $("#summary1").textContent = summary(data) + ` · ${data.ppw} ${lang === "sw" ? "vipindi/wiki" : "periods/week"}`;
    const tb = $("#rows"); tb.innerHTML = "";
    const rows = preview.rows.concat([{}, {}]);
    rows.forEach((r, i) => {
      const tr = tb.insertRow(); if (i >= preview.rows.length) tr.className = "blur";
      const fake = "Lorem ipsum dolor sit amet consectetur";
      [r.month || "—", r.week || "—", r.mc || fake, r.sc || fake, r.act || fake].forEach(v => { tr.insertCell().textContent = v; });
    });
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
      const res = await rpc("sow_create_order", { o: Object.assign({}, data, { lang, txn, pay_phone: payPhone }) });
      if (res.error === "txn_used") {
        // Sent twice (or came back later): if this phone owns that order, carry on with it instead of an error
        const f = await rpc("sow_lookup", { p_phone: data.phone, p_txn: txn });
        if (f && f.id && f.status !== "rejected") {
          order = { id: f.id, phone: data.phone, txn, subject: f.subject, form: f.form, term: f.term, status: f.status, token: f.token };
          store.set("ip:order", order);
          if (f.status === "confirmed" && f.token) go(4); else { go(3); setTimeout(poll, 4000); }
          return;
        }
      }
      if (res.error) return showErr(sec, { txn_used: t().errUsed, too_many: t().errMany }[res.error] || t().errInvalid);
      order = { id: res.id, phone: data.phone, txn: res.txn || txn, subject: data.subject, form: data.form, term: data.term, status: "pending" };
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
        body: JSON.stringify(Object.assign({}, data, { lang, network: $("#azNet").value, payPhone: pp })) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.id) { err.textContent = j.error === "too_many" ? t().errMany : t().azFail; err.hidden = false; return; }
      order = { id: j.id, phone: data.phone, txn: j.txn, subject: data.subject, form: data.form, term: data.term, status: "pending", azam: true };
      store.set("ip:order", order);
      go(3);
    } catch (e) { err.textContent = t().errNet; err.hidden = false; }
    finally { btn.disabled = false; btn.textContent = t().azPay; }
  });
  async function poll() {
    if (!order) return;
    try {
      const r = await rpc("sow_lookup", { p_phone: order.phone, p_txn: order.txn });
      if (r.status === "confirmed" && r.token) { order.token = r.token; order.status = "confirmed"; store.set("ip:order", order); go(4); }
      else if (r.status === "rejected") { order.status = "rejected"; store.set("ip:order", order); $(".wait").textContent = t().stNo; clearInterval(pollTimer); }
    } catch (e) { /* try again on the next tick */ }
  }
  function renderConfirmed() {
    if (!order || !order.token) return;
    $("#summary4").textContent = summary(order);
    $("#dlScheme").href = pdfUrl(order.token, "scheme");
    $("#dlLog").href = pdfUrl(order.token, "logbook");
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
      const o = { id: r.id, phone: fd.phone, txn: fd.txn.trim().toUpperCase(), subject: r.subject, form: r.form, term: r.term, status: r.status, token: r.token };
      box.innerHTML = `<div><strong></strong><br><span class="muted"></span></div>`;
      $("strong", box).textContent = summary(o);
      $("span", box).textContent = r.status === "confirmed" ? t().stOk : r.status === "rejected" ? t().stNo : t().stWait;
      if (r.status === "confirmed" && r.token) {
        const d = document.createElement("div"); d.className = "dls";
        [["scheme", t().dlShort, "gold"], ["logbook", t().dlLogShort, "secondary"]].forEach(([k, l, c]) => { const a = document.createElement("a"); a.className = c; a.href = pdfUrl(r.token, k); a.textContent = "⬇ " + l; d.appendChild(a); });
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
    ["name", "phone", "school", "subject", "ppw"].forEach(k => { if (draft[k] != null) f.elements[k].value = draft[k]; });
    $("#region").value = draft.region || ""; fillDistricts(false); $("#district").value = draft.district || "";
  }
  paint();
  if (draft) { $("#formSel").value = draft.form || "I"; $("#termSel").value = draft.term || "ALL"; syncForms(); }
  // resume a request waiting for confirmation
  if (order && order.status === "pending") { go(3); poll(); }
  else go(0);
})();
