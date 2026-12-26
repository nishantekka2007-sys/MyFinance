# MyFinance: private Google Sheets backend

MyFinance is a personal finance organiser. It is **not a bank, account aggregator, regulated banking channel, or financial-advice service**. It does not connect to bank accounts automatically.

## Current product behaviour

- The website includes a clearly labelled fictional demo workspace for presentations.
- Demo records are invented and stored in the current browser's local storage. They are not real customer or bank records.
- Settings lets you load the fictional demo or clear the local workspace.
- Transactions, accounts, budgets, savings goals, loans, credit cards, investments, other assets, insurance, tax-document register, net worth, reports and the FIRE calculator have local browser workflows.
- CSV export is available for individual tables and a JSON backup is available for the full workspace.
- Statement selection is local only. OCR, statement parsing, reconciliation and cloud document storage are not implemented.
- Market valuations are manual entries, not live prices.
- Tax records are a document register, not tax calculation or filing.
- The Google Sheets API currently supports authenticated dashboard reads and transaction append/list. Other modules remain browser-local until their API endpoints are implemented.

## 1. Create a private workbook

1. Sign in to the Google account that should own the workbook.
2. Create a blank Google Sheet.
3. Open **Extensions → Apps Script**.
4. Copy `google-apps-script/Code.gs` from this repository into the editor.
5. Save, select `setupMyFinance`, and Run. Approve the spreadsheet permissions.
6. Keep the spreadsheet's General access set to **Restricted**.

The setup creates structured tabs with headers and settings. It does not insert sample account or transaction records. It only removes rows whose first-column ID explicitly begins with `DEMO-`.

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

Set them for the intended environment and redeploy. Never put these values in frontend code, GitHub files, screenshots or chat.

## 4. API coverage

- `POST /api/login`: checks the dashboard password and issues an HttpOnly, Secure, SameSite=Strict session cookie.
- `GET /api/dashboard`: reads the current summary from the private workbook.
- `GET /api/transactions`: lists non-demo transactions.
- `POST /api/transactions`: validates and appends a transaction.

Only the listed endpoints are currently backed by Google Sheets. Do not assume the other modules sync to the workbook.

## 5. Run the offline backend smoke test

Run:

```sh
npm install
npm test
```

The test replaces the Google API client with an in-memory fake workbook. It checks password rejection and success, authenticated dashboard reads, filtering of DEMO-prefixed rows, transaction append/list, and invalid-amount rejection. It does not contact Google and does not use a real spreadsheet.

## Privacy and limitations

- Do not store card CVV, PIN, OTP, full card numbers, bank passwords or authentication secrets.
- The sample workspace is fictional and is intended only for demonstration.
- Local browser data is not a substitute for a backed-up private database.
- This code has not undergone an independent security audit or penetration test.
- Rate limiting, multi-user roles, comprehensive audit controls, account recovery, CSRF defence beyond SameSite cookie settings, statement OCR, secure document storage, bank integrations and full cloud CRUD for all modules are not implemented.
- Before entering real financial records, secure the Google and Vercel accounts with MFA, use a strong unique dashboard password, configure the restricted workbook, and verify the integration with non-sensitive test records first.
