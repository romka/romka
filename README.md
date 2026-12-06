Contents of Roman Arkharov’s personal blog [romka.eu](https://romka.eu).

Mirrors of the blog are available on [Render](https://romka-eu.onrender.com/), [Netlify](https://nimble-figolla-e0e98e.netlify.app/), and IPFS.

## Publishing the blog

Run production releases directly on `romka-hs1` as `agent` from `/srv/projects/romkaeu`. The two Hugo outputs together take about 26 GiB. Keep builds on `/srv`; copying them through the XPS or staging them in its RAM-backed `/tmp` adds a full transfer before the upload even starts.

### Check the deployment targets

```bash
cd /srv/projects/romkaeu
hugo version
ssh -o BatchMode=yes -o ConnectTimeout=8 romka.eu 'test -w /var/www/romka.eu/public'
netlify status
df -h /srv/scratch/agent
```

The host has Hugo Extended 0.163.3, a dedicated SSH deploy key and an authenticated Netlify CLI. The SSH check exits zero on success. Netlify should show project `nimble-figolla-e0e98e` and URL `https://mirror2.romka.eu`. Run Netlify commands from the original checkout, where the local project link is stored. If either check fails, restore access before publishing to that target. The owner can renew Netlify authorization with `netlify login`.

### Build the intended commit

For a release from `main`, record the approved commit SHA and build a clean copy. This keeps local drafts out of production. The following blocks share one Bash shell. Replace the placeholder with the release SHA.

```bash
set -euo pipefail
repo=/srv/projects/romkaeu
commit=$(git -C "$repo" rev-parse --verify '<release-sha>^{commit}')
release=$(mktemp -d "/srv/scratch/agent/romkaeu-${commit:0:8}-XXXXXX")
git clone --local --no-checkout "$repo" "$release/source"
git -C "$release/source" checkout --detach "$commit"
git -C "$release/source" submodule update --init --recursive

cd "$release/source"
hugo --environment production --destination "$release/public"
hugo --environment netlify --minify --destination "$release/public-netlify"
```

Check the affected pages in both languages and the homepage listings in both outputs. If verified outputs for this exact commit already exist, reuse their release directory.

### Publish and verify

```bash
cd "$repo"
rsync -az --itemize-changes "$release/public/" romka.eu:/var/www/romka.eu/public/
netlify deploy --prod --dir "$release/public-netlify" --no-build
```

For a new post, this updates changed files in place. If the release also removes or moves published pages, review `rsync -az --dry-run --delete --itemize-changes` with the same source and destination before applying deletions. The older `deploy.sh` builds the current working tree, uses `--delete` for the primary site, and can continue after a failed step.

**Render** builds independently from GitHub using [render.yaml](render.yaml) and [render-build.sh](render-build.sh). Check the deploy for service `romka-eu` against the intended commit. If it has not started, deploy that commit in the Render dashboard. A GitHub push alone does not confirm publication.

Fetch the changed Russian and English URLs anonymously on `https://romka.eu`, `https://mirror2.romka.eu` and `https://romka-eu.onrender.com`. Verify the expected new text or asset and the homepage links as well as HTTP 200. Report the result per target. IPFS has no publish step in these scripts.

---

### 📬 Telegram Integration for Hugo Blog

This project includes a helper script for automatically sending selected blog posts to a Telegram channel.

#### 🎯 Purpose

The setup is designed to automate Telegram publishing for a multilingual Hugo blog, using frontmatter metadata like `telegram: true`. It supports Telegram’s Markdown formatting and tracks which posts have already been sent or updated.

You don't need to worry about the Python internals — `venv` and `requirements.txt` are simply support tools that make the Telegram integration work smoothly.

#### 📁 Project Structure
```
.
├── content/
├── telegram-data/
│   └── post_to_telegram.py
│   └── telegram_mappings.csv
├── requirements.txt
└── venv/ (optional, local)
```

- `telegram-data/post_to_telegram.py` — the main script that reads your Hugo Markdown posts and sends them to Telegram via the Bot API.
- `telegram-data/telegram_mappings.csv` — a CSV file that maps each blog post’s relative path and language to its corresponding Telegram `message_id`, along with timestamps of when it was first sent or last updated.

#### ⚙️ Configuration

Before running the script, make sure to configure the following:

- `BASE_URL` — the public URL of your blog, set at the top of `post_to_telegram.py` (e.g., `https://myblog.com`).
- Telegram bot credentials per language:
    - `TELEGRAM_BOT_TOKEN_<LANG>` — the bot token for the target language (e.g., `TELEGRAM_BOT_TOKEN_RU`)
    - `TELEGRAM_CHAT_ID_<LANG>` — the channel or group ID for the corresponding language (e.g., `TELEGRAM_CHAT_ID_RU`)
- *(Optional)* `TELEGRAM_CONTENT_TYPES` — a comma-separated list of content folders to scan (e.g., `content/blog,content/note`)

All configuration values should be set via environment variables before running the script.

#### 🤖 Automating with GitHub Actions

The `telegram-data/post_to_telegram.py` script is GitHub Actions–friendly. You can set up a workflow to trigger on every push to the `main` branch, detect which Markdown files were changed, and pass those files to the script.

Thanks to GitHub’s built-in secret management, Telegram bot tokens and channel IDs can be stored securely and injected at runtime. This makes the publishing process fully automated and seamlessly integrated into your content workflow.
