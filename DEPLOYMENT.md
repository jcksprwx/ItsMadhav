# Deployment Guide — GitHub & Cloudflare Pages

ItsMadhav is a static Astro site optimized for **Cloudflare Pages** with automatic deployments from GitHub.

## 1. Push Repository to GitHub

```bash
git init
git add .
git commit -m "Initial ItsMadhav publication"
git branch -M main
git remote add origin https://github.com/<your-username>/itsmadhav.git
git push -u origin main
```

## 2. Connect to Cloudflare Pages

1. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your `itsmadhav` GitHub repository.
3. Configure the build settings:
   - **Production branch:** `main`
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. (Optional) Add environment variables under **Settings → Environment variables**:
   - `PUBLIC_CF_ANALYTICS_TOKEN`
   - `PUBLIC_NEWSLETTER_ENDPOINT`
   - `PUBLIC_GISCUS_REPO`, `PUBLIC_GISCUS_REPO_ID`, `PUBLIC_GISCUS_CATEGORY`, `PUBLIC_GISCUS_CATEGORY_ID`
   - `PUBLIC_ADSENSE_CLIENT_ID`
   - `PUBLIC_GSC_VERIFICATION`, `PUBLIC_BING_VERIFICATION`
5. Click **Save and Deploy**.

Preview deployments will automatically build for every pull request branch.

## 3. Configure Custom Domain (`itsmadhav.in`)

1. In your Cloudflare Pages project, go to **Custom domains** → **Set up a custom domain**.
2. Add `itsmadhav.in` and follow the DNS prompt (CNAME / apex record managed automatically if the domain is on Cloudflare DNS).
3. Add `www.itsmadhav.in` and configure a Cloudflare Redirect Rule to permanently redirect (`301`) `www.itsmadhav.in/*` → `https://itsmadhav.in/$1` for canonical consistency.
4. Confirm SSL/TLS encryption mode is set to **Full (strict)** and **Always Use HTTPS** is enabled.

## 4. Post-Deployment Checklist

- Verify `/` homepage loads over HTTPS with clean typography and theme toggle.
- Verify `/category/android`, `/category/windows`, and all 12 categories render.
- Verify `/search` and the `Ctrl+K` modal return Pagefind results.
- Verify `/rss.xml`, `/atom.xml`, `/sitemap-index.xml`, and `/robots.txt` return HTTP 200.
- Verify draft/future test articles return 404.
- Verify security headers from `public/_headers` in browser DevTools.
- Submit `https://itsmadhav.in/sitemap-index.xml` to Google Search Console and Bing Webmaster Tools.
