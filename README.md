# Sales & Income Dashboard

A static management dashboard for the **Retail & Services Sales Collection System** —
Pixie, Butchery, Salon, Kinyozi and Freshcuts. It reports activities and income over
any filtered date range, in a professional dark-navy and gold design.

No server, no build step: it is plain HTML + JavaScript and is made for **GitHub Pages**.

---

## Files in this folder

| File | Purpose |
| --- | --- |
| `index.html` | The dashboard itself (all styling and logic inline) |
| `data.js` | Your sales data. Empty now → the page shows a sample dataset |
| `Dashboard_Export.gs` | Apps Script that generates `data.js` from your Google Sheet |
| `README.md` | This guide |

Optional: `Retail_Sales_Collection_Workbook.xlsx` and `Code.gs` / `Index.html` from your
starter package stay in the Google Sheet — they are not needed in this repository.

---

## 1. Host it on GitHub (GitHub Pages)

### Web browser only (no git commands needed)

1. Sign in at github.com and create a new repository
   (e.g. `sales-dashboard`), **Public** so Pages works on the free plan.
2. On the new repo page click **“uploading an existing file”** (or *Add file → Upload files*).
3. Drag in `index.html`, `data.js`, `README.md` (and `Dashboard_Export.gs` if you want it stored here too).
4. Click **Commit changes**.
5. Go to **Settings → Pages** (left sidebar). Under *Build and deployment*:
   - Source: **Deploy from a branch**
   - Branch: **main**, Folder: **/(root)** → **Save**.
6. Wait about a minute, reload that page — your link appears:
   `https://<your-username>.github.io/sales-dashboard/`

### With git (alternative)

```bash
git clone https://github.com/<your-username>/sales-dashboard.git
cd sales-dashboard
cp /path/to/sales-dashboard/* .
git add .
git commit -m "Add management dashboard"
git push
```

Then enable Pages as in step 5 above.

> Keep `data.js` **next to** `index.html` (same folder) — the page loads it with a relative path.

---

## 2. Feed it your real data

One-time setup:

1. Open your sales workbook in Google Sheets → **Extensions → Apps Script**.
2. In the editor, click **+ → Script** and paste the contents of `Dashboard_Export.gs`.
   (Do **not** replace your existing `Code.gs`.)
3. Save, then reload the spreadsheet tab. A **Dashboard** menu appears.

Every time you want to refresh the dashboard:

1. Menu **Dashboard → Export dashboard data (data.js)**.
2. Confirm — the script bundles all five sales sheets into one `data.js` in your
   Google Drive root and shows you the file link.
3. Open the link, **File → Download** to your computer.
4. In your GitHub repo: **Add file → Upload files**, drag `data.js` in
   (it replaces the old one), **Commit changes**.
5. GitHub Pages redeploys automatically within a minute; refresh the dashboard page.

The export writes exactly the 20 columns your collection system records
(`Timestamp … Notes`). Sales count as income via **Net_Amount**; Pixie internal
transfers (`Transaction_Type = Transfer`) are shown as stock movements and are
excluded from revenue, exactly as in your workbook design.

---

## 3. What the dashboard shows

- **Filters** — from/to dates with quick presets (today, last 7/30 days, this/last
  month, this year, all time), per-business-unit pills and an attendant picker.
- **KPI cards** — net income, gross sales, discounts, transactions, average per
  transaction, daily average, M-Pesa share, and internal transfer value.
- **Charts** — daily net revenue trend, income share by unit, Cash vs M-Pesa,
  top items & services, attendant performance, transfers to Salon/Kinyozi.
- **Unit performance table** — transactions, items, gross, discounts, net and
  revenue share per unit, with totals.
- **Transaction ledger** — every recorded line, searchable and sortable, with a
  **Download CSV** button for the current filtered range.

Everything is computed in the browser — your sales data never leaves your own
GitHub repository.

---

## 4. Preview mode (sample data)

While `data.js` is empty the page generates a realistic **sample dataset locally**
(about twelve weeks of activity using your real Salon/Kinyozi price list). A gold
banner marks it as preview data. The Pixie/Butchery/Freshcuts items in the sample
are illustrative — your real catalogue is whatever you load into
`Product_Service_Master`. The banner disappears as soon as a real `data.js`
export is in place. You never need to remove anything by hand.

---

## 5. Customising

- **Colours** — the palette lives in the `:root` block at the top of `index.html`
  (`--gold`, `--bg`, `--panel`, …).
- **Business name / title** — edit the `<h1>` and subtitle in the hero section.
- **Currency** — amounts are formatted with `Intl.NumberFormat("en-KE", …)`
  (Kenyan Shillings); change the locale there if needed.
- Charts use the Chart.js CDN (`cdn.jsdelivr.net`). If your viewers are fully
  offline the KPI cards and tables still work; only the charts and the two Google
  Fonts need internet access.

## 6. Troubleshooting

| Symptom | Fix |
| --- | --- |
| Page loads but no data | Check `data.js` sits next to `index.html`; open the browser console (F12) for errors |
| Charts missing | Chart.js CDN was blocked — the tables still show all figures |
| Dates look shifted | Confirm the sheet's `Transaction_Date` column holds real dates (the export handles this) |
| Export menu missing | Reload the spreadsheet tab after saving `Dashboard_Export.gs` |
| Old numbers shown | Hard-refresh the page (Ctrl/Cmd + Shift + R) — GitHub Pages can cache for a minute |
