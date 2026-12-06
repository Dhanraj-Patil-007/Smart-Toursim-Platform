(() => {
"use strict";
let clientPromise;
async function getClient(){
 if(!clientPromise)clientPromise=(async()=>{
  const response=await fetch("/.netlify/functions/public-config",{cache:"no-store"});
  if(!response.ok)throw new Error("Account service is unavailable.");
  const cfg=await response.json();
  if(!cfg.configured||!window.supabase?.createClient)throw new Error("Account service is not connected yet.");
  return window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{
   auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
  });
 })();
 return clientPromise;
}
async function getSession(){
 const client=await getClient();
 const {data,error}=await client.auth.getSession();
 if(error)throw error;
 const session=data.session;
 if(!session?.user)return null;
 const snapshot={
  access_token:session.access_token,
  name:session.user.user_metadata?.full_name||session.user.email.split("@")[0],
  email:session.user.email,
  user_id:session.user.id
 };
 sessionStorage.setItem("smartTouristSession",JSON.stringify(snapshot));
 return {...snapshot,raw:session,client};
}
async function signOut(){
 try{const c=await getClient();await c.auth.signOut();}finally{sessionStorage.removeItem("smartTouristSession");}
}
window.SmartTourist={getClient,getSession,signOut};
})();