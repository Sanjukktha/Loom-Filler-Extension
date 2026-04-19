# Loom Filler — Privacy Policy

_Last updated: April 19, 2026_

Loom Filler is a Chrome extension that lets you save your own text snippets and insert them into text fields on the web via an inline autocomplete dropdown.

## Data we collect

**None.**

- Loom Filler does not collect, transmit, sell, or share any personal or usage data.
- Loom Filler does not include any analytics, trackers, telemetry, or third-party SDKs.
- Loom Filler makes no network requests to any server, at any time, for any reason.

## Data you store

Everything you type into the extension's popup — your snippets and your enable/disable preference — is stored locally in your browser using Chrome's built-in [`chrome.storage.sync`](https://developer.chrome.com/docs/extensions/reference/api/storage) API.

- `chrome.storage.sync` is managed by Google as part of Chrome Sync. If you are signed into Chrome and have sync enabled, Google may sync this data across your own devices. This behavior is controlled entirely by your Chrome settings, not by Loom Filler.
- If sync storage is unavailable or over quota, Loom Filler falls back to `chrome.storage.local`, which stays on the current device only.

Loom Filler itself never reads this data anywhere other than on your own device, inside your own browser.

## Permissions — why they exist

- **`storage`** — to save your snippets and enable/disable preference.
- **`activeTab`** — to let the popup interact with the currently open tab.
- **`<all_urls>` host permission** — so the autocomplete dropdown can appear in text fields on any webpage you visit. The extension does not read or transmit page content; it only observes focus and typing events on text fields you interact with.

## Password fields

Loom Filler deliberately does **not** activate on `<input type="password">` fields, nor on hidden, disabled, or read-only fields.

## Children

Loom Filler is a general-purpose productivity tool and is not targeted at or designed for children under 13.

## Changes to this policy

If this policy ever changes, the updated version will be published at this same URL with an updated "Last updated" date.

## Contact

Questions or concerns: open an issue at
<https://github.com/Sanjukktha/Loom-Filler-Extension/issues>.
