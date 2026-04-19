# Chrome Web Store — Listing Copy

Copy-paste this into the Developer Dashboard fields when you submit.

---

## Store listing tab

### Name
```
Loom Filler
```

### Summary (short description — 132 char max)
```
Save your own text snippets and weave them into any input or textarea on the web with a fast, keyboard-driven autocomplete.
```
*(119 chars — under the limit.)*

### Category
```
Productivity
```

### Language
```
English
```

### Detailed description (paste into the big text box)

```
Loom Filler is a personal text-snippet autocomplete for Chrome. Save the things you type over and over — names, phone numbers, addresses, emails, boilerplate — and summon them into any text field on the web with a keystroke.

Unlike Chrome's built-in autofill, Loom Filler works on ANY field, not just ones the site has tagged as "name" or "address." Type into a plain input, a rich-text editor, a Gmail compose box, a Notion page — if you can type into it, Loom Filler can fill it.

HOW IT WORKS
1. Click the toolbar icon to open the popup.
2. Paste your snippets into the textarea. Separate each one with a line containing only "xxx".
3. Save. That's it.
4. Start typing in any text field on any site. If a snippet matches, a small dropdown appears below your caret.
5. Press ↑/↓ to move, Enter or Tab to accept, Esc to dismiss. You can also click a suggestion.

Only the current token you're typing (since the last space or newline) is replaced — nothing earlier in the field is touched. Multi-line snippets like mailing addresses keep their line breaks.

FEATURES
• Works on <input>, <textarea>, and contenteditable elements (Gmail, Notion, etc.)
• Works inside iframes and open shadow roots
• Works on React and Vue sites — values are set via the native setter so the framework sees the change
• Case-insensitive prefix matching
• Up to 5 suggestions per match, shorter ones ranked first
• Undo-friendly — Ctrl+Z reverts an insertion
• IME-aware — won't interrupt Japanese / Chinese / Korean composition
• Global on/off toggle in the popup
• Dropdown renders in a Shadow DOM so site CSS can't interfere

PRIVACY
Everything you save stays in your own Chrome profile. Loom Filler makes ZERO network requests, collects ZERO analytics, and has no backend. Password fields are deliberately skipped. Hidden, disabled, and read-only fields are skipped too.

Full privacy policy: https://github.com/Sanjukktha/Loom-Filler-Extension/blob/main/PRIVACY.md
Source code: https://github.com/Sanjukktha/Loom-Filler-Extension
```

---

## Privacy practices tab

### Single purpose
```
Personal text-snippet autocomplete for any text field on the web.
```

### Permission justifications

**`storage`**
```
Stores the user's saved snippets and their enable/disable preference locally in chrome.storage.sync so they persist across browser sessions and sync across the user's own Chrome-signed-in devices. The extension never reads this data anywhere other than on the user's own device.
```

**`activeTab`**
```
Used only to let the popup communicate with the currently focused tab when the user opens the popup (e.g., when toggling the enabled state). The extension does not read page content through this permission.
```

**`host_permissions: <all_urls>`**
```
The autocomplete dropdown needs to appear in text fields on any website the user visits. The content script listens for focus and typing events on input, textarea, and contenteditable elements only — it never reads the surrounding page content, page URLs, cookies, or any other data. Nothing is transmitted off-device.
```

### Data usage disclosure

Select/check these when Chrome asks "what user data does your extension handle?":

- [ ] Personally identifiable information
- [ ] Health information
- [ ] Financial and payment information
- [ ] Authentication information
- [ ] Personal communications
- [ ] Location
- [ ] Web history
- [ ] User activity
- [ ] Website content

**Leave all of them unchecked.** The extension handles none of these on the developer's behalf — it just lets the user put text into a text field they're already typing in.

Then check the three affirmations:
- ✅ I do not sell or transfer user data to third parties outside of the approved use cases.
- ✅ I do not use or transfer user data for purposes unrelated to my item's single purpose.
- ✅ I do not use or transfer user data to determine creditworthiness or for lending purposes.

### Privacy policy URL
```
https://github.com/Sanjukktha/Loom-Filler-Extension/blob/main/PRIVACY.md
```
*(GitHub renders the .md file as a readable page — acceptable to Google.)*

---

## Distribution tab

### Visibility
**Public** — if you want it discoverable in the Store.
**Unlisted** — if you only want people with the direct link to find it.

### Regions
All regions, unless you have a reason to restrict.

### Mature content
```
No
```

---

## After it's published

1. Google will give you a URL like `https://chromewebstore.google.com/detail/<extension-id>`.
2. Replace the placeholder line in `README.md`:
   ```
   > **Check it out for yourself here:** _[Chrome Web Store link — coming soon]_
   ```
   with:
   ```
   > **Check it out for yourself here:** https://chromewebstore.google.com/detail/<extension-id>
   ```
3. Commit and push: `git add README.md && git commit -m "Add Web Store link" && git push`.
