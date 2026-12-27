# Sales Dashboard — live deployment

## What changed
- The dashboard reads the workbook through a live Apps Script JSON feed and refreshes every 30 seconds.
- The feed URL is kept in `sales-dashboard/config.js`, not on the dashboard screen. Viewers cannot paste, change, or store a URL in their browser.
- Removed the large generated demo dataset. Until the feed is connected, the dashboard shows zero/empty values rather than invented transactions.
- The respondent collection form remains the normal page served at the Apps Script `/exec` URL. Dashboard requests use the same endpoint with `?feed=sales`.

## 1. Configure the feed URL
Open `sales-dashboard/config.js` and replace:
`PASTE_APPS_SCRIPT_DASHBOARD_WEB_APP_EXEC_URL_HERE`
with the Apps Script web app `/exec` URL. Commit the code to GitHub and publish GitHub Pages.

This is a public client-side dashboard configuration value, not a password or secret. Do not put API keys, passwords, or private credentials here.

## 2. Add the dashboard export helper to Apps Script
In the Apps Script project attached to the sales workbook:
1. Keep your existing `Code.gs` and `Index.html` form files.
2. Replace the `doGet(e)` function in your project with the `doGet(e)` version in the supplied `Code.gs` file. Keep the rest of your existing form functions unchanged.
3. Add the supplied `Dashboard_Export.gs` file to the same Apps Script project.
4. Save the project.

The single `doGet(e)` serves the collection form for ordinary visits and returns JSON only when `?feed=sales` is requested. `Dashboard_Export.gs` deliberately does not define a second `doGet`.

## 3. Deploy without breaking respondents
Apps Script deployments are versioned snapshots:
1. Leave the existing respondent deployment alone initially; it continues to run its already-deployed version.
2. Create a **new** web app deployment for the combined version:
   - Execute as: **Me**
   - Who has access: **Anyone** (required for a public GitHub Pages dashboard)
3. Copy its `/exec` URL into `sales-dashboard/config.js`.
4. Test the new URL in a browser: `/exec` should show the normal respondent form; `/exec?feed=sales` should return JSON.
5. Test a respondent submission through the existing deployed link. Do not replace that link for attendants unless you deliberately want them moved to the new deployment.

If you later want the respondent link and dashboard feed to share the newest code, you can edit the existing deployment to point at the new version. Otherwise, the existing respondent deployment remains independent and unchanged.

## 4. Files
- `sales-dashboard/index.html` — dashboard interface and analytics
- `sales-dashboard/config.js` — dashboard-only feed URL configuration
- `sales-dashboard/data.js` — empty static fallback (no fabricated demo data)
- `Code.gs` — original form server code with the feed-aware `doGet(e)` entry point
- `Dashboard_Export.gs` — read-only sales feed helper

## Notes
- Dashboard polling is every 30 seconds.
- The feed reads the five sales tabs: Pixie_Sales, Butchery_Sales, Salon_Sales, Kinyozi_Sales, Freshcuts_Sales.
- The feed is read-only; it does not submit or modify sales.
