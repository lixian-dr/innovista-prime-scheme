// Tells the page whether direct mobile-money payment (AzamPay) is switched on, and in which mode.
const { enabled, mode } = require("../_lib/azampay.js");

module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ enabled: enabled(), mode: enabled() ? mode() : null });
};
