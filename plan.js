(() => {
"use strict";
const $ = id => document.getElementById(id);
const fmt = n => "₹" + Math.round(n).toLocaleString("en-IN");
const params = new URLSearchParams(location.search);
let step = 0;
const requestedTier = params.get("tier");
const state = { tier: TIERS.some(t=>t.id===requestedTier)?requestedTier:"gold", mealCustomized:false, hotelCustomized:false };
const steps = [...document.querySelectorAll(".planner-section")];


async function init() {
  try {
    const signedIn = await window.SmartTourist.getSession();
    if (!signedIn) {
      location.replace("signin.html?next=" + encodeURIComponent("plan.html" + location.search));
      return;
    }
  } catch (error) {
    $("plannerUnavailable").textContent = "Trip planning is temporarily unavailable because account services are not connected. Please try again later.";
    $("nextBtn").disabled = true;
    return;
  }
  $("place").innerHTML = '<option value="any">Recommend a destination</option>' + DESTINATIONS.map(d=>`<option value="${d.id}">${d.name}</option>`).join("");
  if (DESTINATIONS.some(d=>d.id===params.get("destination"))) $("place").value=params.get("destination");
  $("depart").min = new Date().toISOString().slice(0,10);
  $("food").innerHTML = FOOD.map(f=>`<option value="${f.id}">${f.name}</option>`).join("");
  applyTierDefaults(state.tier);
  $("tierChoices").innerHTML = TIERS.map(t=>`<label class="tier-option"><input type="radio" name="tier" value="${t.id}" ${state.tier===t.id?"checked":""}><span><b>${t.name}</b><small>${t.desc}</small><small>${t.features.join(" · ")}</small></span></label>`).join("");
  $("activityChoices").innerHTML = ACTIVITIES.map(a=>`<label class="check-tile"><input type="checkbox" value="${a.id}"><span>${a.name}<small>${fmt(a.price)} / person</small></span></label>`).join("");
  $("extrasChoices").innerHTML = EXTRAS.map(x=>`<label class="check-tile"><input type="checkbox" value="${x.id}"><span>${x.name}<small>${fmt(x.price)} ${x.unit}</small></span></label>`).join("");
  document.querySelectorAll(".planner-section").forEach((s,i)=>s.hidden=i!==0);
  update();
}
function applyTierDefaults(tierId) {
 const defaults={gold:{hotel:"3",meal:"breakfast"},silver:{hotel:"4",meal:"half"},diamond:{hotel:"5",meal:"full"}};
 const d=defaults[tierId]||defaults.gold;
 if(!state.hotelCustomized) $("hotel").value=d.hotel;
 if(!state.mealCustomized) $("mealPlan").value=d.meal;
}
function selectedValues(container) { return [...$(container).querySelectorAll("input:checked")].map(x=>x.value); }
function party() { return {adults:Math.max(1,Math.min(20,Number($("adults").value)||1)),children:Math.max(0,Math.min(10,Number($("children").value)||0)),infants:Math.max(0,Math.min(10,Number($("infants").value)||0))}; }
function matchDestinations() {
 const region=$("region").value, climate=$("climate").value, interests=selectedValues("interestChoices"), picked=$("place").value;
 return DESTINATIONS.map(d=>{let score=0;if(region!=="any")score+=d.region===region?4:-10;if(climate!=="any")score+=d.climates.includes(climate)?4:-8;if(interests.length)score+=interests.filter(i=>d.interests.includes(i)).length*2;if(picked!=="any")score+=d.id===picked?100:-100;return {...d,score};}).filter(d=>d.score>=0).sort((a,b)=>b.score-a.score);
}
function calculate(destOverride) {
 const p=party(),dest=destOverride||matchDestinations()[0]||DESTINATIONS[0],tier=TIERS.find(t=>t.id===(document.querySelector('input[name="tier"]:checked')?.value||state.tier))||TIERS[0];
 const days=Number($("duration").value)||4,hotel=$("hotel").value,stay=STAYS.find(s=>s.id===$("stay").value)||STAYS[0],food=FOOD.find(f=>f.id===$("food").value)||FOOD[0],mealPlan=$("mealPlan").value;
 const people=p.adults+p.children*.65, hotelFactor=STAR_FACTORS[hotel]||1;
 const perAdult=Math.max(10000,dest.base)*(days/4)*tier.factor*hotelFactor*stay.factor;
 const roomExtra=stay.extra*Math.max(1,Math.ceil((p.adults+p.children)/2))*Math.max(1,days-1);
 const packageCost=perAdult*p.adults+perAdult*.65*p.children+roomExtra;
 const mealAdj=mealPlan==="none"?-450:mealPlan==="half"?350:mealPlan==="full"?650:0;
 const mealCost=Math.max(0,(food.daily+mealAdj)*people*days);
 const activities=ACTIVITIES.filter(a=>selectedValues("activityChoices").includes(a.id));
 const activityGross=activities.reduce((sum,a)=>sum+a.price*people,0);
 const credits={gold:0,silver:1000,diamond:2000};
 const activityCredit=Math.min(activityGross,credits[tier.id]||0);
 const activityCost=Math.max(0,activityGross-activityCredit);
 const extras=EXTRAS.filter(x=>selectedValues("extrasChoices").includes(x.id));
 const extraCost=extras.reduce((sum,x)=>sum+(x.id==="guide"?x.price*days:x.id==="insurance"?x.price*people:x.price),0);
 const total=Math.round(packageCost+mealCost+activityCost+extraCost);
 const budget=Number($("budget").value)||0;
 return {p,dest,tier,days,hotel,stay,food,mealPlan,packageCost,mealCost,activities,activityGross,activityCredit,activityCost,extras,extraCost,total,budget,within:total<=budget};
}
function update() {
 try {
  const c=calculate();$("liveTotal").textContent=fmt(c.total);$("estimateMeta").textContent=`${c.dest.name} · ${c.days} days · ${c.tier.name}`;
  const matches=matchDestinations().slice(0,4);
  $("destinationMatches").innerHTML=matches.length?`<p class="hint">Suggested: ${matches.map(d=>`<button type="button" class="text-pick" data-dest="${d.id}">${d.name}</button>`).join(" ")}</p>`:"<p class='hint'>No matches with these filters. Try a different region or climate.</p>";
  if(step===4) renderSummary(c);
 } catch(e) { $("liveTotal").textContent="—"; console.error(e); }
}
function renderSummary(c=calculate()) {
 const rows=[["Package & accommodation",c.packageCost],["Food & meal plan",c.mealCost],...c.activities.map(a=>[a.name,a.price*(c.p.adults+c.p.children*.65)]),...(c.activityCredit?[["Package activity credits",-c.activityCredit]]:[]),...c.extras.map(x=>[x.name,x.id==="guide"?x.price*c.days:x.id==="insurance"?x.price*(c.p.adults+c.p.children*.65):x.price])];
 $("budgetSummary").innerHTML=`<div class="summary-box"><h3>${c.dest.name} · ${c.days} days</h3><p>${c.p.adults} adult(s) · ${c.p.children} child(ren) · ${c.p.infants} infant(s) · ${c.tier.name} · ${c.hotel}-star ${c.stay.name}</p>${rows.map(([n,v])=>`<div class="summary-row"><span>${n}</span><b>${fmt(v)}</b></div>`).join("")}<div class="summary-row total-row"><b>Estimated total</b><strong>${fmt(c.total)}</strong></div><div class="summary-row"><span>Your budget</span><b>${fmt(c.budget)}</b></div><div class="summary-row"><span>${c.within?"Budget remaining":"Over budget"}</span><b>${fmt(Math.abs(c.budget-c.total))}</b></div></div>`;
 $("budgetWarning").innerHTML=c.within?'<p class="success">This estimate is within your stated budget. You can confirm this booking and receive your ticket in your account.</p>':'<p class="warning">This selection is over your stated budget. Adjust the package, stay or activities before submitting.</p>';
}
function showStep(next) {
 step=Math.max(0,Math.min(4,next));
 steps.forEach((s,i)=>s.hidden=i!==step);
 $("backBtn").disabled=step===0;
 $("nextBtn").textContent=step===4?"Confirm booking":"Continue →";
 if(step===4) renderSummary();
 update();
}
function validateStep() {
 if(step===0 && $("place").value==="any" && !matchDestinations().length) { alert("Please choose a destination or broaden your preferences."); return false; }
 if(step===1) {
   if(!$("depart").value || $("depart").value<new Date().toISOString().slice(0,10)){alert("Choose a valid future departure date.");return false;}
   if(Number($("budget").value)<10000){alert("Please enter a budget of at least ₹10,000.");return false;}
   if(Number($("adults").value)<1){alert("At least one adult is required.");return false;}
 }
 return true;
}
async function submitBooking() {
 const c=calculate();
 if(!c.within){alert("Your estimate exceeds your budget. Please adjust your selections.");return;}
 const btn=$("nextBtn");btn.disabled=true;btn.textContent="Confirming booking…";
 const trip={destination:c.dest.name,tier:c.tier.name,adults:c.p.adults,children:c.p.children,infants:c.p.infants,date:$("depart").value,days:c.days,budget:c.budget,total:c.total,hotel:c.hotel,stay:c.stay.name,food:c.food.name,mealPlan:c.mealPlan,activities:c.activities.map(a=>a.name),extras:c.extras.map(x=>x.name),origin:$("origin").value,pace:$("pace").value};
 try {
  const currentSession=await window.SmartTourist.getSession();
  if(!currentSession?.access_token){location.href="signin.html?next="+encodeURIComponent("plan.html"+location.search);return;}
  const response=await fetch("/.netlify/functions/create-booking",{method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+currentSession.access_token},body:JSON.stringify({trip})});
  const result=await response.json();if(!response.ok)throw new Error(result.error||"Booking could not be completed.");
  location.assign("ticket.html?ref="+encodeURIComponent(result.booking.bookingRef));
 } catch(err) { $("budgetWarning").innerHTML=`<p class="warning">${err.message}</p>`;btn.disabled=false;btn.textContent="Confirm booking"; }
}
$("nextBtn").addEventListener("click",()=>{if(step<4){if(validateStep())showStep(step+1);}else submitBooking();});
$("backBtn").addEventListener("click",()=>showStep(step-1));
document.addEventListener("input",update);document.addEventListener("change",e=>{
 if(e.target.name==="tier"){state.tier=e.target.value;applyTierDefaults(state.tier);}
 if(e.target.id==="hotel")state.hotelCustomized=true;
 if(e.target.id==="mealPlan")state.mealCustomized=true;
 update();
});
document.addEventListener("click",e=>{const b=e.target.closest("[data-dest]");if(b){$("place").value=b.dataset.dest;update();}});
init();
})();