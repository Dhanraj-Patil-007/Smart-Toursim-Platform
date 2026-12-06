const json=(status,body)=>new Response(JSON.stringify(body),{
  status, headers:{"content-type":"application/json","cache-control":"no-store"}
});
export default async request=>{
  if(request.method!=="GET")return json(405,{error:"Method not allowed."});
  const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_ANON_KEY;
  const token=(request.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");
  if(!url||!key)return json(503,{error:"Account services are not configured."});
  if(!token)return json(401,{error:"Please sign in."});
  let res;
  try {
    res=await fetch(`${url}/rest/v1/bookings?select=booking_ref,customer_name,customer_email,destination,departure_date,duration_days,party,package_name,estimated_total_inr,trip_details,status,created_at&order=created_at.desc`,{
      headers:{apikey:key,authorization:`Bearer ${token}`}
    });
  } catch { return json(502,{error:"Unable to load your bookings. Please try again."}); }
  if(!res.ok)return json(res.status===401?401:502,{error:"Unable to load your bookings."});
  return json(200,{bookings:await res.json()});
};
