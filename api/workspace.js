const crypto=require("crypto");
const {requireAuth}=require("./_lib/auth");
const {readRows,replaceRows}=require("./_lib/sheets");
const MODULES=["transactions","accounts","budgets","goals","loans","cards","investments","assets","insurance","tax"];
const empty=()=>Object.fromEntries(MODULES.map(k=>[k,[]]));
function parseRows(rows){
 const data=empty();
 for(const row of rows.slice(1)){
  const [module,id,,,,,,,,json]=row;
  if(!MODULES.includes(module)||!json)continue;
  try{const record=JSON.parse(json);if(record&&typeof record==="object"&&!Array.isArray(record))data[module].push(record)}catch{}
 }
 return data;
}
function validate(data){
 if(!data||typeof data!=="object"||Array.isArray(data))return "Workspace data is required";
 let count=0;
 for(const key of MODULES){
  if(!Array.isArray(data[key]))return "Invalid records for "+key;
  if(data[key].length>1000)return "Too many records in "+key;
  count+=data[key].length;
  for(const record of data[key]){
   if(!record||typeof record!=="object"||Array.isArray(record)||typeof record.id!=="string"||record.id.length>100)return "Every record needs a valid record ID";
   if(JSON.stringify(record).length>12000)return "A record is too large";
  }
 }
 if(count>5000)return "Workspace record limit exceeded";
 return null;
}
module.exports=async function(req,res){
 if(!["GET","PUT"].includes(req.method))return res.status(405).json({error:"Method not allowed"});
 if(!requireAuth(req,res))return;
 res.setHeader("Cache-Control","no-store");
 try{
  if(req.method==="GET"){
   const rows=await readRows("Workspace_Data");
   return res.status(200).json({data:parseRows(rows),syncedAt:new Date().toISOString()});
  }
  const data=req.body&&req.body.data,problem=validate(data);
  if(problem)return res.status(400).json({error:problem});
  const rows=[["Module","Record_ID","Record_Name","Date","Type","Category","Amount","Balance","Status","Details_JSON","Updated_At"]];
  const timestamp=new Date().toISOString();
  for(const module of MODULES)for(const record of data[module]){
   const pick=(...keys)=>{for(const key of keys){const value=record[key];if(value!==undefined&&value!==null&&value!=="")return value}return ""};
   const label=pick("name","description","category","institution","lender","provider","issuer");
   const date=pick("date","due","renewal");
   const type=pick("type");
   const category=pick("category");
   const amount=pick("amount","limit","target","premium","emi");
   const balance=pick("balance","outstanding","current","value","fund");
   const status=pick("status");
   rows.push([module,record.id,label,date,type,category,amount,balance,status,JSON.stringify(record),timestamp]);
  }
  await replaceRows("Workspace_Data",rows);
  return res.status(200).json({ok:true,recordCount:rows.length-1,syncedAt:timestamp});
 }catch(e){
  return res.status(500).json({error:"Google Sheets workspace sync failed",detail:process.env.NODE_ENV==="development"?e.message:undefined});
 }
};
