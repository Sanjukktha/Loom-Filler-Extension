const SEPARATOR_LINE = /^\s*xxx\s*$/;
const MAX_SNIPPETS = 500;
const SAVE_DEBOUNCE_MS = 500;

const textarea = document.getElementById("snippetsInput");
const toggle = document.getElementById("enabledToggle");
const counter = document.getElementById("counter");
const status = document.getElementById("status");
const saveBtn = document.getElementById("saveBtn");

let saveTimer = null;

function parseSnippets(raw) {
  if (!raw) return [];
  const lines = raw.split(/\r?\n/);
  const groups = [];
  let current = [];
  for (const line of lines) {
    if (SEPARATOR_LINE.test(line)) {
      groups.push(current);
      current = [];
    } else {
      current.push(line);
    }
  }
  groups.push(current);
  return groups
    .map((g) => g.join("\n").trim())
    .filter((s) => s.length > 0)
    .slice(0, MAX_SNIPPETS);
}

function updateCounter() {
  const n = parseSnippets(textarea.value).length;
  counter.textContent = `${n} snippet${n === 1 ? "" : "s"} saved`;
}

function flashStatus(message) {
  status.textContent = message;
  status.classList.add("visible");
  setTimeout(() => status.classList.remove("visible"), 1200);
}

async function save() {
  const snippets = parseSnippets(textarea.value);
  const enabled = toggle.checked;
  try {
    await chrome.storage.sync.set({ snippets, enabled });
    flashStatus("Saved");
  } catch (err) {
    // Sync storage may reject if over quota — fall back to local.
    try {
      await chrome.storage.local.set({ snippets, enabled });
      flashStatus("Saved locally");
    } catch (err2) {
      flashStatus("Save failed");
    }
  }
  updateCounter();
}

function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, SAVE_DEBOUNCE_MS);
}

async function load() {
  let data = {};
  try {
    data = await chrome.storage.sync.get(["snippets", "enabled", "rawText"]);
  } catch (_) {
    data = await chrome.storage.local.get(["snippets", "enabled", "rawText"]);
  }
  const snippets = Array.isArray(data.snippets) ? data.snippets : [];
  const enabled = data.enabled !== false; // default true
  // Prefer the user's raw text so separators are preserved on re-open.
  textarea.value =
    typeof data.rawText === "string"
      ? data.rawText
      : snippets.join("\nxxx\n");
  toggle.checked = enabled;
  updateCounter();
}

textarea.addEventListener("input", () => {
  updateCounter();
  // Persist raw text so the popup reopens with exact formatting, then debounce a real save.
  chrome.storage.sync.set({ rawText: textarea.value }).catch(() => {
    chrome.storage.local.set({ rawText: textarea.value });
  });
  scheduleSave();
});

toggle.addEventListener("change", save);
saveBtn.addEventListener("click", save);

document.addEventListener("DOMContentLoaded", load);
