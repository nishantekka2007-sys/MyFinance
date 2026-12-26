const crypto=require("crypto");const {requireAuth}=require("./_lib/auth");const {readRows,appendRow}=require("./_lib/sheets");
module.exports=async function(req,res){
 if(!["GET","POST"].includes(req.method))return res.status(405).json({error:"Method not allowed"});
 if(!requireAuth(req,res))return;
 try{
  if(req.method==="GET"){const rows=await readRows("Transactions");return res.status(200).json({transactions:rows.slice(1).filter(r=>r[0]&&!String(r[0]).startsWith("DEMO-")).reverse()})}
  const b=req.body||{};const amount=Number(b.amount);
  if(!b.description||!["Income","Expense","Transfer"].includes(b.type)||!Number.isFinite(amount)||amount<=0||!/^\d{4}-\d{2}-\d{2}$/.test(b.date||""))return res.status(400).json({error:"Description, valid date, type and positive amount are required"});
  const id="TX-"+crypto.randomUUID();const row=[id,b.date,b.type,String(b.category||"Other").slice(0,80),"",String(b.description).slice(0,160),String(b.accountId||"").slice(0,80),amount,String(b.paymentMode||"Manual").slice(0,40),"Dashboard","",new Date().toISOString()];
  await appendRow("Transactions",row);return res.status(201).json({ok:true,id});
 }catch(e){return res.status(500).json({error:"Unable to save to the private workbook",detail:process.env.NODE_ENV==="development"?e.message:undefined})}
};
