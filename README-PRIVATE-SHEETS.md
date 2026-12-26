# MyFinance: private Google Sheets backend

The public Vercel website must contain **no personal financial records and no Google credentials**. The spreadsheet is owned by your Google account and shared only with a Google service account used by the Vercel server-side API.

## What is in this integration

- `google-apps-script/Code.gs`: creates the structured workbook and fictional demo rows.
- `api/login.js`: password gate that issues an HttpOnly, Secure, SameSite=Strict session cookie.
- `api/dashboard.js`: reads private sheet summaries after authentication.
- `api/transactions.js`: lists and appends validated transactions.
- `api/_lib/sheets.js`: server-side Google Sheets API client.

The browser never receives the service-account private key. Do not put credentials, spreadsheet IDs, real records, or access passwords in `index.html`, GitHub, or a public file.

## 1. Create the private workbook

1. Sign in to the Google account that should own MyFinance.
2. Create a blank Google Sheet.
3. Open **Extensions → Apps Script**.
4. Replace the editor contents with `google-apps-script/Code.gs` from this repository.
5. Save, select `setupMyFinance`, and Run. Approve the requested spreadsheet permissions.
6. Return to the spreadsheet. It creates the structured tabs and fictional demo rows. Keep the spreadsheet's General access set to **Restricted**.

The sample rows are clearly marked DEMO and can be deleted once you are ready. Do not paste real records into this public repository.

## 2. Create a Google service account

1. In Google Cloud Console, create/select a project and enable **Google Sheets API**.
2. Create a service account and generate a JSON key.
3. Copy the service-account email address.
4. Share the spreadsheet with that email as **Editor**. Do not make the spreadsheet public.
5. Keep the JSON key private. Never commit it to GitHub or paste it into chat.

## 3. Configure Vercel environment variables

In Vercel → MyFinance → Settings → Environment Variables, add:

- `GOOGLE_SERVICE_ACCOUNT_JSON`: the complete service-account JSON key as one JSON value.
- `MYFINANCE_SPREADSHEET_ID`: the ID between `/d/` and `/edit` in the private Sheet URL.
- `MYFINANCE_ACCESS_PASSWORD`: a long, unique password used to open the dashboard.
- `MYFINANCE_SESSION_SECRET`: a separate random secret of at least 32 random bytes.

Set them for Production (and Preview only if you intend to use preview deployments). Redeploy after saving.

## 4. API endpoints

- `POST /api/login` with JSON `{"password":"..."}` sets an HttpOnly session cookie.
- `GET /api/dashboard` returns calculated totals and non-demo transactions.
- `GET /api/transactions` lists non-demo transactions.
- `POST /api/transactions` accepts date, type, category, description, amount, accountId and paymentMode.

All data routes require the session cookie. The API rejects invalid transaction input. This is a starter integration, not a bank connection or a complete production security audit.

## Privacy and limitations

- Keep the workbook's sharing restricted. The service account is the only additional editor.
- Never store card CVV, PIN, OTP, banking passwords or full authentication credentials.
- The public GitHub repository contains code only, not your workbook or service-account key.
- Google Sheets API access is server-side. The browser does not call Google directly.
- Statement OCR, file storage, reconciliation workflows, full module CRUD, multi-user access and stronger account recovery are not implemented by this first integration.
- Before using real financial records, enable 2-step verification on the Google account, protect the Vercel account, use a unique dashboard password, and test with fictional data first.
