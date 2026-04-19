(() => {
  const MAX_RESULTS = 5;
  const MATCH_DEBOUNCE_MS = 50;
  const DROPDOWN_Z = 2147483647;
  const TRUNCATE_DISPLAY = 60;

  let snippets = [];
  let enabled = true;
  let activeField = null;
  let composing = false;
  let matchTimer = null;
  let currentMatches = [];
  let selectedIndex = 0;
  let currentToken = ""; // what we'll replace on insert
  let host = null;
  let shadow = null;
  let dropdown = null;

  // ---- Storage ----------------------------------------------------------
  function loadFromStorage() {
    const handler = (data) => {
      snippets = Array.isArray(data.snippets) ? data.snippets : [];
      enabled = data.enabled !== false;
      if (!enabled) hideDropdown();
    };
    chrome.storage.sync.get(["snippets", "enabled"], (data) => {
      if (chrome.runtime.lastError) {
        chrome.storage.local.get(["snippets", "enabled"], handler);
      } else {
        handler(data);
      }
    });
  }

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.snippets) snippets = changes.snippets.newValue || [];
    if (changes.enabled) {
      enabled = changes.enabled.newValue !== false;
      if (!enabled) hideDropdown();
    }
  });

  // ---- Field detection --------------------------------------------------
  const ALLOWED_INPUT_TYPES = new Set([
    "text",
    "email",
    "tel",
    "search",
    "url",
    "", // unset defaults to text
  ]);

  function isEditableField(el) {
    if (!el) return false;
    if (el.disabled || el.readOnly) return false;
    if (el.tagName === "INPUT") {
      const type = (el.getAttribute("type") || "text").toLowerCase();
      if (type === "password") return false;
      if (el.type === "hidden") return false;
      return ALLOWED_INPUT_TYPES.has(type);
    }
    if (el.tagName === "TEXTAREA") return true;
    if (el.isContentEditable) return true;
    return false;
  }

  // ---- Token extraction -------------------------------------------------
  // The "token" is the run of characters from the last whitespace/newline
  // back to the caret. Only that chunk gets replaced on insert.
  function getTokenFromInput(el) {
    const value = el.value || "";
    const caret = el.selectionStart ?? value.length;
    const before = value.slice(0, caret);
    const match = /(\S+)$/.exec(before);
    return match ? match[1] : "";
  }

  function getTokenFromContentEditable() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return "";
    const range = sel.getRangeAt(0).cloneRange();
    range.collapse(true);
    // Walk back from caret within the current text node.
    const node = range.startContainer;
    if (node.nodeType !== Node.TEXT_NODE) return "";
    const textBefore = node.textContent.slice(0, range.startOffset);
    const m = /(\S+)$/.exec(textBefore);
    return m ? m[1] : "";
  }

  function getCurrentToken() {
    if (!activeField) return "";
    if (activeField.isContentEditable) return getTokenFromContentEditable();
    return getTokenFromInput(activeField);
  }

  // ---- Matching (pure) --------------------------------------------------
  function matchSnippets(token, pool) {
    if (!token) return [];
    const q = token.toLowerCase();
    const results = [];
    for (let i = 0; i < pool.length; i++) {
      const snip = pool[i];
      const firstLine = snip.split("\n")[0];
      const firstLineLower = firstLine.toLowerCase();
      const firstWord = firstLineLower.split(/\s+/)[0] || "";
      const hitLine = firstLineLower.startsWith(q);
      const hitWord = firstWord.startsWith(q);
      if (hitLine || hitWord) {
        results.push({
          snippet: snip,
          displayLine: firstLine,
          index: i,
          exactPrefix: hitLine,
          length: snip.length,
        });
      }
    }
    results.sort((a, b) => {
      if (a.exactPrefix !== b.exactPrefix) return a.exactPrefix ? -1 : 1;
      if (a.length !== b.length) return a.length - b.length;
      return a.index - b.index;
    });
    return results.slice(0, MAX_RESULTS);
  }

  // ---- Dropdown (Shadow DOM) -------------------------------------------
  function ensureDropdown() {
    if (dropdown) return;
    host = document.createElement("div");
    host.style.cssText =
      "all: initial; position: absolute; top: 0; left: 0; z-index: " +
      DROPDOWN_Z +
      ";";
    shadow = host.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = `
      :host { all: initial; }
      .box {
        position: fixed;
        min-width: 200px;
        max-width: 360px;
        background: #ffffff;
        border: 1px solid #d1d5db;
        border-radius: 6px;
        box-shadow: 0 6px 20px rgba(0,0,0,0.12);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 13px;
        color: #111827;
        padding: 4px 0;
        overflow: hidden;
        display: none;
      }
      .box.visible { display: block; }
      .item {
        padding: 6px 10px;
        cursor: pointer;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 1.3;
      }
      .item[aria-selected="true"] {
        background: #eff6ff;
        color: #1d4ed8;
      }
      .item:hover { background: #f3f4f6; }
      .sub {
        display: block;
        font-size: 11px;
        color: #6b7280;
        margin-top: 2px;
      }
    `;
    shadow.appendChild(style);

    dropdown = document.createElement("div");
    dropdown.className = "box";
    dropdown.setAttribute("role", "listbox");
    // Prevent focus loss from the input when clicking items.
    dropdown.addEventListener("mousedown", (e) => e.preventDefault());
    shadow.appendChild(dropdown);

    document.documentElement.appendChild(host);
  }

  function truncate(text) {
    if (text.length <= TRUNCATE_DISPLAY) return text;
    return text.slice(0, TRUNCATE_DISPLAY - 1) + "\u2026";
  }

  function renderDropdown() {
    if (!dropdown) return;
    dropdown.innerHTML = "";
    currentMatches.forEach((m, i) => {
      const item = document.createElement("div");
      item.className = "item";
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", i === selectedIndex ? "true" : "false");
      item.dataset.index = String(i);
      item.textContent = truncate(m.displayLine);
      const lines = m.snippet.split("\n");
      if (lines.length > 1) {
        const sub = document.createElement("span");
        sub.className = "sub";
        sub.textContent = `+${lines.length - 1} more line${
          lines.length - 1 === 1 ? "" : "s"
        }`;
        item.appendChild(sub);
      }
      item.addEventListener("click", () => acceptMatch(i));
      dropdown.appendChild(item);
    });
  }

  function positionDropdown() {
    if (!dropdown || !activeField) return;
    const rect = getCaretRect();
    if (!rect) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const ddRect = dropdown.getBoundingClientRect();
    const ddHeight = ddRect.height || 160;
    const ddWidth = ddRect.width || 240;

    let top = rect.bottom + 4;
    if (top + ddHeight > vh && rect.top - ddHeight - 4 > 0) {
      top = rect.top - ddHeight - 4;
    }
    let left = rect.left;
    if (left + ddWidth > vw) left = Math.max(4, vw - ddWidth - 4);

    dropdown.style.top = `${Math.round(top)}px`;
    dropdown.style.left = `${Math.round(left)}px`;
  }

  function getCaretRect() {
    if (!activeField) return null;
    if (activeField.isContentEditable) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const r = sel.getRangeAt(0).getClientRects()[0];
        if (r && (r.width || r.height)) return r;
      }
    }
    // Fallback: use the field's bounding rect.
    return activeField.getBoundingClientRect();
  }

  function showDropdown() {
    ensureDropdown();
    dropdown.classList.add("visible");
    positionDropdown();
  }

  function hideDropdown() {
    if (dropdown) dropdown.classList.remove("visible");
    currentMatches = [];
    selectedIndex = 0;
  }

  // ---- Insertion --------------------------------------------------------
  function setReactValue(el, newValue) {
    const proto =
      el.tagName === "TEXTAREA"
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, "value");
    if (desc && desc.set) {
      desc.set.call(el, newValue);
    } else {
      el.value = newValue;
    }
  }

  function insertIntoInput(el, token, snippet) {
    const value = el.value || "";
    const caret = el.selectionStart ?? value.length;
    const start = caret - token.length;
    const before = value.slice(0, start);
    const after = value.slice(caret);

    // Try execCommand first so undo works naturally.
    try {
      el.focus();
      el.setSelectionRange(start, caret);
      const ok = document.execCommand("insertText", false, snippet);
      if (ok) {
        const newCaret = start + snippet.length;
        el.setSelectionRange(newCaret, newCaret);
        return;
      }
    } catch (_) {
      /* fall through */
    }

    const newValue = before + snippet + after;
    setReactValue(el, newValue);
    const newCaret = start + snippet.length;
    try {
      el.setSelectionRange(newCaret, newCaret);
    } catch (_) {
      /* some input types don't support selection */
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function insertIntoContentEditable(el, token, snippet) {
    el.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    // Extend selection backward to cover the token.
    if (token.length > 0) {
      const node = range.startContainer;
      const offset = range.startOffset;
      if (node.nodeType === Node.TEXT_NODE) {
        range.setStart(node, Math.max(0, offset - token.length));
      }
      sel.removeAllRanges();
      sel.addRange(range);
    }
    try {
      const ok = document.execCommand("insertText", false, snippet);
      if (ok) {
        el.dispatchEvent(new InputEvent("input", { bubbles: true }));
        return;
      }
    } catch (_) {
      /* fall through */
    }
    // Fallback manual insertion.
    range.deleteContents();
    const text = document.createTextNode(snippet);
    range.insertNode(text);
    range.setStartAfter(text);
    range.setEndAfter(text);
    sel.removeAllRanges();
    sel.addRange(range);
    el.dispatchEvent(new InputEvent("input", { bubbles: true }));
  }

  function acceptMatch(index) {
    const match = currentMatches[index];
    if (!match || !activeField) return;
    const token = currentToken;
    if (activeField.isContentEditable) {
      insertIntoContentEditable(activeField, token, match.snippet);
    } else {
      insertIntoInput(activeField, token, match.snippet);
    }
    hideDropdown();
  }

  // ---- Event plumbing ---------------------------------------------------
  function triggerMatch() {
    if (!enabled || !activeField || composing) {
      hideDropdown();
      return;
    }
    const token = getCurrentToken();
    currentToken = token;
    if (!token) {
      hideDropdown();
      return;
    }
    const results = matchSnippets(token, snippets);
    if (results.length === 0) {
      hideDropdown();
      return;
    }
    currentMatches = results;
    selectedIndex = 0;
    renderDropdown();
    showDropdown();
  }

  function debouncedMatch() {
    clearTimeout(matchTimer);
    matchTimer = setTimeout(triggerMatch, MATCH_DEBOUNCE_MS);
  }

  function onFocusIn(e) {
    const el = e.target;
    if (!isEditableField(el)) return;
    activeField = el;
  }

  function onFocusOut(e) {
    if (e.target !== activeField) return;
    // Small timeout so clicking a dropdown item can still fire.
    setTimeout(() => {
      if (document.activeElement !== activeField) {
        hideDropdown();
        activeField = null;
      }
    }, 50);
  }

  function onInput(e) {
    if (!isEditableField(e.target)) return;
    activeField = e.target;
    debouncedMatch();
  }

  function onKeyDown(e) {
    if (!activeField) return;
    const visible =
      dropdown && dropdown.classList.contains("visible") && currentMatches.length > 0;
    if (!visible) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIndex = (selectedIndex + 1) % currentMatches.length;
      renderDropdown();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIndex =
        (selectedIndex - 1 + currentMatches.length) % currentMatches.length;
      renderDropdown();
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      e.stopPropagation();
      acceptMatch(selectedIndex);
    } else if (e.key === "Escape") {
      e.preventDefault();
      hideDropdown();
    }
  }

  function onCompositionStart() {
    composing = true;
    hideDropdown();
  }
  function onCompositionEnd() {
    composing = false;
    debouncedMatch();
  }

  function onScrollOrResize() {
    if (dropdown && dropdown.classList.contains("visible")) positionDropdown();
  }

  // Pierce open shadow roots for focus/input. Closed roots are unreachable.
  function attachToShadow(root) {
    if (!root || root.__smartAutofillAttached) return;
    root.__smartAutofillAttached = true;
    root.addEventListener("focusin", onFocusIn, true);
    root.addEventListener("focusout", onFocusOut, true);
    root.addEventListener("input", onInput, true);
    root.addEventListener("keydown", onKeyDown, true);
    root.addEventListener("compositionstart", onCompositionStart, true);
    root.addEventListener("compositionend", onCompositionEnd, true);
  }

  function scanForShadowRoots(root) {
    try {
      const all = root.querySelectorAll("*");
      for (const el of all) {
        if (el.shadowRoot && el.shadowRoot.mode === "open") {
          attachToShadow(el.shadowRoot);
          scanForShadowRoots(el.shadowRoot);
        }
      }
    } catch (_) {
      /* closed or cross-origin — skip */
    }
  }

  // ---- Bootstrap --------------------------------------------------------
  function install() {
    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("focusout", onFocusOut, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("compositionstart", onCompositionStart, true);
    document.addEventListener("compositionend", onCompositionEnd, true);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize, true);

    scanForShadowRoots(document);

    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const n of m.addedNodes) {
          if (n.nodeType === Node.ELEMENT_NODE) {
            if (n.shadowRoot && n.shadowRoot.mode === "open") {
              attachToShadow(n.shadowRoot);
            }
            // Recurse lightly — don't scan on every single mutation, only new subtrees.
            if (n.querySelector) scanForShadowRoots(n);
          }
        }
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });

    loadFromStorage();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", install, { once: true });
  } else {
    install();
  }
})();
