"""Package the Loom Filler extension into a Chrome Web Store-ready zip.

Includes only the files the browser actually needs at runtime. Dev-only files
(`_make_icons.py`, `.git/`, `.gitignore`, `build_zip.py`, `README.md`) are
excluded from the zip — they stay in the source repo.

Run: `python build_zip.py` from the repo root.
Output: `../loom-filler-v<version>.zip` (one level above the repo).
"""
from __future__ import annotations

import json
import zipfile
from pathlib import Path

HERE = Path(__file__).parent.resolve()

INCLUDE_FILES = [
    "manifest.json",
    "popup/popup.html",
    "popup/popup.css",
    "popup/popup.js",
    "content/content.js",
    "content/content.css",
    "background/background.js",
    "icons/icon16.png",
    "icons/icon48.png",
    "icons/icon128.png",
]


def main() -> None:
    manifest = json.loads((HERE / "manifest.json").read_text(encoding="utf-8"))
    version = manifest.get("version", "0.0.0")
    out_path = HERE.parent / f"loom-filler-v{version}.zip"

    missing = [f for f in INCLUDE_FILES if not (HERE / f).exists()]
    if missing:
        raise SystemExit(f"Missing files: {missing}")

    with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED) as z:
        for rel in INCLUDE_FILES:
            z.write(HERE / rel, arcname=rel)

    size_kb = out_path.stat().st_size / 1024
    print(f"Wrote {out_path} ({size_kb:.1f} KB)")
    print(f"Contains {len(INCLUDE_FILES)} files.")


if __name__ == "__main__":
    main()
