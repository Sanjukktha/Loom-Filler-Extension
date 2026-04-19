# Screenshot guide

The Chrome Web Store requires at least **1 screenshot** (max 5) at exactly **1280×800** or **640×400** pixels. I'd do three screenshots at **1280×800** — that's the size Google prefers and it fills the listing hero better.

You'll capture these in Chrome and save them as PNGs. Names don't matter — the dashboard lets you reorder them by drag.

---

## Setup (once)

1. In Chrome, open DevTools: **F12** (or **Ctrl+Shift+I**).
2. Click the **"Toggle device toolbar"** icon (top-left of DevTools — looks like a phone/tablet). This lets you resize the viewport to an exact size.
3. At the top of the viewport, set the dimensions to **1280 × 800**.
4. Load Loom Filler as an unpacked extension (if it isn't already):
   - `chrome://extensions` → Developer mode ON → Load unpacked → pick the `loom-filler/` folder.
5. Open the popup, paste a few demo snippets so the screenshots show realistic content. **Don't use your real personal info** in the screenshots — they're public. Use something like:
   ```
   Acme Corporation
   xxx
   5551234567
   xxx
   123 Main Street,
   Springfield, IL
   62701
   xxx
   hello@example.com
   ```

---

## Screenshot 1 — The popup with snippets

**Goal:** show someone what the extension looks like when they click the toolbar icon.

1. Go to any plain site (e.g., https://example.com) with DevTools open at 1280×800.
2. Click the Loom Filler toolbar icon to open the popup.
3. With the popup open, take a Chrome screenshot:
   - Open DevTools Command Menu: **Ctrl+Shift+P**
   - Type `Capture full size screenshot` → Enter
4. Chrome saves a PNG to Downloads. Rename it `01-popup.png`.

If the popup closes when DevTools grabs focus — alternative: use the Snipping Tool (Win+Shift+S), crop to exactly 1280×800, save as PNG.

---

## Screenshot 2 — The autocomplete dropdown in action

**Goal:** show the actual value prop — a dropdown appearing as you type.

1. Go to a site with a simple form — a good one is Google's search page (https://google.com) or a search bar on any site.
2. Click into the input and type the first letter of one of your demo snippets (e.g., `A` for "Acme Corporation"). The dropdown should appear.
3. With the dropdown visible, take a Chrome screenshot via Command Menu → `Capture screenshot` (not full size — just the viewport).
4. Save as `02-dropdown.png`.

Tip: before capturing, Ctrl+Shift+P → `Capture node screenshot` is also an option if you want to grab just a specific element.

---

## Screenshot 3 — Multi-line address being filled

**Goal:** show the multi-line snippet feature, which is the "wow" moment.

1. Go to any site with a `<textarea>` — for example the "Tell us about yourself" box on LinkedIn, or any contact form, or a Reddit compose box.
2. Type the first character of your multi-line address snippet (e.g., `1` for "123 Main Street...").
3. Capture the dropdown shown under the caret, with the textarea visible.
4. Save as `03-multiline.png`.

---

## Optional: promo tile (440×280)

If you want a little extra polish, make a 440×280 PNG showing just the logo + "Loom Filler" text on a clean background. Not required for approval, but shows up in some Store placements. Easiest tool: Figma or Canva, free, takes 5 min.

---

## Upload order in the dashboard

Upload in this order so the listing tells a story:
1. `01-popup.png` — "here's the tool"
2. `02-dropdown.png` — "here's what it does"
3. `03-multiline.png` — "here's why it's useful"
