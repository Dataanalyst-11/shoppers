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
| `data.js` | Manual data snapshot + optional hard-wired feed URL. Empty now → sample data shows |
| `Dashboard_Export.gs` | Apps Script: live-feed endpoint (`doGet`) + manual data.js export |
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

### Option A — Live feed (recommended: updates itself, ~30 seconds)

The dashboard polls your workbook through the Apps Script web app, so a sale
recorded by an attendant appears on the dashboard within about half a minute —
no repo commits, no downloads.

**One-time setup:**

1. Open your sales workbook in Google Sheets → **Extensions → Apps Script**.
2. Click **+ → Script** and paste the contents of `Dashboard_Export.gs`.
   (Do **not** replace your existing `Code.gs`.)
3. Save. Then **Deploy → New deployment → Web app**:
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**
4. Click Deploy, authorise, and **copy the URL** that ends in `/exec`.
5. Open your dashboard → click **“Connect live feed”** in the bar under the
   title → paste the URL → **Connect**.

Done. The status dot turns green, shows a “Live — next update in Ns” countdown,
and every view (Overview and Visual Analytics) refreshes every 30 seconds and
after each new submission. The URL is remembered in the browser.

> To hard-wire the feed for **every** visitor (not just your browser), also paste
> the same URL into `window.DASHBOARD_FEED_URL = ""` inside `data.js` and commit it.

**How it works:** the dashboard calls `<URL>?feed=sales` for a first snapshot,
then `&after=<last-update>` every 30 seconds, so each poll transfers only the
lines recorded since the last one (usually nothing). Sales rows are append-only
in your design, so merging is exact. If the feed is unreachable, the dashboard
keeps the last good numbers, shows an amber “retrying” status and keeps trying.

**About your existing form deployment:** deploying a new version does not disturb
it — each deployment is a frozen snapshot of the code, so your attendants' form
URL keeps working unchanged. The new deployment serves the feed (and, without
the feed parameter, the same collection form).

**Keep the feed URL private.** Anyone with the `/exec` URL can read the sales
data it returns (it runs as you). Share it only with the dashboard/devices you
trust. To revoke it later, delete that deployment in Apps Script.

### Option B — Manual snapshot (offline fallback)

If you prefer everything static (or you're offline):

1. Menu **Dashboard → Export dashboard data (data.js)** in the Google Sheet.
2. Open the `data.js` file it creates in your Drive root, **File → Download**.
3. In your GitHub repo: **Add file → Upload files**, drag `data.js` in, commit.
4. GitHub Pages redeploys within a minute; refresh the dashboard page.

Both paths read the same five sales sheets with the exact 20 columns your
collection system records (`Timestamp … Notes`). Sales count as income via
**Net_Amount**; Pixie internal transfers (`Transaction_Type = Transfer`) are
shown as stock movements and excluded from revenue, exactly as in your
workbook design.

---

## 3. What the dashboard shows

The page has two tabs (buttons under the title):

**Overview** — the numbers, when you just want the report:
- **Filters** — from/to dates with quick presets (today, last 7/30 days, this/last
  month, this year, all time), per-business-unit pills (Pixie, Butchery, Salon,
  Kinyozi, Freshcuts) and an attendant picker.
- **KPI cards** — net income, gross sales, discounts, transactions, average per
  transaction, daily average, M-Pesa share, and internal transfer value.
- **Unit performance table** — transactions, items, gross, discounts, net and
  revenue share per unit, with totals.
- **Transaction ledger** — every recorded line, searchable and sortable, with a
  **Download CSV** button for the current filtered range.

**Visual Analytics** — the graphs, on their own view:
- Daily net revenue trend, income share by unit, Cash vs M-Pesa split,
  top items & services, attendant performance, transfers to Salon/Kinyozi.
- Charts always follow the same filters — select Pixie on Overview, open Visual
  Analytics, and every chart shows Pixie only.

Everything is computed in the browser — your sales data never leaves your own
GitHub repository.

---

## 4. Preview mode (sample data)

While `data.js` is empty the page generates a realistic **sample dataset locally**
(about twelve weeks of activity using your real Salon/Kinyozi price list). A gold
banner marks it as preview data. The Pixie/Butchery/Freshcuts items in the sample
are illustrative — your real catalogue is whatever you load into
`Product_Service_Master`. The banner disappears as soon as the live feed is
connected or a real `data.js` export is in place. You never need to remove
anything by hand.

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
| Feed says "Feed unreachable" | Check the URL ends in `/exec`; open it directly with `?feed=sales` appended to see the error |
| Feed returns an error page | You must authorise the deployment ("Review permissions" when first deploying); re-deploy if access was changed |
| Feed updates missing new sales | Click **Refresh now**; confirm the new rows exist in the sales sheets (row edits are not pushed — sales are append-only) |
| "Authorisation required" prompt | The web app runs as you; complete the Apps Script authorisation screen once, then re-open the dashboard |
