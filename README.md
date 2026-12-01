# Ainain's December

A private, hand-crafted winter-night Kashmir paper-theatre advent calendar of eleven doors (1–11 December), ending on Ainain's birthday and glowing softly through 31 December.

---

## 1. Previewing Locally

Because the site reads `content.json`, run a small local web server from the project folder rather than opening `index.html` directly via `file://`:

```bash
# Python 3 (built into macOS)
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser (or test mobile layout at `390px` width in DevTools).

### Testing All Doors (`?preview=all`)

To open every door regardless of today's date, add `?preview=all` to the URL:

```text
http://localhost:8080/?preview=all
```

> **Important:** Never send the `?preview=all` link to Ainain. Send only the plain URL without query parameters.

---

## 2. Editing Your Words (`content.json`)

All personal messages live in `content.json`. Any entry still wrapped in `[square brackets]` (or left as `...`) is automatically hidden on the live site so placeholders never appear.

```json
{
  "doors": {
    "3": {
      "note": "Your first note for Door 3."
    },
    "5": {
      "photos": []
    },
    "7": {
      "hidden": false
    },
    "8": {
      "note": [
        "Line 1 on a chinar leaf",
        "Line 2",
        "Line 3",
        "Line 4",
        "Line 5"
      ]
    }
  },
  "birthday": {
    "letter": [
      "First paragraph of her birthday letter.",
      "Second paragraph.",
      "Third paragraph."
    ],
    "age": ""
  },
  "daily": [
    "Quiet line for 12 December",
    "Line for 13 December"
  ]
}
```

- **Door 3 & Door 8:** Remain hidden in the calendar until you replace the `[placeholder]` text with your own lines.
- **Birthday age (`birthday.age`):** Leave as `""` to omit, or put a number/label if you want it shown on the birthday screen.
- **Daily lines (`daily`):** Shown one per day from **12 to 31 December** (rotating through the non-placeholder lines you write).

### Optional Settings (`scripts/config.js`)

- `WHATSAPP_NUMBER`: Currently `'919622450753'` (country code, no `+`), used for Door 9 coupons and the Door 11 "Tell Kamran" button.
- `SCARF_COLOR`: Optional hex/CSS colour for the snowman's scarf in Door 4 (e.g. `'#b8432e'`). Leave `''` for warm amber.
- `YEAR`, `FIRST_DOOR`, `BIRTHDAY`: Set for `2026`, `1–11 December`.

---

## 3. Adding Photos (Door 5) & Voice Note (Door 7)

### Door 5 — Polaroids (`/assets/photos/`)
1. Place up to **6** photos in `/assets/photos/` (e.g. `1.jpg`, `2.jpg`).
2. List their exact filenames in `content.json` under `doors["5"].photos`:
   ```json
   "5": {
     "photos": ["1.jpg", "2.jpg", "3.jpg"]
   }
   ```
3. Photos are never filtered, cropped, or altered, and use `alt="Ainain"`.
4. If `photos` is empty, the 6 Polaroid frames develop into warm abstract glows instead.

### Door 7 — Voice Note (`/assets/voice/note.mp3`)
1. Export or convert your voice note to MP3 and save it as:
   `/assets/voice/note.mp3`
2. Audio plays **only** when Ainain taps the radio.
3. If `note.mp3` is missing, the radio shows a tiny sleeping moon and says *Coming soon*.
4. To remove Door 7 completely, set `"7": { "hidden": true }` in `content.json`.

---

## 4. How Unlock Times Work

- Doors unlock using **Ainain's local device date** (no server clock, no UTC offset surprises).
- Door *n* (`1` through `11`) unlocks at **00:00 (midnight) local time** on `n December`.
- Door 11 (her birthday finale) unlocks at **00:00 local time on 11 December**.
- From **12 to 31 December**, the valley stays warmly lit in "December keeps going" mode, adding a star and snow each day. Missed days never show a gap or count.
- Opened doors, redeemed coupons, her snowman, and whether she's completed the birthday finale are remembered locally in `localStorage` (and everything still works if storage is disabled).

---

## 5. Sharing Privately

The site already includes `<meta name="robots" content="noindex, nofollow">` and has zero analytics or trackers.

Simplest private deployment:
1. **Netlify Drop** (`https://app.netlify.com/drop`) or **Vercel**: drag-and-drop this folder to deploy in seconds.
2. Give the project an **unguessable random subdomain** (for example `ainain-dec-7f3a9c.netlify.app` or similar) and do not link it publicly anywhere.
3. Verify the live site with `?preview=all` on your phone, then send her the **plain** link (without `?preview=all`).
