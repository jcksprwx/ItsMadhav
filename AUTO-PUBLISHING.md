# Automated Daily Publishing (GitHub Actions + Gemini API)

ItsMadhav includes an automated workflow that generates or updates up to **12 detailed articles per day (1 per category)** using the **Gemini API**, pairs each new post with **two separate non-copyrighted WebP photos** (cover/thumbnail + different in-body reference photo), validates the build, and **commits & pushes directly to `main`** so Cloudflare Pages deploys automatically.

## 1. Add GitHub Secrets

Go to your GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**:

- **`GEMINI_API_KEY`** *(required)* — Your API key from [Google AI Studio](https://aistudio.google.com/).
- **`UNSPLASH_ACCESS_KEY`** *(optional, recommended #1)* — Access Key from [Unsplash Developers](https://unsplash.com/developers) for crisp editorial photos.
- **`PIXABAY_API_KEY`** *(optional, recommended #2)* — Free API key from [Pixabay](https://pixabay.com/api/docs/) for crisp landscape photos.
- **`PEXELS_API_KEY`** *(optional)* — API key from Pexels (currently paused for new keys). If none of these keys are set, the script automatically uses **Openverse** + **Wikimedia Commons** (Public Domain / CC-BY) with a branded Sharp SVG→WebP fallback.
- **`GEMINI_MODEL`** *(optional)* — Defaults to `gemini-3.5-flash-lite`.

## 2. Enable Write Permission

Go to **Settings → Actions → General → Workflow permissions**:
- Select **Read and write permissions**
- Click **Save**

## 3. Schedule (via cron-job.org) & Manual Runs

- **Automatic schedule:** Triggered daily at **07:17 AM IST** (`01:47 UTC`) via [cron-job.org](https://cron-job.org/) calling GitHub's `workflow_dispatch` API:
  - **URL:** `https://api.github.com/repos/jcksprwx/ItsMadhav/actions/workflows/daily-auto-draft.yml/dispatches`
  - **Method:** `POST`
  - **Headers:**
    - `Accept: application/vnd.github+json`
    - `Authorization: Bearer YOUR_GITHUB_FINE_GRAINED_TOKEN` (requires `Actions: Read and write` on `ItsMadhav`)
    - `X-GitHub-Api-Version: 2022-11-28`
    - `Content-Type: application/json`
    - `User-Agent: cron-job-org-itsmadhav`
  - **Body:** `{"ref":"main"}`
- **Manual run:** Go to the **Actions** tab → **Daily Auto-Publish (12 Categories)** → **Run workflow**. Leave `category` blank for all 12 categories, or pass a single slug like `android` or `windows`.

## 4. Duplicate Prevention & Updates

- Existing published articles are checked before writing each post.
- **Create:** Only genuinely new topics (also verified against existing slugs and title similarity).
- **Update:** If a trending topic adds meaningful new information to an existing post, the existing file is updated **in place** (`updatedAt` refreshed, URL slug & images preserved).
- **Skip:** Already covered with no significant new data.

## 5. Distinct Non-Copyrighted Images

Every new post fetches **two different photos** (deduplicated across the entire run):
- Cover (`1200×675` WebP): `public/images/articles/<slug>.webp`
- Thumbnail (`640×360` WebP): `public/images/articles/thumbnails/<slug>.webp`
- Separate in-body reference photo (`1000×562` WebP): `public/images/articles/body/<slug>-ref.webp`

**Never** pulls images from Pinterest or unlicensed websites.
