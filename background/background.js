// Service worker. Intentionally minimal — storage changes broadcast themselves
// to content scripts via chrome.storage.onChanged, so nothing to forward here.
// Reserved for future expansion (e.g. commands/shortcuts, context menus).

chrome.runtime.onInstalled.addListener(async () => {
  const data = await chrome.storage.sync
    .get(["snippets", "enabled"])
    .catch(() => ({}));
  if (typeof data.enabled !== "boolean") {
    try {
      await chrome.storage.sync.set({ enabled: true });
    } catch (_) {
      await chrome.storage.local.set({ enabled: true });
    }
  }
  if (!Array.isArray(data.snippets)) {
    try {
      await chrome.storage.sync.set({ snippets: [] });
    } catch (_) {
      await chrome.storage.local.set({ snippets: [] });
    }
  }
});
