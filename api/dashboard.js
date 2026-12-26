const {requireAuth}=require("./_lib/auth");const {readRows}=require("./_lib/sheets");
module.exports=async function(req,res){
 if(req.method!=="GET")return res.status(405).json({error:"Method not allowed"});
 if(!requireAuth(req,res))return;
 try{
  const [tx,accounts,loans,investments,assets,liabilities,goals]=await Promise.all([
   readRows("Transactions"),readRows("Accounts"),readRows("Loans"),readRows("Investments"),readRows("Assets"),readRows("Liabilities"),readRows("Goals")
  ]);
  const rows=tx.slice(1).filter(r=>r[0]&&!String(r[0]).startsWith("DEMO-"));
  const clean=arr=>arr.slice(1).filter(r=>r[0]&&!String(r[0]).startsWith("DEMO-"));\n  const sum=(arr,idx)=>clean(arr).reduce((n,r)=>n+(Number(r[idx])||0),0);
  const income=rows.filter(r=>r[2]==="Income").reduce((n,r)=>n+(Number(r[7])||0),0);
  const expenses=rows.filter(r=>r[2]==="Expense").reduce((n,r)=>n+(Number(r[7])||0),0);
  const totalAssets=sum(accounts,5)+sum(investments,6)+sum(assets,5);
  const totalLiabilities=sum(loans,4)+sum(liabilities,4);
  res.setHeader("Cache-Control","no-store");return res.status(200).json({mode:"private-sheets",currency:"INR",summary:{income,expenses,savings:income-expenses,assets:totalAssets,liabilities:totalLiabilities,netWorth:totalAssets-totalLiabilities},transactions:rows.slice(-20).reverse(),goals:clean(goals)});
 }catch(e){return res.status(500).json({error:"Unable to read the private workbook",detail:process.env.NODE_ENV==="development"?e.message:undefined})}
};
