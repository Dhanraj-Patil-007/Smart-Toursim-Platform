import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const source=fs.readFileSync(new URL("../auth.js",import.meta.url),"utf8");
async function runAuth(formId,authOverrides={},configured=true){
 const handlers={};let redirected="",stored=null,feedbackText="";
 const button={disabled:false,setAttribute(){}};
 const form={id:formId,elements:{email:{value:"buyer@example.test"},password:{value:"secure-password-123"},fullName:{value:"Test Buyer"}},querySelector:()=>button,addEventListener:(n,fn)=>handlers[n]=fn,reportValidity:()=>true};
 const feedback={textContent:"",classList:{toggle(){}}};
 const client={auth:{
  getSession:async()=>({data:{session:null}}),
  signUp:async()=>({data:{session:{access_token:"signup-token",user:{email:"buyer@example.test",user_metadata:{full_name:"Test Buyer"}}}},error:null}),
  signInWithPassword:async()=>({data:{session:{access_token:"signin-token",user:{email:"buyer@example.test",user_metadata:{full_name:"Test Buyer"}}}},error:null}),
  resetPasswordForEmail:async()=>({error:null}),
  ...authOverrides
 }};
 const context={
  document:{getElementById:id=>id===formId?form:id==="authFeedback"?feedback:null},
  window:{supabase:{createClient:()=>client}},
  fetch:async()=>({ok:true,json:async()=>({configured})}),
  location:{search:"?next=dashboard.html",origin:"https://smart-tourist.test",assign:url=>redirected=url},
  URLSearchParams,localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{setItem:(k,v)=>stored=JSON.parse(v)},
  console,setTimeout,clearTimeout
 };
 vm.runInNewContext(source,context);
 await new Promise(r=>setTimeout(r,0));
 assert.equal(typeof handlers.submit,"function","form submit handler attached");
 await handlers.submit({preventDefault(){}});
 await new Promise(r=>setTimeout(r,0));
 return {redirected,stored,button,feedback};
}
const signup=await runAuth("signupForm");
assert.equal(signup.redirected,"dashboard.html");
assert.equal(signup.stored.access_token,"signup-token");
assert.equal(signup.stored.name,"Test Buyer");
const signin=await runAuth("signinForm");
assert.equal(signin.redirected,"dashboard.html");
assert.equal(signin.stored.access_token,"signin-token");
const failed=await runAuth("signinForm",{signInWithPassword:async()=>({data:{session:null},error:new Error("Invalid login credentials")})});
assert.equal(failed.redirected,"");
assert.match(failed.feedback.textContent,/Invalid login credentials/);
console.log("PASS: mocked account creation, sign-in, session storage, redirect and invalid-credentials feedback.");
