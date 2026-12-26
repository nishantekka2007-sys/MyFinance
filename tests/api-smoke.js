// Offline API smoke test against an in-memory fake Google Sheet.
// This test never contacts Google and never uses real financial records.
const assert = require("node:assert/strict");
const Module = require("node:module");
const originalLoad = Module._load;

const db = {
  Transactions: [
    ["Transaction_ID","Date","Type","Category","Subcategory","Description","Account_ID","Amount","Payment_Mode","Source","Notes","Created_At"],
    ["DEMO-TX-1","2026-12-01","Income","Salary","","Fictional demo salary","TEST-ACC-1",50000,"Manual","Demo","",""],
    ["TEST-TX-2","2026-12-03","Income","Salary","","Fictional test salary","TEST-ACC-1",7000,"Manual","Test","",""]
  ],
  Accounts: [
    ["Account_ID","Institution_Label","Account_Type","Masked_Reference","Opening_Balance","Current_Balance"],
    ["TEST-ACC-1","Sample Bank","Savings","•••• 1001",0,100000]
  ],
  Loans: [
    ["Loan_ID","Lender_Label","Loan_Type","Masked_Reference","Principal_Outstanding"],
    ["TEST-LOAN-1","Sample Finance","Personal","•••• 2001",20000]
  ],
  Investments: [["Holding_ID","Asset_Type","Provider_Label","Instrument_Label","Units","Average_Cost","Current_Value"]],
  Assets: [["Asset_ID","Asset_Type","Description","Ownership_Share","Purchase_Value","Current_Value"]],
  Liabilities: [["Liability_ID","Type","Provider_Label","Description","Outstanding_Amount"]],
  Goals: [["Goal_ID","Goal_Name","Target_Amount","Current_Amount","Target_Date","Priority","Status"]],
  Workspace_Data: [["Module","Record_ID","Record_Name","Date","Type","Category","Amount","Balance","Status","Details_JSON","Updated_At"]]
};

const fakeGoogle = {
  google: {
    auth: { GoogleAuth: class { constructor() {} } },
    sheets: () => ({
      spreadsheets: {
        values: {
          get: async ({ range }) => {
            const tab = range.match(/^'([^']+)'!/)?.[1];
            return { data: { values: db[tab] || [] } };
          },
          append: async ({ range, requestBody }) => {
            const tab = range.split("'")[1];
            db[tab].push(...requestBody.values);
            return { data: { updates: { updatedRows: requestBody.values.length } } };
          },
          clear: async ({ range }) => {
            const tab=range.split("'")[1]; db[tab]=db[tab].slice(0,1); return {data:{}};
          },
          update: async ({ range, requestBody }) => {
            const tab=range.split("'")[1]; db[tab]=requestBody.values; return {data:{updatedRows:requestBody.values.length}};
          }
        }
      }
    })
  }
};

Module._load = function(request, parent, isMain) {
  if (request === "googleapis") return fakeGoogle;
  return originalLoad.call(this, request, parent, isMain);
};

process.env.GOOGLE_SERVICE_ACCOUNT_JSON = JSON.stringify({ client_email: "fake@example.invalid", private_key: "not-a-real-key" });
process.env.MYFINANCE_SPREADSHEET_ID = "FAKE-SPREADSHEET-ID";
process.env.MYFINANCE_ACCESS_PASSWORD = "local-demo-password";
process.env.MYFINANCE_SESSION_SECRET = "local-only-secret-with-more-than-32-characters";

function response() {
  return {
    statusCode: 200, headers: {}, body: null,
    status(n) { this.statusCode = n; return this; },
    json(v) { this.body = v; return this; },
    setHeader(k, v) { this.headers[k] = v; }
  };
}
async function call(handler, req) {
  const res = response();
  await handler(req, res);
  return res;
}

(async () => {
  const login = require("../api/login");
  const dashboard = require("../api/dashboard");
  const transactions = require("../api/transactions");
  const workspace = require("../api/workspace");

  let res = await call(login, { method: "POST", body: { password: "wrong" } });
  assert.equal(res.statusCode, 401, "wrong password must be rejected");

  res = await call(login, { method: "POST", body: { password: "local-demo-password" } });
  assert.equal(res.statusCode, 200, "valid demo password must authenticate");
  const cookie = res.headers["Set-Cookie"].split(";")[0];

  res = await call(dashboard, { method: "GET", headers: { cookie } });
  assert.equal(res.statusCode, 200, "dashboard should read the fake workbook");
  assert.equal(res.body.mode, "private-sheets");
  assert.equal(res.body.summary.assets, 100000);
  assert.equal(res.body.summary.liabilities, 20000);
  assert.equal(res.body.summary.netWorth, 80000);
  assert.equal(res.body.summary.income, 7000);
  assert.equal(res.body.transactions.length, 1, "DEMO-prefixed transactions must be excluded");
  assert.equal(res.body.transactions[0][5], "Fictional test salary");

  res = await call(transactions, { method: "POST", headers: { cookie }, body: {
    description: "Test transaction", amount: 1250, type: "Expense", date: "2026-12-26", category: "Testing"
  }});
  assert.equal(res.statusCode, 201, "valid transaction should append to the fake workbook");

  res = await call(transactions, { method: "GET", headers: { cookie } });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.transactions.length, 2);
  assert.equal(res.body.transactions[0][5], "Test transaction");

  res = await call(transactions, { method: "POST", headers: { cookie }, body: {
    description: "Bad amount", amount: -1, type: "Expense", date: "2026-12-26"
  }});
  assert.equal(res.statusCode, 400, "negative amounts must be rejected");

  res = await call(transactions, { method: "POST", headers: { cookie }, body: {
    description: "Bad date", amount: 1, type: "Expense", date: "2026-99-99"
  }});
  assert.equal(res.statusCode, 400, "impossible calendar dates must be rejected");

  res = await call(workspace, { method: "PUT", headers: { cookie }, body: { data: {
    transactions: [{id:"cloud-tx-1",date:"2026-12-26",description:"Cloud rent",type:"Expense",category:"Housing",amount:9000,account:"Savings"}],
    accounts: [{id:"cloud-acc-1",name:"Main savings",balance:25000}],
    budgets: [], goals: [], loans: [], cards: [], investments: [], assets: [], insurance: [], tax: []
  }}});
  assert.equal(res.statusCode, 200, "full workspace should save to fake Sheets");
  assert.equal(res.body.recordCount, 2);
  res = await call(workspace, { method: "GET", headers: { cookie } });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.transactions[0].description, "Cloud rent");
  assert.equal(res.body.data.accounts[0].balance, 25000);

  res = await call(dashboard, { method: "GET", headers: {} });
  assert.equal(res.statusCode, 401, "unauthenticated reads must be rejected");

  console.log("PASS: auth, fake Sheets dashboard read, transaction append/read, full-workspace cloud save/restore, invalid amount/date rejection.");
  console.log("FAKE WORKBOOK ONLY: no Google API calls and no real financial data.");
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
