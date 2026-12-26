# MyFinance: private Google Sheets workspace

MyFinance is a personal finance organiser. It is not a bank, regulated account aggregator or bank-feed service. It does not retrieve bank transactions automatically.

## What syncs

After connecting the private workbook, the following record modules save and restore through the `Workspace_Data` sheet: transactions, accounts, budgets, savings goals, loans, credit cards, investments, other assets, insurance and tax records. Add, edit and delete operations are synced automatically. The browser restores the signed-in cloud workspace when the session cookie is still valid.

The overview, net-worth calculations and reports are calculated from the records loaded into the workspace. Statement file selection is still local to the browser: OCR, parsing, reconciliation and cloud document storage are not implemented. Investment valuations are manual, not live market prices. Tax records are a document register, not a tax computation or filing service.

## 1. Create a private workbook

1. Sign in to the Google account that should own MyFinance.
2. Create a blank Google Sheet.
3. Open **Extensions → Apps Script**.
4. Copy `google-apps-script/Code.gs` from this repository into the editor.
5. Save, select `setupMyFinance`, and Run. Approve the spreadsheet permissions.
6. Keep General access set to **Restricted**.

The setup creates structured tabs including `Workspace_Data`. The app stores all module records in this tab with readable columns for module, record name, date, type, category, amount, balance and status, plus a complete JSON detail field. Do not rename or delete this tab.

## 2. Create a Google service account

1. In Google Cloud Console, create or select a project and enable Google Sheets API.
2. Create a service account and generate a JSON key.
3. Share the private spreadsheet with the service-account email as **Editor**.
4. Keep the JSON key private. Never commit it to GitHub or paste it into chat.

## 3. Configure Vercel environment variables

In Vercel → MyFinance → Settings → Environment Variables, add:

- `GOOGLE_SERVICE_ACCOUNT_JSON`: complete service-account JSON key.
- `MYFINANCE_SPREADSHEET_ID`: ID between `/d/` and `/edit` in the private Sheet URL.
- `MYFINANCE_ACCESS_PASSWORD`: a unique dashboard password, not your Google password.
- `MYFINANCE_SESSION_SECRET`: a separate random secret with at least 32 random bytes.

Set them for Production and redeploy. Never put these values in frontend code, GitHub files, screenshots or chat.

## 4. Connect and use

1. Open the deployed MyFinance website.
2. Choose **Connect Google Sheets** and enter the MyFinance dashboard password.
3. If the private sheet already contains MyFinance records, they load into the workspace.
4. If the cloud sheet is empty but this browser has local records, the app asks before uploading them.
5. Add, edit or delete records. Changes are saved locally immediately and then synchronised to the private sheet.
6. Reopen the site on another device and connect using the same dashboard password to load the same workspace.

The sync endpoint replaces only the app's dedicated `Workspace_Data` tab. It does not clear or overwrite the other structured tabs.

## Privacy and limitations

- Never store card CVV, PIN, OTP, full card numbers, bank passwords or authentication secrets.
- Do not use real customer or bank-client data in this personal project.
- The app has not undergone an independent security audit or penetration test. Before real personal records are used, configure MFA on Google and Vercel, use a strong unique dashboard password, restrict workbook sharing, and verify the integration with non-sensitive test records.
- This is not automatic bank synchronisation. Data is user-entered.
- The current sync endpoint writes a snapshot of the app's dedicated data tab. Avoid editing `Workspace_Data` manually while using the app.
