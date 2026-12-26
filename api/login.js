const {createSession,sessionCookie}=require("./_lib/auth");
module.exports=async function(req,res){
 if(req.method!=="POST")return res.status(405).json({error:"Method not allowed"});
 const expected=process.env.MYFINANCE_ACCESS_PASSWORD;
 if(!expected)return res.status(503).json({error:"Set MYFINANCE_ACCESS_PASSWORD in Vercel environment variables first"});
 if(!req.body||typeof req.body.password!=="string"||req.body.password.length>200)return res.status(400).json({error:"Invalid request"});
 const crypto=require("crypto"),a=Buffer.from(req.body.password),b=Buffer.from(expected);
 if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(401).json({error:"Incorrect password"});
 res.setHeader("Set-Cookie",sessionCookie(createSession()));
 return res.status(200).json({ok:true});
};
