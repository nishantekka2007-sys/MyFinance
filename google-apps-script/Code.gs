/**
 * MyFinance private Google Sheets bootstrap.
 * Run setupMyFinance() from the Apps Script editor while signed into the
 * Google account that should own the private workbook.
 * Creates a blank structured workbook with no sample financial data.
 */
const MF_SHEETS = {
  Transactions: ["Transaction_ID","Date","Type","Category","Subcategory","Description","Account_ID","Amount","Payment_Mode","Source","Notes","Created_At"],
  Accounts: ["Account_ID","Institution_Label","Account_Type","Masked_Reference","Opening_Balance","Current_Balance","Currency","Status","Last_Verified"],
  Categories: ["Category_ID","Type","Category","Subcategory","Active"],
  Income: ["Income_ID","Date","Source_Type","Payer_Label","Description","Gross_Amount","TDS","Net_Amount","Transaction_ID","Source_Status"],
  Budgets: ["Budget_ID","Period","Category","Planned_Amount","Actual_Amount","Remaining","Status"],
  Loans: ["Loan_ID","Lender_Label","Loan_Type","Masked_Reference","Principal_Outstanding","Annual_Rate","EMI","Next_Due_Date","Status","Verified_Date"],
  Credit_Cards: ["Card_ID","Issuer_Label","Card_Label","Masked_Reference","Credit_Limit","Statement_Balance","Due_Date","Status"],
  Investments: ["Holding_ID","Asset_Type","Provider_Label","Instrument_Label","Units","Average_Cost","Current_Value","As_Of_Date","Data_Status"],
  Assets: ["Asset_ID","Asset_Type","Description","Ownership_Share","Purchase_Value","Current_Value","Valuation_Date","Data_Status"],
  Liabilities: ["Liability_ID","Type","Provider_Label","Description","Outstanding_Amount","As_Of_Date","Data_Status"],
  Insurance: ["Policy_ID","Insurer_Label","Policy_Type","Masked_Reference","Premium","Frequency","Next_Due_Date","Eligible_Fund_Value","Status"],
  Goals: ["Goal_ID","Goal_Name","Target_Amount","Current_Amount","Target_Date","Priority","Status"],
  Net_Worth_History: ["Snapshot_Date","Total_Assets","Total_Liabilities","Net_Worth","Data_Status"],
  Import_History: ["Import_ID","File_Label","Document_Type","Period_Start","Period_End","Records_Extracted","Records_Imported","Status","Created_At"],
  Workspace_Data: ["Module","Record_ID","Record_Name","Date","Type","Category","Amount","Balance","Status","Details_JSON","Updated_At"],
  Audit_Log: ["Event_ID","Timestamp","Module","Action","Record_ID","Change_Summary","Actor_Label"],
  Settings: ["Setting_Key","Setting_Value","Description"]
};

function setupMyFinance() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setName("MyFinance - Private Finance Workbook");
  Object.keys(MF_SHEETS).forEach(name => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) sh.getRange(1,1,1,MF_SHEETS[name].length).setValues([MF_SHEETS[name]]);
    sh.setFrozenRows(1);
    sh.getRange(1,1,1,MF_SHEETS[name].length).setFontWeight("bold").setBackground("#173448").setFontColor("#ffffff");
    sh.autoResizeColumns(1, MF_SHEETS[name].length);
  });
  clearFictionalDemoData_(ss);
  const settings=ss.getSheetByName("Settings");
  if(settings.getLastRow()===1) settings.getRange(2,1,5,3).setValues([
    ["Currency","INR","Display currency"],
    ["Date_Format","dd-MM-yyyy","Display date format"],
    ["Financial_Year","April-March","Indian financial year"],
    ["Timezone","Asia/Kolkata","Workbook timezone"],
    ["Demo_Mode","FALSE","No sample financial data is inserted"]
  ]);
  const settingRows = settings.getLastRow() > 1 ? settings.getRange(2,1,settings.getLastRow()-1,2).getValues() : [];
  settingRows.forEach((row, i) => { if (row[0] === "Demo_Mode") settings.getRange(i + 2, 2).setValue("FALSE"); });
  ss.setSpreadsheetTimeZone("Asia/Kolkata");
  SpreadsheetApp.flush();
  Logger.log("MyFinance workbook ready: "+ss.getUrl());
}


/**
 * Removes only rows explicitly marked as fictional demo records.
 * Real user-entered rows are left untouched.
 */
function clearFictionalDemoData_(ss) {
  Object.keys(MF_SHEETS).forEach(name => {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return;
    const firstColumn = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
    for (let i = firstColumn.length - 1; i >= 0; i--) {
      if (String(firstColumn[i][0] || "").startsWith("DEMO-")) {
        sh.deleteRow(i + 2);
      }
    }
  });
}

