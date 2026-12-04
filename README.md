# HOBBYLOGY website

A static portfolio site for the [HOBBYLOGY](https://www.youtube.com/@HOBBYLOGY) channel. No build step.

## Preview on your computer

```bash
python3 -m http.server 8000
```

Open http://localhost:8000

## Publish on GitHub Pages

The code lives in https://github.com/prajaktapatil691/hobbylogy

1. In the repository: **Settings → Pages → Source → GitHub Actions**.
2. Open the **Actions** tab, choose **Publish website** and select **Run workflow**.

The site will be at https://prajaktapatil691.github.io/hobbylogy/

After that, every push to `main` publishes the site again.

## Make changes

| To change | Edit |
|---|---|
| Text, email, Instagram link | `index.html` (search for `INSTAGRAM`) |
| Colours | the top of `styles.css` |
| Work pictures and titles | `WORK` in `app.js` and `assets/work/` |
| "Loved by millions" | `MOST_VIEWED` in `app.js` |

Subscriber and video counts on the gift tags (`index.html`, "Hi, I'm Prajakta") are typed by hand (as of November 2026).

## Latest uploads

The workflow refreshes `data/latest.json` once a day from the channel's public feed.
GitHub pauses scheduled workflows in a public repository after 60 days without repository
activity. If the list stops updating, re-enable the workflow in the **Actions** tab.
