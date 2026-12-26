const {google}=require("googleapis");
let cached;
async function sheets(){
  if(!process.env.GOOGLE_SERVICE_ACCOUNT_JSON||!process.env.MYFINANCE_SPREADSHEET_ID) throw new Error("Google Sheets backend is not configured");
  if(!cached){const credentials=JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);const auth=new google.auth.GoogleAuth({credentials,scopes:["https://www.googleapis.com/auth/spreadsheets"]});cached=google.sheets({version:"v4",auth});}
  return cached;
}
async function readRows(tab,range="A:Z"){const api=await sheets();const r=await api.spreadsheets.values.get({spreadsheetId:process.env.MYFINANCE_SPREADSHEET_ID,range:`'${tab}'!${range}`});return r.data.values||[];}
async function appendRow(tab,row){const api=await sheets();return api.spreadsheets.values.append({spreadsheetId:process.env.MYFINANCE_SPREADSHEET_ID,range:`'${tab}'!A:Z`,valueInputOption:"USER_ENTERED",insertDataOption:"INSERT_ROWS",requestBody:{values:[row]}});}
async function replaceRows(tab,rows){
 const api=await sheets(),spreadsheetId=process.env.MYFINANCE_SPREADSHEET_ID,range="'"+tab+"'!A:Z";
 await api.spreadsheets.values.clear({spreadsheetId,range,requestBody:{}});
 if(rows.length) await api.spreadsheets.values.update({spreadsheetId,range:"'"+tab+"'!A1",valueInputOption:"RAW",requestBody:{values:rows}});
}
module.exports={readRows,appendRow,replaceRows};
