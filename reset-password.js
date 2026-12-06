(() => {
"use strict";
const form=document.getElementById("resetForm"),feedback=document.getElementById("resetFeedback"),button=form.querySelector("button");
const say=(m,e=false)=>{feedback.textContent=m;feedback.classList.toggle("is-error",e)};
(async()=>{
 let client;
 try{const cfg=await fetch("/.netlify/functions/public-config").then(r=>r.json());if(cfg.configured&&window.supabase?.createClient)client=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{detectSessionInUrl:true,persistSession:true}})}catch{}
 if(!client){button.disabled=true;say("Password reset is not available because account services are not connected.",true);return}
 const {data:{session}}=await client.auth.getSession();
 if(!session){button.disabled=true;say("This reset link is invalid or has expired. Request a new password reset email.",true);return}
 form.addEventListener("submit",async e=>{e.preventDefault();if(!form.reportValidity())return;button.disabled=true;say("Updating your password…");const {error}=await client.auth.updateUser({password:form.elements.password.value});if(error){say(error.message,true);button.disabled=false;return}await client.auth.signOut();sessionStorage.removeItem("smartTouristSession");say("Password updated. Redirecting to sign in…");setTimeout(()=>location.assign("signin.html"),800)});
})();
})();