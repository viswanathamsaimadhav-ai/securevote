# SecureVote — Supabase setup

This build uses Supabase Auth + PostgreSQL as its only authentication and application-data backend. Base44 SDK usage has been removed from the runtime.

## 1. Configure Supabase
1. Create a Supabase project.
2. Open **SQL Editor** and run the complete `supabase/schema.sql` file.
3. In Project Settings → API, copy the Project URL and anon/public key.
4. Create `.env` from `.env.example` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never put a service-role key in frontend environment variables.
5. In Authentication → URL Configuration, set your deployed site URL and add the local development URL to Redirect URLs.

## 2. Create an admin account
1. Sign up through the app.
2. In Supabase SQL Editor, run `update public.profiles set role = 'admin' where email = 'YOUR_EMAIL@example.com';` using your own account email.
3. Sign out and sign back in so the updated role is loaded. Do not let public users choose their own role.

## 3. Run locally
```bash
npm install
npm run dev
```

## 4. Deploy to Vercel
Set the two Vite environment variables in Vercel → Project → Settings → Environment Variables, then redeploy. The Vite base path is `/` and `vercel.json` supplies the SPA rewrite.

## Notes / demo scope
- Voting is submitted through the `cast_vote` Postgres function. It checks the signed-in user, election window, candidate/election relationship and one-vote-per-user constraint in one transaction.
- Candidate and election totals are incremented inside that transaction.
- `vote_hash` is a receipt identifier, not proof of a public blockchain transaction. The UI should describe it as a database-backed verification receipt unless a real chain is added.
- This is a college demonstration implementation, not a certified election system.
- AI assistant, email, SMS and file-generation integrations from Base44 are not migrated; their old exports now fail with an explicit configuration message if called.
