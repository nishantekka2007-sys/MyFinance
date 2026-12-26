# MyFinance: private Google Sheets integration

MyFinance is a personal finance organiser. It is not a bank, does not connect to bank accounts, and does not verify balances with financial institutions.

## Current product status

- The default website starts empty.
- **Load presentation demo** loads fictional transactions in an isolated browser-only demo mode. The header explicitly labels this as a simulated Google Sheets dataset. It does not create or connect to a real Google Sheet.
- Exiting the demo restores the user's normal local records. Demo transactions are stored separately and are not sent to the private Sheets API.
- Local mode stores transactions in this browser only. It does not sync across devices.
- Private Google Sheets mode supports password-gated dashboard reads and adding transactions. It requires the user to configure the Google service account, private workbook and Vercel environment variables below.
- Other modules are currently an interface/roadmap and are not all backed by complete create, edit, delete and validation workflows. Statement OCR, bank synchronisation, reconciliation, multi-user roles, and audited financial reporting are not implemented.

## 1. Create the private workbook

1. Sign in to the Google account that should own MyFinance.
2. Create a blank Google Sheet.
3. Open **Extensions → Apps Script**.
4. Replace the editor contents with `google-apps-script/Code.gs` from this repository.
5. Save, select `setupMyFinance`, and Run. Approve the requested spreadsheet permissions.
6. Keep the spreadsheet's General access set to **Restricted**.

The setup creates the workbook tabs and headers only. It does not add sample financial records. The helper removes rows explicitly marked with a `DEMO-` ID prefix and leaves other rows untouched.

## 2. Create a Google service account

1. In Google Cloud Console, create/select a project and enable **Google Sheets API**.
2. Create a service account and generate a JSON key.
3. Copy the service-account email address.
4. Share the private spreadsheet with that email as **Editor**. Do not make the spreadsheet public.
5. Keep the JSON key private. Never commit it to GitHub or paste it into chat.

## 3. Configure Vercel environment variables

In Vercel → MyFinance → Settings → Environment Variables, add:

- `GOOGLE_SERVICE_ACCOUNT_JSON`: the complete service-account JSON key as one JSON value.
- `MYFINANCE_SPREADSHEET_ID`: the ID between `/d/` and `/edit` in the private Sheet URL.
- `MYFINANCE_ACCESS_PASSWORD`: a long, unique password used to open the dashboard.
- `MYFINANCE_SESSION_SECRET`: a separate random secret of at least 32 random bytes.

Set them for Production (and Preview only if you intend to use preview deployments). Redeploy after saving. Do not share these secrets in chat, GitHub, screenshots or public documents.

## 4. Current API endpoints

- `POST /api/login` with JSON `{"password":"..."}` sets an HttpOnly session cookie.
- `GET /api/dashboard` returns calculated totals and non-demo transactions.
- `GET /api/transactions` lists non-demo transactions.
- `POST /api/transactions` appends a validated transaction.

All data routes require the session cookie. The service-account key stays server-side.

## Privacy and safe use

- Keep the workbook's sharing restricted. The service account should be the only additional editor.
- Never store card CVV, PIN, OTP, banking passwords, UPI PINs or full authentication credentials.
- Do not use real customer or bank-client data in this personal project.
- Do not treat manually entered figures as bank-verified balances.
- The current password gate and API are a starter integration, not a completed security audit or a bank-grade control environment.
- Before storing personal financial records, protect the Google and Vercel accounts with strong unique passwords and multi-factor authentication, and test the full flow using fictional data.
