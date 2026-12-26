const crypto=require("crypto");const {requireAuth}=require("./_lib/auth");const {readRows,appendRow}=require("./_lib/sheets");
function validDate(value){
 if(typeof value!=="string"||!/^\\d{4}-\\d{2}-\\d{2}$/.test(value))return false;
 const d=new Date(value+"T00:00:00.000Z");
 return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===value;
}
module.exports=async function(req,res){
 if(!["GET","POST"].includes(req.method))return res.status(405).json({error:"Method not allowed"});
 if(!requireAuth(req,res))return;
 res.setHeader("Cache-Control","no-store");
 try{
  if(req.method==="GET"){
   const rows=await readRows("Transactions");
   return res.status(200).json({transactions:rows.slice(1).filter(r=>r[0]&&!String(r[0]).startsWith("DEMO-")).reverse()});
  }
  const b=req.body||{},amount=Number(b.amount);
  if(typeof b.description!=="string"||!b.description.trim()||!["Income","Expense","Transfer"].includes(b.type)||!Number.isFinite(amount)||amount<=0||!validDate(b.date))
   return res.status(400).json({error:"Enter a description, real calendar date, transaction type and positive amount"});
  const id="TX-"+crypto.randomUUID();
  const row=[id,b.date,b.type,String(b.category||"Other").slice(0,80),"",b.description.trim().slice(0,160),String(b.accountId||"").slice(0,80),amount,String(b.paymentMode||"Manual").slice(0,40),"Dashboard","",new Date().toISOString()];
  await appendRow("Transactions",row);
  return res.status(201).json({ok:true,id});
 }catch(e){
  return res.status(500).json({error:"Unable to save to the private workbook",detail:process.env.NODE_ENV==="development"?e.message:undefined});
 }
};
