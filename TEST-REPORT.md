# Automated test report

Run from the project root:

```bash
npm run check
npm test
```

## Passed in this build environment

- JavaScript syntax checks for browser scripts and Netlify Functions.
- Mocked account creation and sign-in flows, session storage, redirect, remembered email and invalid-credentials feedback.
- Account helper reads the current Supabase session identity and email, rather than trusting an email submitted with a booking.
- Sign-out calls Supabase and clears the local app session.
- Booking endpoint fails closed when required Supabase configuration is missing.
- Booking endpoint rejects unauthenticated requests and invalid trip details.
- Gold, Silver and Diamond bookings each pass the mocked persistence path.
- Booking rows use the authenticated Supabase user ID and email, ignoring any email supplied in the request body.
- Successful bookings receive a unique reference and `booked` status.
- No supplier, payment or email API is called by the booking endpoint.
- Database failure does not return a false success.
- Account booking-history endpoint returns ticket fields for the authenticated user (database row-level security restricts access to that user's rows).
- Ticket page requires a signed-in account and finds the ticket only in that account's booking history.
- Local HTML links and local assets are audited separately before packaging.

## Not testable without the owner's accounts

- Real Supabase registration, email verification, sign-in, password reset and token refresh.
- Real persistent database inserts and customer booking-history retrieval.
- Real Netlify deployment and serverless function execution on the owner's domain.
- Actual hotel/transport reservations and payments; neither is part of this version.

The automated account and booking tests use mocked Supabase responses. They verify application handling, not live third-party service delivery. The owner must configure Supabase and run one real end-to-end test on the deployed domain before opening registration to customers.
