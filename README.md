# Scheme of Work – Innovista Prime

Public page where any O-Level teacher makes a 2027 Scheme of Work (Biology, Chemistry, Physics, Mathematics, Forms I–IV):
fill in details → free 3-row preview → pay TSh 2,000 by Airtel Lipa Namba and enter the transaction ID → the owner confirms →
the teacher downloads the Scheme of Work PDF and a free Subject Log Book PDF. Kiswahili and English.

## Files

| File | Purpose |
|---|---|
| `index.html`, `app.js`, `style.css`, `regions.js` | The public page (regions → districts list in `regions.js`) |
| `admin.html` | Owner page: confirm or reject payments. Sign in with the Innovista Shule owner account |
| `core.js` | Calendar placement and PDF layouts — **same file as the Teaching Planner** (copy it over when it changes there) |
| `api/preview.js` | Returns only the first 3 rows and the row count |
| `api/pdf.js` | Builds the PDF on the server for a confirmed order (`?token=…&doc=scheme|logbook`) |
| `api/_lib/syllabus.json` | Syllabus rows for the four subjects (from the Teaching Planner) — keep this repository **private** |
| `api/_lib/shop.js` | 2027 term calendar, shared helpers |

## Orders (Supabase, same project as Innovista Shule)

Table `sow_orders` has row-level security with no direct access; everything goes through functions:
`sow_create_order` (page), `sow_lookup` (phone + transaction ID → status, and the download token once confirmed),
`sow_by_token` (PDF function), `sow_admin_list` / `sow_admin_set` (system owner only, `srs_is_owner()`).
A transaction ID can be used only once. Confirming creates a secret 64-character download token; moving an order back to pending removes it.

## Settings

`LIPA_NAMBA` at the top of `app.js`. The term calendar is `CAL` in `api/_lib/shop.js`.

Deployed on Vercel; every push to `main` goes live. Innovista Prime · WhatsApp 0692 219 480
