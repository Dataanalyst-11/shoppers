/**
 * DASHBOARD EXPORT + LIVE FEED — add this file to your existing Apps Script project.
 *
 * It gives your dashboard two ways to read the sales workbook:
 *
 * 1) LIVE FEED (recommended — near real-time)
 *    Paste this file next to your Code.gs, then: Deploy > New deployment >
 *    Web app  (Execute as: Me, Who has access: Anyone) and copy the /exec URL.
 *    The dashboard polls that URL every 30 seconds:
 *       <URL>?feed=sales                 -> all sales lines
 *       <URL>?feed=sales&after=<ISO>     -> only lines newer than <after>
 *    Each line carries _sheet/_row so new submissions merge cleanly into what
 *    the dashboard already loaded. Your existing form deployment keeps working
 *    exactly as before — deployments are frozen snapshots, and doGet falls
 *    through to the original Index form when the feed parameter is absent.
 *
 * 2) MANUAL EXPORT (offline fallback)
 *    Menu "Dashboard" -> "Export dashboard data (data.js)" writes a data.js
 *    file to your Drive. Download it and replace data.js in the GitHub repo —
 *    useful when you prefer not to connect the live feed.
 *
 * Both paths read the same five sheets (Pixie_Sales, Butchery_Sales,
 * Salon_Sales, Kinyozi_Sales, Freshcuts_Sales) with the exact 20-column
 * schema written by Code.gs.
 */

var DASHBOARD_UNITS = ["Pixie", "Butchery", "Salon", "Kinyozi", "Freshcuts"];
var DASHBOARD_SALES_SHEETS = {
  Pixie: "Pixie_Sales",
  Butchery: "Butchery_Sales",
  Salon: "Salon_Sales",
  Kinyozi: "Kinyozi_Sales",
  Freshcuts: "Freshcuts_Sales"
};
// Field order used in the exported objects (matches the dashboard).
var DASHBOARD_FIELDS = [
  "Timestamp", "Submission_ID", "Transaction_Date", "Business_Unit", "Transaction_Type",
  "Item_Category", "Item_Name", "Quantity", "Unit_Of_Measure", "Pricing_Type",
  "Standard_Unit_Price", "Actual_Unit_Price", "Gross_Amount", "Discount_Amount",
  "Net_Amount", "Transfer_Value", "Payment_Method", "Attendant", "Transfer_Destination", "Notes"
];
var NUMERIC_FIELDS = ["Quantity", "Standard_Unit_Price", "Actual_Unit_Price",
  "Gross_Amount", "Discount_Amount", "Net_Amount", "Transfer_Value"];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Dashboard")
    .addItem("Export dashboard data (data.js)", "exportDashboardData")
    .addToUi();
}

/* ---------- web app entry point ---------- */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.feed === "sales") {
    const payload = dashboardFeed_(p.after);
    return ContentService
      .createTextOutput(JSON.stringify(payload))
      .setMimeType(ContentService.MimeType.JSON);
  }
  // No feed parameter -> serve the collection form exactly like Code.gs did,
  // so a new deployment can double as both form and feed.
  return HtmlService.createHtmlOutputFromFile("Index")
    .setTitle("Retail & Services Sales Collection")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* ---------- live feed payload ---------- */
function dashboardFeed_(afterIso) {
  const rows = collectDashboardSalesRows_();
  let full = true;
  let after = null;
  if (afterIso) {
    after = new Date(afterIso);
    if (!isNaN(after.getTime())) {
      full = false;
      // Sales are append-only (Code.gs never edits or deletes rows), so
      // returning everything newer than the cursor is a safe merge.
      const filtered = rows.filter(function (r) { return new Date(r.Timestamp) > after; });
      return { ok: true, full: false, generatedAt: new Date().toISOString(), rowCount: filtered.length, sales: filtered };
    }
  }
  return { ok: true, full: true, generatedAt: new Date().toISOString(), rowCount: rows.length, sales: rows };
}

