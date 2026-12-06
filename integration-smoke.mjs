import assert from "node:assert/strict";
import createBooking from "../netlify/functions/create-booking.mjs";
import listBookings from "../netlify/functions/list-bookings.mjs";
import publicConfig from "../netlify/functions/public-config.mjs";

const keys=["SUPABASE_URL","SUPABASE_ANON_KEY","SUPABASE_SERVICE_ROLE_KEY"];
const saved=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
const configure=()=>Object.assign(process.env,{
 SUPABASE_URL:"https://test-project.supabase.co",
 SUPABASE_ANON_KEY:"anon-test",
 SUPABASE_SERVICE_ROLE_KEY:"service-test"
});
const makeReq=(method,body,token="valid-token")=>new Request("https://test/.netlify/functions/create-booking",{
 method,headers:{"content-type":"application/json",...(token?{authorization:`Bearer ${token}`}:{})},
 ...(body===undefined?{}:{body:JSON.stringify(body)})
});
const trip=tier=>({destination:"Gurez Valley",tier,date:"2027-06-10",days:4,adults:2,children:1,infants:0,total:65000,budget:80000,
 email:"attacker@example.test",customerEmail:"attacker@example.test"});
let mode="success",inserted=[];
globalThis.fetch=async(url,options={})=>{
 if(String(url).includes("/auth/v1/user"))return new Response(JSON.stringify({id:"user-123",email:"verified-customer@example.test",user_metadata:{full_name:"Test Customer"}}),{status:200});
 if(String(url).includes("/rest/v1/bookings")){
  if(mode==="db-fail")return new Response("database error",{status:500});
  inserted.push(JSON.parse(options.body));return new Response("[]",{status:201});
 }
 throw new Error("Unexpected network call "+url);
};
try{
 keys.forEach(k=>delete process.env[k]);
 let response=await createBooking(makeReq("POST",{trip:trip("Gold")}));
 assert.equal(response.status,503,"missing config fails closed");
 response=await publicConfig();assert.equal((await response.json()).configured,false);
 configure();
 response=await createBooking(makeReq("POST",{trip:trip("Gold")},""));
 assert.equal(response.status,401,"authentication required");
 response=await createBooking(makeReq("POST",{trip:{destination:"",date:"",total:0}}));
 assert.equal(response.status,400,"invalid trip rejected");
 for(const tier of ["Gold","Silver","Diamond"]){
  mode="success";response=await createBooking(makeReq("POST",{trip:trip(tier)}));
  const body=await response.json();
  assert.equal(response.status,201,`${tier} booking stored`);
  assert.match(body.booking.bookingRef,/^ST-/);
  assert.equal(inserted.at(-1).package_name,tier);
  assert.equal(inserted.at(-1).user_id,"user-123");
  assert.equal(inserted.at(-1).customer_email,"verified-customer@example.test","email comes from authenticated Supabase identity, never request body");
  assert.equal(inserted.at(-1).status,"booked");
  assert.equal(body.booking.customerEmail,"verified-customer@example.test");
 }
 mode="db-fail";
 response=await createBooking(makeReq("POST",{trip:trip("Gold")}));
 assert.equal(response.status,500,"database failure prevents false success");
 globalThis.fetch=async(url,opts)=>new Response(JSON.stringify([{
  booking_ref:"ST-TEST",customer_email:"verified-customer@example.test",destination:"Gurez Valley",
  departure_date:"2027-06-10",duration_days:4,package_name:"Gold",estimated_total_inr:65000,
  status:"booked",trip_details:{hotel:"4"},created_at:"2027-01-01T00:00:00Z"
 }]),{status:200});
 response=await listBookings(new Request("https://test/.netlify/functions/list-bookings",{headers:{authorization:"Bearer user-token"}}));
 assert.equal(response.status,200);
 const history=await response.json();
 assert.equal(history.bookings[0].customer_email,"verified-customer@example.test");
 assert.equal(history.bookings[0].status,"booked");
 console.log("PASS: booking configuration guard, authentication, validation, Gold/Silver/Diamond persistence, authenticated email ownership, booked status, no email/supplier/payment calls, database failure, and account booking-history ticket data.");
}finally{
 for(const k of keys){if(saved[k]===undefined)delete process.env[k];else process.env[k]=saved[k];}
}
