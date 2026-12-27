/* ============================================================
   SALES DATA FILE
   ------------------------------------------------------------
   This file feeds the dashboard. It is currently EMPTY, so the
   page shows a generated sample dataset (preview mode).

   To load your real numbers:
     1. Open your Google Sheet (the one with Code.gs).
     2. Menu "Dashboard" -> "Export dashboard data (data.js)"
        (add Dashboard_Export.gs to your Apps Script project first).
     3. Download data.js from your Google Drive.
     4. Replace THIS file in your GitHub repository with it.
        (Repository -> Add file -> Upload files -> drag data.js
         -> Commit changes. GitHub Pages redeploys automatically.)

   Expected shape (produced by Dashboard_Export.gs):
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

window.SALES_META = { exportedAt: null, rowCount: 0, source: "stub" };
window.SALES_DATA = [];
