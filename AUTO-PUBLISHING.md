# Automated Daily Drafts (GitHub Actions + Gemini API)

ItsMadhav includes an optional **Pull Request–based** automation workflow that generates **12 detailed articles per day (1 per category)** using the **Gemini API**, pairs each post with **non-copyrighted WebP cover, thumbnail, and in-body reference images**, validates the build, and opens a **Pull Request for Madhav to review and merge**.

> Nothing publishes directly to `main` without your approval. Merge the PR to publish live on Cloudflare Pages.

## 1. Add GitHub Secrets

Go to your GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**:

- **`GEMINI_API_KEY`** *(required)* — Your API key from [Google AI Studio](https://aistudio.google.com/).
- **`UNSPLASH_ACCESS_KEY`** *(optional, recommended #1)* — Access Key from [Unsplash Developers](https://unsplash.com/developers) for crisp editorial photos.
- **`PIXABAY_API_KEY`** *(optional, recommended #2)* — Free API key from [Pixabay](https://pixabay.com/api/docs/) for crisp landscape photos.
- **`PEXELS_API_KEY`** *(optional)* — API key from Pexels (currently paused for new keys). If none of these keys are set, the script automatically uses **Openverse** + **Wikimedia Commons** (Public Domain / CC-BY) with a branded Sharp SVG→WebP fallback.
- **`GEMINI_MODEL`** *(optional)* — Defaults to `gemini-3.5-flash-lite`.

## 2. Enable Pull Request Creation Permission

Go to **Settings → Actions → General → Workflow permissions**:
- Select **Read and write permissions**
- Check **Allow GitHub Actions to create and approve pull requests**
- Click **Save**

## 3. Schedule & Manual Runs

- **Automatic schedule:** Daily at `03:30 UTC` (**09:00 AM IST**).
- **Manual run:** Go to the **Actions** tab → **Daily Auto-Draft (12 Categories PR)** → **Run workflow**. You can leave `category` blank for all 12 categories, or pass a single slug like `android` or `windows`.

## 4. Test Locally (Dry Run)

Check RSS fetching without calling Gemini or writing files:

```bash
node scripts/auto-draft-daily.mjs --dry-run
```

Or test one category locally with your key:

```bash
GEMINI_API_KEY=your_key_here node scripts/auto-draft-daily.mjs --category windows
```

## Image Licensing Safety

- Only uses **Pexels** (when `PEXELS_API_KEY` is set), **Wikimedia Commons** (strictly filtered to Public Domain / CC0 / CC-BY), or original Sharp-generated SVG→WebP covers.
- **Never** pulls images from Pinterest or unlicensed websites.
- Automatically generates all 3 sizes:
  - Cover: `public/images/articles/<slug>.webp` (`1200×675`)
  - Thumbnail: `public/images/articles/thumbnails/<slug>.webp` (`640×360`)
  - In-body reference image: `public/images/articles/body/<slug>-ref.webp` (`1000×562`)
