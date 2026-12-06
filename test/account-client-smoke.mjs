import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const source=fs.readFileSync(new URL("../account.js",import.meta.url),"utf8");
let stored=null,removed=false,signOutCalled=false;
const supabaseSession={access_token:"fresh-token",user:{id:"real-user-id",email:"member@example.test",user_metadata:{full_name:"Account Member"}}};
const client={auth:{getSession:async()=>({data:{session:supabaseSession},error:null}),signOut:async()=>{signOutCalled=true;return {error:null}}}};
const context={
 fetch:async()=>({ok:true,json:async()=>({configured:true,supabaseUrl:"https://test.supabase.co",supabaseAnonKey:"public-key"})}),
 window:{supabase:{createClient:(url,key,options)=>{assert.equal(url,"https://test.supabase.co");assert.equal(key,"public-key");assert.equal(options.auth.persistSession,true);return client;}}},
 sessionStorage:{setItem:(k,v)=>stored=JSON.parse(v),removeItem:()=>removed=true}
};
vm.runInNewContext(source,context);
const session=await context.window.SmartTourist.getSession();
assert.equal(session.email,"member@example.test");
assert.equal(session.access_token,"fresh-token");
assert.equal(stored.user_id,"real-user-id");
await context.window.SmartTourist.signOut();
assert.equal(signOutCalled,true);
assert.equal(removed,true);
console.log("PASS: live Supabase session is the source of account email/user identity; sign-out clears app session.");
