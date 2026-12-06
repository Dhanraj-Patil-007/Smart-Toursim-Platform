# Smart Tourist — customer booking web app

This build is designed for **in-platform bookings**. Customers register and sign in with their own email address, confirm a trip, and receive a booking ticket saved to their account. The signed-in Supabase user is the source of truth for the ticket's name and email.

There is **no supplier reservation, payment gateway, or automatic business/customer email** in this version. A `BOOKED` ticket means the booking was recorded by Smart Tourist, not that a hotel, airline, or transport supplier has separately confirmed a reservation.

## Run locally

This project uses Netlify Functions, so do not open the HTML files by double-clicking them.

1. Install Node.js (LTS).
2. Extract this ZIP.
3. Open a terminal in the `smart-tourist-final` folder.
4. Run:

```bash
npm install
npx netlify-cli dev
```

5. Open the local URL printed by Netlify CLI (usually `http://localhost:8888`).

## Connect customer accounts and booking storage

You need one free Supabase project for secure accounts and persistent bookings.

1. Create a project at https://supabase.com.
2. Open its SQL Editor and run the complete `supabase-schema.sql` file.
3. In Supabase Authentication, enable Email provider. Choose whether email confirmation is required. If enabled, configure Supabase's email delivery and set the Site URL and redirect URL to your local/deployed domain, including `/signin.html` and `/reset-password.html`.
4. In Project Settings → API, copy the Project URL and anon/public key. Copy the service-role key separately; it must remain secret.

## Configure Netlify

In Netlify → Site configuration → Environment variables, add:

- `SUPABASE_URL` — your Supabase Project URL
- `SUPABASE_ANON_KEY` — your Supabase anon/public key
- `SUPABASE_SERVICE_ROLE_KEY` — your Supabase service-role key (server-side only)

Do not put the service-role key in HTML, JavaScript, GitHub, or any public file. Redeploy after adding or changing variables.

For local development, you can create a `.env` file from `.env.example` and fill in the same three values. Do not upload `.env` or commit it to source control.

## Deploy

1. Push the project folder to a private GitHub repository or deploy it with Netlify CLI.
2. In Netlify, import the repository (publish directory is `.`; functions directory is `netlify/functions`).
3. Add the three environment variables above.
4. In Supabase Authentication → URL Configuration, set the production Site URL and allowed redirect URL to `https://YOUR-DOMAIN/signin.html` and `https://YOUR-DOMAIN/reset-password.html` (replace with your actual domain).
5. Open the deployed site and test a new account, email verification if enabled, sign-in, all three package pages, one booking per package, ticket display, refresh, sign-out and sign-in again.

## Automated checks

Run:

```bash
npm run check
npm test
```

These tests use mocked Supabase responses. They check application behavior, but they do not prove your own Supabase project is configured. Run one live end-to-end test on your deployed site before launch.

## Booking behavior

- Registration and password authentication are handled by Supabase Auth. Passwords are not stored by this website.
- The signed-in Supabase user ID and email are attached to each booking on the server. The email sent in a browser request is ignored.
- Each successful booking gets a unique `ST-...` reference and `booked` status.
- Booking history is protected by Supabase Row Level Security; customers can read only their own records.
- The ticket is shown on the confirmation page and can be reopened from My bookings. The customer can print it or save it as a PDF.
- No payment is taken. The ticket confirms an in-platform booking record only.

## Owner details to complete before public launch

- Replace the brand/contact placeholders with your registered business name, support contact and address.
- Verify package inclusions, photos, destination information, estimates and legal wording.
- Publish customer support, cancellation and refund terms appropriate to your business.
- Set up Supabase production email verification and password-reset email delivery.
- Keep the Supabase service-role key private and enable MFA for the Supabase/Netlify owner accounts.
