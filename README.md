# Scheme of Work – Innovista Prime

Public page where any O-Level teacher makes a 2027 Scheme of Work (Biology, Chemistry, Physics, Mathematics, English, Kiswahili, History, Geography, Historia ya Tanzania na Maadili, Computer Science, Bible Knowledge, Elimu ya Dini ya Kiislamu, Business Studies, Book-keeping, Theatre Arts, Literature in English and Fasihi ya Kiswahili (Forms III–IV only); Forms I–IV):
fill in details → free 3-row preview → choose a package and pay by Airtel Money to 0692 219 480 (Bahame Njogoma) and enter the transaction ID → the owner confirms →
the teacher downloads the Scheme of Work PDF (and, with a package, the Subject Log Book PDF). Kiswahili and English.

**Form IV is closed for 2027** (it still follows the old syllabus; the Form IV rows here are from the 2023 syllabus). `OPEN_FORMS` in `app.js` and `api/_lib/shop.js` controls it.

## Files

| File | Purpose |
|---|---|
| `index.html`, `app.js`, `style.css`, `regions.js` | The public page (regions → districts list in `regions.js`) |
| `admin.html` | Owner page: confirm or reject payments. Sign in with the Innovista Shule owner account |
| `core.js` | Calendar placement and PDF layouts — **same file as the Teaching Planner** (copy it over when it changes there) |
| `api/preview.js` | Returns only the first 3 rows and the row count |
| `api/pdf.js` | Builds the PDF on the server for a confirmed order (`?token=…&doc=scheme|logbook`) |
| `api/_lib/syllabus.json` | Syllabus rows: science subjects, and Forms I–II of History, Geography and English, from the Teaching Planner (with textbook pages); the rest built from the TIE 2023 syllabus PDFs (Swahili-medium subjects carry "lang": "sw" and print in Kiswahili) — keep this repository **private** |
| `api/_lib/shop.js` | 2027 term calendar, shared helpers |

## Orders (Supabase, same project as Innovista Shule)

Table `sow_orders` has row-level security with no direct access; everything goes through functions:
`sow_create_order` (page), `sow_lookup` (phone + transaction ID → status, and the download token once confirmed),
`sow_by_token` (PDF function), `sow_admin_list` / `sow_admin_set` (system owner only, `srs_is_owner()`).
A transaction ID can be used only once. Confirming creates a secret 64-character download token; moving an order back to pending removes it.

## Packages and prices

| `pkg` | What |
|---|---|
| `scheme` | Scheme only, no logbook (usual price, or the offer price until its last day) |
| `start` | Scheme + logbook + first-topic lesson plans (sent on WhatsApp) |
| `full` | Scheme + logbook + all notes of the form (sent on WhatsApp) |
| `legacy` | Orders from before 28 Dec 2026: scheme + logbook, TSh 2,000 |

The owner changes prices, the offer and the finished-notes list on `admin.html` ("Bei na ofa"). They live in the one-row table `sow_settings`.
`sow_price` sets the amount on an order; `sow_prices` is what this shop and innovistaprime.com show; `sow_admin_prices_set` saves (owner only).
After a customer pays the difference, the owner moves the order to `start` in the admin page (`sow_admin_pkg`). SQL: `db/`.

## Settings

`LIPA_NAMBA` at the top of `app.js`. The term calendar is `CAL` in `api/_lib/shop.js`.

Deployed on Vercel; every push to `main` goes live. Innovista Prime · WhatsApp 0692 219 480

## Direct mobile-money payment (AzamPay)

Optional second way to pay, shown on the payment step only when the AzamPay settings below exist in Vercel. In sandbox mode it shows only at `/?azamtest=1` (for testing); with `AZAMPAY_ENV=live` every customer sees it.
Flow: `api/azampay/start` creates an order (`txn` = `AZP-…`, `pay_method` = `azampay`) and sends the payment request to the
customer's phone → AzamPay calls `api/azampay/callback?k=…` → `sow_azam_result` confirms the order only if it is a pending
AzamPay order and the amount is at least the price → the page (polling `sow_lookup`) shows the download buttons.
The Airtel Money flow (it replaced the old Lipa Namba, which was closed in Dec 2026) and the admin page are unchanged; the owner can still confirm or reject any order by hand.

Vercel Environment Variables (never in the code):

| Name | Value |
|---|---|
| `AZAMPAY_ENV` | `sandbox` (later `live`) |
| `AZAMPAY_APP_NAME`, `AZAMPAY_CLIENT_ID`, `AZAMPAY_CLIENT_SECRET` | From the AzamPay portal |
| `AZAMPAY_API_KEY` | The portal's API key / token, if shown |
| `AZAMPAY_CALLBACK_KEY` | Random text; the portal's Callback URL is `https://scheme.innovistaprime.com/api/azampay/callback?k=<this>` |
| `AZAMPAY_CALLBACK_PASSWORD` | Optional: only if AzamPay gives a callback password |
| `SOW_SERVER_KEY` | Same value as `server_key` in the private table `sow_secrets` |

Database (migration `sow_azam_payments`): columns `pay_method`, `provider`, `pay_ref`, `pay_note`; table `sow_secrets`
(no direct access); functions `sow_azam_create` and `sow_azam_result`, which refuse to run without the server key.

## Automatic confirmation from Airtel Money SMS

The owner's Android phone (line 0692 219 480) runs the free app **SMS to URL Forwarder** (F-Droid, `tech.bogomolov.incomingsmsgateway`),
set to forward SMS from `AirtelMoney` to `https://scheme.innovistaprime.com/api/sms?k=<sms_key>`.
`api/sms.js` reads "Umepokea …" messages (`api/_lib/airtelsms.js`: amount, transaction ID, sender) and calls `sow_sms_in`,
which checks the key against `sow_secrets.sms_key`, saves the payment once in `sow_sms`, and confirms the pending order whose
transaction ID matches (dots and spaces ignored) when the amount is at least the price. `sow_create_order` also checks `sow_sms`
right away, so an SMS that arrives before the customer submits still counts. A short payment is not confirmed; it gets a note for
the owner. Everything else (admin page, manual confirm/reject) is unchanged.
