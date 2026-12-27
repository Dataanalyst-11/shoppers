/* ============================================================
   DASHBOARD DATA FILE
   ------------------------------------------------------------
   TWO ways to feed the dashboard real sales data:

   1) LIVE FEED (recommended — near real-time, no repo updates)
      Open Dashboard_Export.gs in your Apps Script project and
      deploy it as a Web app (Execute as: Me, Access: Anyone),
      then paste the /exec URL below — or click "Connect live
      feed" on the dashboard itself and paste it there.
      The dashboard then polls the workbook every 30 seconds.

   2) MANUAL SNAPSHOT (offline fallback)
      Menu "Dashboard" -> "Export dashboard data (data.js)",
      download the file from Drive and replace THIS file in the
      GitHub repository. Useful if you prefer everything static.

   Expected shapes:

     window.DASHBOARD_FEED_URL = "";  // "" = use data.js / preview
     window.SALES_META = { exportedAt: "...", rowCount: N, source: "Google Sheets" };
     window.SALES_DATA = [
       { Timestamp, Submission_ID, Transaction_Date, Business_Unit,
         Transaction_Type, Item_Category, Item_Name, Quantity,
         Unit_Of_Measure, Pricing_Type, Standard_Unit_Price,
         Actual_Unit_Price, Gross_Amount, Discount_Amount, Net_Amount,
         Transfer_Value, Payment_Method, Attendant,
         Transfer_Destination, Notes }, ...
     ];
   ============================================================ */

// Paste your Apps Script web app /exec URL here (between the quotes)
// to hard-wire the live feed for every viewer of the dashboard.
window.DASHBOARD_FEED_URL = "";

// Last manual snapshot (leave empty when using the live feed).
window.SALES_META = { exportedAt: null, rowCount: 0, source: "stub" };
window.SALES_DATA = [];
