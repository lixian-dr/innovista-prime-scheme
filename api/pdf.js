// Download the paid PDF. Needs the secret token that the database gives only to a confirmed order.
// ?token=...&doc=scheme|logbook
const PdfPrinter = require("pdfmake");
const vfs = require("pdfmake/build/vfs_fonts.js");
const { Core, YEAR, FNAME, SYLLABUS, check, ctxFor, rpc } = require("./_lib/shop.js");
const FSW = { I: "Kwanza", II: "Pili", III: "Tatu", IV: "Nne" };
function docName(order, kind) {
  if (SYLLABUS.subjects[order.subject].lang === "sw") return `${order.subject} Kidato cha ${FSW[order.form]} ${kind === "logbook" ? "Daftari la Kumbukumbu za Somo" : "Azimio la Kazi"} ${YEAR}`;
  return `${order.subject} Form ${FNAME[order.form]} ${kind === "logbook" ? "Subject Log Book" : "Scheme of Work"} ${YEAR}`;
}

const vfsData = (vfs.pdfMake && vfs.pdfMake.vfs) || vfs.vfs || vfs;
const font = n => Buffer.from(vfsData[n], "base64");
const printer = new PdfPrinter({ Roboto: { normal: font("Roboto-Regular.ttf"), bold: font("Roboto-Medium.ttf"), italics: font("Roboto-Italic.ttf"), bolditalics: font("Roboto-MediumItalic.ttf") } });

function render(doc) {
  return new Promise((resolve, reject) => {
    const pdf = printer.createPdfKitDocument(doc), parts = [];
    pdf.on("data", c => parts.push(c)); pdf.on("end", () => resolve(Buffer.concat(parts))); pdf.on("error", reject);
    pdf.end();
  });
}
const layout = doc => render(doc).then(() => undefined);

async function build(order, kind) {
  const ctx = ctxFor(order);
  const doc = kind === "logbook" ? await Core.logbookDocStable(ctx, layout) : await Core.schemeDocStable(ctx, layout);
  // Lock the file: it opens and prints normally, but editing, copying text and converting are not allowed.
  // The owner password is random and thrown away, so nobody (not even we) can unlock it later.
  doc.version = "1.7ext3";  // AES-256 encryption
  doc.ownerPassword = require("crypto").randomBytes(24).toString("hex");
  doc.permissions = { printing: "highResolution", modifying: false, copying: false, annotating: false, fillingForms: false, contentAccessibility: true, documentAssembly: false };
  doc.info = { title: docName(order, kind), author: "Innovista Prime", creator: "Innovista Prime" };
  return render(doc);
}

module.exports = async (req, res) => {
  const q = req.query || {};
  const token = String(q.token || ""), kind = q.doc === "logbook" ? "logbook" : "scheme";
  if (!/^[0-9a-f]{40,80}$/.test(token)) { res.status(400).send("Kiungo si sahihi / Invalid link"); return; }
  let order;
  try { order = await rpc("sow_by_token", { p_token: token }); }
  catch (e) { res.status(503).send("Jaribu tena baadaye / Try again later"); return; }
  if (!order || !check(order.subject, order.form, order.term)) { res.status(404).send("Oda haijathibitishwa au haipo / Order not confirmed or not found"); return; }
  if (kind === "logbook" && order.pkg === "scheme") { res.status(403).send("Logbook ipo kwenye vifurushi / The logbook comes with the packages"); return; }
  try {
    const pdf = await build(order, kind);
    const name = `${docName(order, kind)}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `${q.view ? "inline" : "attachment"}; filename="${name}"`);
    res.setHeader("Cache-Control", "private, no-store");
    res.status(200).send(pdf);
  } catch (e) {
    res.status(500).send("Imeshindikana kutengeneza PDF / Could not make the PDF");
  }
};
module.exports.build = build;
