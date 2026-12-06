(() => {
"use strict";
const form=document.getElementById("signupForm")||document.getElementById("signinForm");
if(!form)return;
const feedback=document.getElementById("authFeedback"),button=form.querySelector('button[type="submit"]');
const say=(message,error=false)=>{feedback.textContent=message;feedback.classList.toggle("is-error",error);};
const rememberedEmail=localStorage.getItem("smartTouristLastEmail");
if(rememberedEmail&&form.elements.email&&!form.elements.email.value)form.elements.email.value=rememberedEmail;
const params=new URLSearchParams(location.search),requested=params.get("next")||"dashboard.html";
const safeNext=/^(dashboard\.html|plan\.html(?:\?(?:tier|destination)=[a-z]+)?)$/.test(requested)?requested:"dashboard.html";
let client=null;
async function boot(){
 try{
  const res=await fetch("/.netlify/functions/public-config",{cache:"no-store"});
  if(!res.ok)throw new Error("Configuration endpoint unavailable");
  const cfg=await res.json();
  if(cfg.configured&&window.supabase?.createClient)client=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 }catch(e){console.error("Auth initialization:",e);}
 if(!client){
  button.disabled=true;
  say("Account sign-in is not available yet. The site owner must finish connecting the secure account service before customers can register.",true);
  return;
 }
 const {data:{session}}=await client.auth.getSession();
 if(session){saveSession(session);if(location.hash.includes("access_token")||location.hash.includes("type=recovery"))say("Your email has been verified. You can now sign in.");}
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(!form.reportValidity())return;
  button.disabled=true;say(form.id==="signupForm"?"Creating your account…":"Signing you in…");
  try{
   const email=form.elements.email.value.trim().toLowerCase(),password=form.elements.password.value;
   let result;
   if(form.id==="signupForm"){
    const fullName=form.elements.fullName.value.trim();
    if(fullName.length<2)throw new Error("Please enter your full name.");
    result=await client.auth.signUp({email,password,options:{data:{full_name:fullName},emailRedirectTo:`${location.origin}/signin.html`}});
    if(result.error)throw result.error;
    if(!result.data.session){localStorage.setItem("smartTouristLastEmail",email);say("Account created. Check your email to verify your address, then sign in.");button.disabled=false;return;}
   }else{
    result=await client.auth.signInWithPassword({email,password});
    if(result.error)throw result.error;
    localStorage.setItem("smartTouristLastEmail",email);
   }
   if(result.data.session){localStorage.setItem("smartTouristLastEmail",result.data.session.user.email);saveSession(result.data.session);location.assign(safeNext);}
   else{localStorage.setItem("smartTouristLastEmail",email);say("Account created. Check your inbox to verify your email, then sign in.");button.disabled=false;}
  }catch(err){say(err.message||"We couldn't complete your request. Please try again.",true);button.disabled=false;}
 });
 const reset=document.getElementById("resetPassword");
 if(reset)reset.addEventListener("click",async e=>{
  e.preventDefault();const email=form.elements.email.value.trim().toLowerCase();
  if(!email){say("Enter your email address first.",true);return;}
  const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:`${location.origin}/reset-password.html`});
  say(error?error.message:"Password reset instructions have been sent if that email is registered.",!!error);
 });
}
function saveSession(s){sessionStorage.setItem("smartTouristSession",JSON.stringify({access_token:s.access_token,name:s.user.user_metadata?.full_name||s.user.email.split("@")[0],email:s.user.email,user_id:s.user.id}));}
boot();
})();