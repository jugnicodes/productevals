# Deploying `productevals.co`

This folder is a clean, zero-build static site (`index.html`, `styles.css`, `app.js`, `config.js`). You can deploy it to your `productevals.co` domain in under 5 minutes for free.

## Step 1 · Wire Up Live Beta Signups (2 minutes)
Right now, form submissions save locally for preview testing. To receive real emails from beta PMs & Engineers:

1. Create a free form at [Formspree](https://formspree.io) (or [Basin](https://usebasin.com) / [Tally](https://tally.so)).
2. Copy your form's POST endpoint URL (e.g., `https://formspree.io/f/abcd1234`).
3. Open `config.js` and paste it into `waitlist.formEndpoint`, and add your LinkedIn / X links under `instructor`.

## Step 2 · Deploy & Connect `productevals.co`

### Option A · Cloudflare Pages (Recommended — fast global CDN, free SSL)
1. Push this folder to a GitHub repo (or drag-and-drop upload in **Cloudflare Dashboard → Workers & Pages → Create → Pages → Direct Upload**).
2. Open your Pages project → **Custom domains → Set up a custom domain** → enter `productevals.co` (and optionally `www.productevals.co`).
3. Add the DNS records Cloudflare provides at your domain registrar (or transfer DNS to Cloudflare for automatic setup). SSL provisions automatically in ~2 minutes.

### Option B · Vercel + Porkbun DNS (Recommended)
1. Push this folder to GitHub → import in [vercel.com/new](https://vercel.com/new) (Framework Preset: **Other**, leave Build Command blank, Output Directory `.`).
2. In Vercel, go to **Project Settings → Domains** → add `productevals.co` (Vercel will also offer to redirect `www.productevals.co` → `productevals.co`).
3. In **Porkbun → Domain Management → `productevals.co` → DNS**:
   - Delete Porkbun's default `pixie.porkbun.com` parking records (`ALIAS` and `CNAME` for `www`) if present.
   - Add an `A` record: **Host** *(leave blank)* → **Answer** `76.76.21.21` *(or the exact IP Vercel displays in your Domains tab)*.
   - Add a `CNAME` record: **Host** `www` → **Answer** `cname.vercel-dns.com` *(or the exact CNAME target Vercel displays)*.
4. Save—Vercel automatically verifies DNS and provisions HTTPS within a few minutes.

### Option C · Netlify
1. Drag-and-drop this folder at [app.netlify.com/drop](https://app.netlify.com/drop) (or link your GitHub repo).
2. Go to **Domain management → Add a domain** → `productevals.co` and follow the DNS instructions.

## Preview Locally
```bash
python3 -m http.server 8090
```
Open http://localhost:8090
