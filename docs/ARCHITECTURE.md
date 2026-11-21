# Architecture and threat model

Next.js on Vercel. The credential-free preview uses browser-scoped demo storage and is explicitly not cross-device persistence. Production targets Postgres/Supabase with RLS.

- Organization identity comes from the server session, never input.
- Labels use 128+ random bits. Lookup is HMAC-SHA256; reprint, rotate, and revoke are explicit.
- Referrer-Policy is no-referrer; tokens are redacted from logs.
- One unresolved request per stock point is a partial unique constraint.
- State transition plus audit insert is one guarded transaction/RPC.
- Shared Postgres/Redis rate limits; never function memory.
- Security tests begin at foundation.
