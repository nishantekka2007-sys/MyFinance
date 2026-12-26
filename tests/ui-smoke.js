// Browser-workflow smoke tests using a lightweight DOM stub.
// These exercise the inline app logic without a real browser or real financial data.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync("index.html", "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.ok(scripts.length, "inline application script must exist");

const nodes = new Map();
function node(id) {
  if (!nodes.has(id)) {
    const listeners = {};
    nodes.set(id, {
      id, value: "", textContent: "", innerHTML: "", disabled: false,
      listeners,
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener(type, fn) { listeners[type] = fn; },
      click() {}
    });
  }
  return nodes.get(id);
}
const storage = new Map();
const document = {
  getElementById: node,
  querySelectorAll: () => [],
  querySelector: () => null,
  createElement: () => ({ click() {}, set href(v) {}, set download(v) {} })
};
const context = {
  document,
  window: { scrollTo() {} },
  localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k,v) => storage.set(k,String(v)) },
  confirm: () => true,
  setTimeout: () => 0,
  Blob,
  URL,
  Date,
  Math,
  Number,
  String,
  Array,
  Object,
  JSON,
  console
};
vm.createContext(context);
for (const script of scripts) new vm.Script(script[1]).runInContext(context);

const run = code => vm.runInContext(code, context);
assert.equal(run("mode"), "demo", "first launch should load the fictional demo workspace");
assert.equal(run("data.transactions.length"), 32, "first launch should preload the complete demo transaction set");
assert.ok(run("data.accounts.length") >= 4 && run("data.budgets.length") >= 8 && run("data.goals.length") >= 3, "all main modules should contain demo records");
assert.match(node("modePill").textContent, /FICTIONAL DEMO/);
assert.ok(node("recentRows").innerHTML.includes("Monthly salary"), "overview should show recent sample activity");

// Navigation and local reset/load controls.
run("navigate('transactions')");
assert.equal(node("crumb").textContent, "transactions");
run("resetData()");
assert.equal(run("mode"), "empty");
assert.equal(run("data.transactions.length"), 0);
assert.match(node("modePill").textContent, /LOCAL ONLY/);
run("loadDemo()");
assert.equal(run("mode"), "demo");
assert.ok(run("data.transactions.length") > 0);

// Exercise create flows for every local data module.
for (const type of ["transactions","accounts","budgets","goals","loans","cards","investments","assets","insurance","tax"]) {
  run("openForm("+JSON.stringify(type)+")");
  run("for (const f of fields["+JSON.stringify(type)+"]) { const el=document.getElementById('f_'+f[0]); el.value=f[2]==='number'?'100':(f[2]==='date'?'2026-12-30':(f[2].startsWith('select:')?f[2].slice(7).split(',')[0]:'Test '+f[0])); }");
  const before = run("data["+JSON.stringify(type)+"].length");
  run("saveForm()");
  assert.equal(run("data["+JSON.stringify(type)+"].length"), before + 1, type+" create workflow should save a record");
}

// Edit an existing record and verify the same record ID is retained.
const editId = run("data.transactions[0].id");
run("openForm('transactions',0)");
node("f_amount").value = "1234";
run("saveForm()");
assert.equal(run("data.transactions[0].amount"), 1234, "edit should update the selected transaction");
assert.equal(run("data.transactions[0].id"), editId, "edit should retain the original record ID");

// Check calculated totals and delete workflow.
assert.ok(Number(node("mAssets").textContent.replace(/[^0-9]/g,"")) > 0, "account/asset forms should update dashboard totals");
const txCount = run("data.transactions.length");
run("removeRecord('transactions', data.transactions.length-1)");
assert.equal(run("data.transactions.length"), txCount - 1, "delete should remove a transaction");
assert.ok(storage.has("myfinance_workspace_v3"), "changes should persist in browser storage");

// Search rendering and FIRE calculator.
node("txSearch").value = "salary";
node("txType").value = "Income";
run("render()");
node("age").value = "30";
node("retAge").value = "60";
node("fireExpense").value = "50000";
node("fireInvest").value = "100000";
node("fireReturn").value = "10";
node("fireInflation").value = "6";
run("calculateFire()");
assert.ok(node("fireResult").innerHTML.includes("Estimated target corpus"), "FIRE calculator should return a projection");

console.log("PASS: clean first launch, demo/reset, navigation, create/edit/delete across all 10 data modules, dashboard calculations, local persistence, search render and FIRE calculator.");
console.log("BROWSER STUB ONLY: no live browser, bank connection, Google account or real financial data.");
