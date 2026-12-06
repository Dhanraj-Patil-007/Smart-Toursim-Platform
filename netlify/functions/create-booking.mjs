const json = (statusCode, body) => new Response(JSON.stringify(body), {
  status: statusCode,
  headers: { "content-type": "application/json", "cache-control": "no-store" }
});

export default async (request) => {
  if (request.method !== "POST") return json(405, { error: "Method not allowed." });

  const supabaseUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (![supabaseUrl, anonKey, serviceKey].every(Boolean)) {
    return json(503, { error: "Account booking is not configured yet. Please try again later." });
  }

  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json(401, { error: "Please sign in before booking." });

  let userResponse;
  try {
    userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: anonKey, authorization: `Bearer ${token}` }
    });
  } catch {
    return json(502, { error: "We couldn't verify your account. Please try again." });
  }
  if (!userResponse.ok) return json(401, { error: "Your session has expired. Please sign in again." });
  const user = await userResponse.json();
  if (!user.id || !user.email) return json(401, { error: "Your account email could not be verified. Please sign in again." });

  let payload;
  try { payload = await request.json(); } catch { return json(400, { error: "Invalid booking details." }); }
  const trip = payload.trip || {};
  const validDate = typeof trip.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(trip.date) &&
    !Number.isNaN(Date.parse(`${trip.date}T00:00:00Z`));
  const validTier = ["Gold", "Silver", "Diamond"].includes(trip.tier);
  const validDays = Number.isInteger(Number(trip.days)) && Number(trip.days) >= 1 && Number(trip.days) <= 30;
  const validTotal = Number.isFinite(Number(trip.total)) && Number(trip.total) > 0 && Number(trip.total) <= 10000000;
  if (!trip.destination || String(trip.destination).length > 120 || !validDate ||
      !validTier || !validDays || !validTotal || JSON.stringify(trip).length > 12000) {
    return json(400, { error: "Please complete the destination, date, package and trip estimate." });
  }

  const bookingRef = `ST-${new Date().toISOString().slice(2,10).replaceAll("-", "")}-${crypto.randomUUID().slice(0,6).toUpperCase()}`;
  const record = {
    booking_ref: bookingRef,
    user_id: user.id,
    customer_name: String(user.user_metadata?.full_name || user.email.split("@")[0]).slice(0,120),
    customer_email: user.email,
    destination: String(trip.destination).slice(0,120),
    departure_date: trip.date,
    duration_days: Number(trip.days),
    party: {
      adults: Math.max(1, Math.min(20, Number(trip.adults) || 1)),
      children: Math.max(0, Math.min(10, Number(trip.children) || 0)),
      infants: Math.max(0, Math.min(10, Number(trip.infants) || 0))
    },
    package_name: trip.tier,
    estimated_total_inr: Math.round(Number(trip.total)),
    trip_details: trip,
    status: "booked"
  };

  let save;
  try {
    save = await fetch(`${supabaseUrl}/rest/v1/bookings`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        authorization: `Bearer ${serviceKey}`,
        "content-type": "application/json",
        prefer: "return=representation"
      },
      body: JSON.stringify(record)
    });
  } catch {
    return json(502, { error: "Your booking could not be saved. Please try again." });
  }
  if (!save.ok) {
    console.error("Booking insert failed:", await save.text());
    return json(500, { error: "Your booking could not be saved. Please try again." });
  }

  return json(201, {
    ok: true,
    booking: {
      bookingRef,
      customerName: record.customer_name,
      customerEmail: record.customer_email,
      destination: record.destination,
      departureDate: record.departure_date,
      durationDays: record.duration_days,
      packageName: record.package_name,
      total: record.estimated_total_inr,
      status: "booked"
    },
    message: "Your Smart Tourist booking is saved to your account."
  });
};
