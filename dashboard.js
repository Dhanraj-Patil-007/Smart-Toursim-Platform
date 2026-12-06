(() => {
"use strict";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>"₹"+Number(n||0).toLocaleString("en-IN");
(async()=>{
 let s;
 try{s=await window.SmartTourist.getSession();}catch(e){$("bookingFeedback").textContent=e.message;return;}
 if(!s){location.replace("signin.html?next=dashboard.html");return;}
 $("customerName").textContent=(s.name||"traveller").split(" ")[0]+".";
 $("profileEmail").textContent=s.email;
 $("signout").addEventListener("click",async()=>{const b=$("signout");b.disabled=true;try{await window.SmartTourist.signOut();}finally{location.assign("index.html");}});
 try{
  const response=await fetch("/.netlify/functions/list-bookings",{headers:{authorization:"Bearer "+s.access_token}});
  const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not load bookings.");
  $("bookingList").innerHTML=data.bookings.length?data.bookings.map(b=>`
   <article class="booking-row">
    <div><b>${esc(b.destination)}</b><p>${esc(b.package_name)} · ${esc(b.departure_date)} · ${Number(b.duration_days)} days</p>
    <small>Ticket ${esc(b.booking_ref)} · ${esc(b.status)}</small></div>
    <div class="booking-row-action"><strong>${money(b.estimated_total_inr)}</strong><a class="link" href="ticket.html?ref=${encodeURIComponent(b.booking_ref)}">View ticket ↗</a></div>
   </article>`).join(""):"<p class='sub'>No bookings yet. Choose a package and confirm your first trip.</p>";
 }catch(e){$("bookingFeedback").textContent=e.message;}
})();
})();