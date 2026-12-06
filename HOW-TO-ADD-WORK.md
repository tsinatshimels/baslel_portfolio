# How Baslel adds new work (no coding, no server)

Everything on the site — promo videos, projects, banners — comes from **one file: `works.js`**.
The page builds the thumbnails, play buttons, filter tabs and video player by itself.

There are two ways to add work. Pick whichever feels easier.

---

## Option 1 — Edit `works.js` on GitHub (works from a phone too)

1. Upload the video to YouTube (normal video or Short).
2. Open the repo on github.com → click **works.js** → click the ✏️ pencil (Edit).
3. Copy an existing block like this one and paste it at the **top** of the `works:` list:

```js
    {
      title: "Coffee Shop Ad",
      link: "https://youtu.be/XXXXXXXXXXX",
      category: "Commercial",
      description: "Short sentence about the project.",
      tags: ["Premiere Pro", "Color Grading"]
    },
```

4. Change the text, then click **Commit changes**. The live site updates in a minute or two.

**Tips**
- Any YouTube link works: `youtu.be/...`, `youtube.com/watch?v=...`, or `youtube.com/shorts/...`.
- Shorts are shown as tall vertical cards automatically.
- Add `size: "wide",` to make a card twice as wide, or `size: "featured",` for the big highlighted card.
- A new `category` name automatically creates a new filter button.
- To put a video in the big **Latest Promos** section, add it to the `promos:` list instead.
- **New banner/graphic:** on GitHub click **Add file → Upload files**, upload the image, then add
  `{ image: "my-banner.jpg" },` to the `graphics:` list.
- Keep the quotes `"..."` and the comma `},` after each block. If the site goes blank, a comma or quote is missing.

---

## Option 2 — Google Sheet (easiest on the phone, no GitHub at all)

One-time setup (Tsinat does this once):

1. Create a Google Sheet. In row 1 type exactly these headers:

   | title | link | category | description | tags | size | promo |
   |---|---|---|---|---|---|---|

2. **File → Share → Publish to web** → choose the sheet → choose **Comma-separated values (.csv)** → **Publish**.
3. Copy the link and paste it into `works.js`:
   `googleSheetCSV: "https://docs.google.com/spreadsheets/d/e/.../pub?output=csv",`
4. Share the sheet with Baslel (Editor).

After that Baslel just **adds a row** in the Google Sheets app:

| title | link | category | description | tags | size | promo |
|---|---|---|---|---|---|---|
| Wedding Highlight | https://youtu.be/XXXXXXXXXXX | Wedding | Cinematic wedding recap | Premiere Pro, Color | wide | |
| New Year Promo | https://youtu.be/YYYYYYYYYYY | Promo | | | | yes |

- `tags` = comma-separated. `size` = blank, `wide`, `featured` or `vertical`.
- `promo` = `yes` puts it in the **Latest Promos** section.
- Sheet rows appear first, before the works in `works.js`.
- Google can take up to ~5 minutes to show sheet changes on the site.

---

## Contact form

Right now the form opens the visitor's email app with the message already written.
To get messages straight into Gmail instead: create a free form at **formspree.io**,
copy its ID (e.g. `xyzabcd`) and paste it into `works.js` → `formspreeId: "xyzabcd",`.
