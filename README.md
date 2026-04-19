# Loom Filler

A lightweight Chrome extension that lets you save your own text snippets — names, phone numbers, addresses, emails, boilerplate, whatever you type over and over — and weaves them into any text field on the web with an inline autocomplete dropdown.

It works on plain `<input>` and `<textarea>` fields, on contenteditable surfaces like Gmail compose and Notion, and on sites built with React or Vue. It doesn't wait for Chrome's built-in autofill to guess what a field is — if you saved it, you can summon it anywhere.

> **Check it out for yourself here:** _[Chrome Web Store link — coming soon]_

---

## What it does

1. Click the toolbar icon, paste in your snippets (one block of text per snippet, separated by a line containing only `xxx`), hit Save.
2. Go anywhere on the web, click into a text field, start typing.
3. A small dropdown appears under your caret with matching snippets.
4. `↑` / `↓` to move, `Enter` or `Tab` to accept, `Esc` to dismiss. You can also click a suggestion.

Only the current "token" you're typing (since the last space or newline) gets replaced — nothing earlier in the field is touched. Multi-line snippets like mailing addresses paste in with their line breaks intact.

---

## Why it's different from Chrome's built-in autofill

- **Works on any field.** Chrome autofill depends on the site tagging the input as a name/address/phone. Loom Filler doesn't care — if it's a text field, you can fill it.
- **You control the content.** Whatever you paste into the popup is what gets suggested. No heuristics, no surprises.
- **It's for more than forms.** Save code snippets, email templates, commonly-typed phrases, whatever.

---

## Privacy

Everything you save lives in your own Chrome profile's sync storage. It syncs across your own Chrome-signed-in browsers and nowhere else. The extension makes **no network requests**, collects no analytics, and has no backend — there's nothing for anyone else to see.

Password fields are deliberately skipped. Hidden, disabled, and readonly fields are skipped too.

---

## Features

- Case-insensitive prefix matching (type `S` → see anything that starts with S)
- Up to 5 suggestions per match, shorter ones ranked first
- Keyboard-first: arrows + Enter/Tab/Esc
- Works inside iframes and open shadow roots
- Picks up dynamically-added inputs via `MutationObserver`
- Global on/off toggle in the popup
- Dropdown renders in a Shadow DOM so site CSS can't interfere
- Undo-friendly insertion (`Ctrl+Z` after a paste reverts it)
- IME-aware — won't interrupt Japanese / Chinese / Korean composition