/* ---------- shared row collection ---------- */
function collectDashboardSalesRows_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = Session.getScriptTimeZone();
  const rows = [];

  DASHBOARD_UNITS.forEach(function (unit) {
    const sheet = ss.getSheetByName(DASHBOARD_SALES_SHEETS[unit]);
    if (!sheet) return; // skip a missing sheet rather than failing the whole export
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) return; // headers only, nothing to export

    const values = sheet.getRange(1, 1, lastRow, DASHBOARD_FIELDS.length).getValues();
    const headers = values[0].map(function (h) { return String(h).trim(); });
    const col = {}; // map header name -> column index (robust to column order)
    DASHBOARD_FIELDS.forEach(function (f) { col[f] = headers.indexOf(f); });
    if (col.Transaction_Date < 0 || col.Business_Unit < 0 || col.Item_Name < 0) {
      throw new Error("Sheet " + sheet.getName() + " does not contain the expected sales headers. Do not rename the sales tabs.");
    }

    for (let r = 1; r < values.length; r++) {
      const row = values[r];
      if (!row[col.Transaction_Date] && !row[col.Submission_ID]) continue; // blank line
      const obj = {};
      DASHBOARD_FIELDS.forEach(function (f) {
        const v = row[col[f]];
        if (f === "Timestamp") {
          obj[f] = v instanceof Date ? v.toISOString() : (v === null || v === undefined ? "" : String(v));
        } else if (f === "Transaction_Date") {
          obj[f] = v instanceof Date ? Utilities.formatDate(v, tz, "yyyy-MM-dd") : String(v || "").slice(0, 10);
        } else if (NUMERIC_FIELDS.indexOf(f) >= 0) {
          const n = Number(v);
          obj[f] = isFinite(n) ? n : 0;
        } else {
          obj[f] = v === null || v === undefined ? "" : String(v);
        }
      });
      // Stable identity for the live-feed merge: sheet name + physical row.
      obj._sheet = DASHBOARD_SALES_SHEETS[unit];
      obj._row = r + 1;
      obj._key = obj._sheet + ":" + obj._row;
      rows.push(obj);
    }
  });

  return rows;
}

/* ---------- manual export (fallback path) ---------- */
function exportDashboardData() {
  const tz = Session.getScriptTimeZone();
  const rows = collectDashboardSalesRows_();

  if (!rows.length) {
    SpreadsheetApp.getUi().alert("No sales rows found in the five sales sheets, so no export was written.\n\nRecord a few sales first (or test-submit from the collection form), then run this export again.");
    return;
  }

  const payload =
    "// Generated by Dashboard_Export.gs on " + Utilities.formatDate(new Date(), tz, "yyyy-MM-dd HH:mm") + " — " + rows.length + " lines\n" +
    "window.SALES_META = { exportedAt: \"" + new Date().toISOString() + "\", rowCount: " + rows.length + ", source: \"Google Sheets\" };\n" +
    "window.SALES_DATA = " + JSON.stringify(rows) + ";\n";

  // Reuse an existing data.js in the Drive root so exports do not pile up.
  const files = DriveApp.getFilesByName("data.js");
  let file = null;
  while (files.hasNext()) {
    const f = files.next();
    if (f.getParents().hasNext()) continue; // only root-level files
    if (!file) { file = f; } else { f.setTrashed(true); }
  }
  if (file) { file.setContent(payload); } else { file = DriveApp.createFile("data.js", payload, MimeType.PLAIN_TEXT); }

  const url = file.getUrl();
  SpreadsheetApp.getUi().alert(
    "Export complete.\n\n" + rows.length + " sales line(s) written to data.js in your Google Drive root.\n\n" +
    "Tip: for automatic updates, connect the dashboard to the live feed instead (see the README — Deploy > New deployment > Web app, then paste the /exec URL into the dashboard's Connect live feed panel).\n\n" +
    "Manual steps if you still want them:\n" +
    "1. Open the file: " + url + "\n" +
    "2. Download it (File > Download) to your computer.\n" +
    "3. In your GitHub repository, upload it to replace the existing data.js (Add file > Upload files > Commit changes)."
  );
}
