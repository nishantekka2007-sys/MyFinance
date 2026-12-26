const crypto = require("crypto");
const COOKIE = "mf_session";
function secret(){ if(!process.env.MYFINANCE_SESSION_SECRET) throw new Error("MYFINANCE_SESSION_SECRET is not configured"); return process.env.MYFINANCE_SESSION_SECRET; }
function sign(value){ return crypto.createHmac("sha256",secret()).update(value).digest("base64url"); }
function createSession(){ const payload=Buffer.from(JSON.stringify({exp:Date.now()+12*60*60*1000,scope:"finance"})).toString("base64url"); return payload+"."+sign(payload); }
function validSession(req){ const raw=(req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="))?.slice(COOKIE.length+1); if(!raw)return false; const [p,s]=raw.split("."); if(!p||!s)return false; const expected=sign(p); if(s.length!==expected.length||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(expected)))return false; try{return JSON.parse(Buffer.from(p,"base64url").toString()).exp>Date.now()}catch{return false} }
function requireAuth(req,res){ if(validSession(req))return true; res.status(401).json({error:"Authentication required"}); return false; }
function sessionCookie(value){ return COOKIE+"="+value+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=43200"; }
module.exports={createSession,requireAuth,sessionCookie};
