# Deploy Billboard with email sign-in

1. In Vercel, add `DATABASE_URL` for your PostgreSQL database and `BETTER_AUTH_SECRET` with a unique random secret of at least 32 characters. Set variables separately for each environment and use a separate preview database.
2. Choose an email provider. For Brevo Free, verify a sender address in Brevo, enable transactional sending, and set `EMAIL_PROVIDER=Brevo`, `BREVO_API_KEY` (an API key) and `EMAIL_FROM` to your verified sender. Either a bare address or `Billboard <address>` works. For Resend (the default), add `RESEND_API_KEY` with sending access and `EMAIL_FROM` such as `Billboard <login@example.com>`. Use a sender domain verified in Resend. The Resend test sender is limited to the Resend account's own email.
3. Enable Vercel System Environment Variables so Better Auth can use `VERCEL_URL`. Set `BETTER_AUTH_URL` to the exact HTTPS origin visitors use if you have a custom domain. The app also trusts the deployment, branch and production URLs supplied by Vercel. Redeploy after updating these variables. For local development use the localhost origin.
4. Run `npx prisma migrate deploy` against the intended database before rollout. Generate the Prisma client before building with `npm ci && npx prisma generate`, then build with `npm run build`. Ensure each permitted work email domain has an `ApprovedDomain` record.
5. Use an inbox you control on an approved work domain. Request a code, verify it, complete the research profile and return to the planner. Submit another code request, confirm it delivers, and verify the previous code no longer grants access.

`OTP_TEST_MAIL_URL` is reserved for local development. It accepts a loopback HTTP mailbox at `http://127.0.0.1:<port>/mail`. Production uses the selected provider.

## Admin console

Open `/console` with a verified account whose application-level `User.role` is `admin`. Organisation membership roles do not grant console access. Console pages and server actions check the role in the database.

Problem Planner ranks catalogue terms locally. Only the optional console interest analysis needs an OpenAI project API key. Set `OPENAI_API_KEY` in the server environment and optionally `OPENAI_MODEL` (default `gpt-4.1-mini`), then redeploy. Generate or refresh to submit aggregate topic counts. Viewing a saved analysis uses the existing database audit record. Email actions send through the configured transactional provider and require the recipient confirmation and exact phrase.
