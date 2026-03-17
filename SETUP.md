# DeliverHub — Setup Guide
**Complete step-by-step from zero to live in 30 minutes**

---

## Step 1 — Create Supabase Project (10 min)

1. Go to **supabase.com** → Sign up (free)
2. Click "New project"
3. Name: `deliverhub`
4. Set a database password (save it in Bitwarden)
5. Select the region closest to you
6. Wait 2 minutes for it to initialize

**Get your API keys:**
- Go to: Settings → API
- Copy: "Project URL" → this is your `NEXT_PUBLIC_SUPABASE_URL`
- Copy: "anon public" key → this is your `NEXT_PUBLIC_SUPABASE_ANON_KEY`

**Run the database schema:**
- Go to: SQL Editor (left sidebar)
- Click "New query"
- Open the file `supabase-schema.sql` in this folder
- Copy ALL the contents into the SQL editor
- Click "Run"
- You should see "Success" with no errors

---

## Step 2 — Configure Your App (5 min)

1. In this folder, copy `.env.local.example` to `.env.local`:
   ```
   cp .env.local.example .env.local
   ```

2. Open `.env.local` and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```
   (Use your real values from Step 1)

---

## Step 3 — Test Locally (5 min)

```bash
npm install
npm run dev
```

Open http://localhost:3000

You should see the landing page.

Test signup:
- Click "Start free"
- Create an account with your email
- You'll be redirected to the dashboard

---

## Step 4 — Deploy to Vercel (10 min)

1. **Push to GitHub:**
   ```bash
   git add -A
   git commit -m "Initial DeliverHub app"
   git remote add origin https://github.com/YOURUSERNAME/deliverhub
   git push -u origin main
   ```
   (Create a new repo at github.com first)

2. **Deploy on Vercel:**
   - Go to vercel.com → "Add New Project"
   - Import your GitHub repo
   - **IMPORTANT: Add environment variables** before deploying:
     - `NEXT_PUBLIC_SUPABASE_URL` = your value
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your value
     - `NEXT_PUBLIC_APP_URL` = https://your-app.vercel.app (you'll know this after first deploy)
   - Click Deploy
   - Wait 2 minutes

3. **Update Supabase redirect URLs:**
   - Supabase → Authentication → URL Configuration
   - Site URL: `https://your-app.vercel.app`
   - Redirect URLs: `https://your-app.vercel.app/api/auth/callback`

---

## Step 5 — Set Up Lemon Squeezy (Later)

You can launch and test WITHOUT payments first.
Add payment later when you have your first interested users.

When ready:
1. Go to lemonsqueezy.com → Create account
2. Create a product: "DeliverHub Starter" at $19/month
3. Create another: "DeliverHub Pro" at $39/month
4. Add `LEMONSQUEEZY_API_KEY` to your .env.local and Vercel env vars

---

## Step 6 — Add Your Domain (Later)

1. Buy domain at namecheap.com (~$9/year)
2. In Vercel: Settings → Domains → Add your domain
3. Follow Vercel's DNS instructions (update at Namecheap)
4. Takes 5–30 minutes to propagate

---

## Your App URLs

- Landing page: `your-domain.com`
- Login: `your-domain.com/login`
- Dashboard: `your-domain.com/dashboard`
- Client portal: `your-domain.com/portal/[token]` (unique per client)

---

## How To Use It (Quick Demo)

1. **Sign up** at your app URL
2. Go to **Clients** → **New Client** → Add a test client
3. Go to the client → **New Workspace** → Name it "Website Project"
4. Upload a test file
5. Copy the **portal link** for your client
6. Open that link in a private browser window (as if you're the client)
7. You'll see the client portal with your file
8. Click "Approve" — it updates in real-time

---

## Troubleshooting

**"Invalid API key"** → Check your .env.local values match Supabase exactly

**"Row not found"** → Make sure you ran the full SQL schema in Supabase

**Blank page after login** → Check browser console for errors. Usually an env var issue.

**Files not uploading** → Make sure the storage bucket "deliverables" was created by the SQL schema

---

## Need Help?

Tell Claude Code what's happening and I'll fix it immediately.
Just say "I'm getting [error message]" and I'll debug it with you.
