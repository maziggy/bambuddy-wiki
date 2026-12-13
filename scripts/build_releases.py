#!/usr/bin/env python3
"""Turn Bambuddy's CHANGELOG.md into the data of the release history page.

Run before `zensical build`. Downloads CHANGELOG.md from the main branch
(what users can install) and writes:

  docs/releases/index.json  versions with dates and entry titles, small,
                            loaded when the page opens and by the home page
  docs/releases/full.json   the full text of every entry, loaded on demand

A failed download fails the build, so the wiki never ships old notes.
`--source PATH` reads a local file instead (offline preview).
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.request
from pathlib import Path

URL = "https://raw.githubusercontent.com/maziggy/bambuddy/main/CHANGELOG.md"
OUT = Path(__file__).resolve().parent.parent / "docs" / "releases"

TYPES = {
    "added": "added",
    "new features": "added",
    "improved": "improved",
    "enhancements": "improved",
    "changed": "improved",
    "changes": "improved",
    "fixed": "fixed",
    "fixes": "fixed",
    "security": "security",
}

VERSION_RE = re.compile(r"^## \[([^\]]+)\](?:\s*-\s*(\S+))?")
ISSUE_RE = re.compile(r"(?:#|/issues/|/pull/)(\d{2,6})\b")
BETA_RE = re.compile(r"\d(?:b|beta|rc)\d*$", re.I)


def fetch(source: str | None) -> str:
    if source:
        return Path(source).read_text(encoding="utf-8")
    with urllib.request.urlopen(URL, timeout=60) as resp:  # noqa: S310 (fixed https URL)
        if resp.status != 200:
            raise SystemExit(f"CHANGELOG download failed: HTTP {resp.status}")
        return resp.read().decode("utf-8")


def plain(text: str) -> str:
    """Markdown title to plain text."""
    text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)
    text = re.sub(r"[*`]", "", text)
    return re.sub(r"\s+", " ", text).strip()


def title_of(first_line: str) -> str:
    m = re.match(r"\*\*(.+?)\*\*", first_line)
    if m:
        title = m.group(1)
    else:
        title = re.split(r" — | -- | - |: ", first_line, maxsplit=1)[0]
    title = plain(title)
    # Drop a trailing "(#123, requested by @x)" credit, the issues are listed separately
    title = re.sub(r"\s*\((?=[^()]*#\d)[^()]*\)\s*$", "", title).strip()
    if len(title) > 160:
        title = title[:157].rstrip() + "..."
    return title or plain(first_line)[:160]


def parse(md: str) -> tuple[list[dict], dict[str, str]]:
    versions: list[dict] = []
    bodies: dict[str, str] = {}
    by_version: dict[str, dict] = {}
    current = None
    kind = "other"
    entry_lines: list[str] | None = None

    def close_entry():
        nonlocal entry_lines
        if current is None or not entry_lines:
            entry_lines = None
            return
        body = "\n".join(entry_lines).rstrip()
        eid = f"{current['slug']}-{len(current['entries'])}"
        issues = sorted({int(n) for n in ISSUE_RE.findall(body)})
        current["entries"].append(
            {"id": eid, "type": kind, "title": title_of(entry_lines[0]), "issues": issues}
        )
        bodies[eid] = body
        entry_lines = None

    for raw in md.splitlines():
        line = raw.rstrip()
        m = VERSION_RE.match(line)
        if m:
            close_entry()
            name, date = m.group(1).strip(), (m.group(2) or "")
            if name.lower() == "unreleased" or not re.match(r"\d", name):
                current = None
                continue
            if name in by_version:  # the same version listed twice: merge
                current = by_version[name]
            else:
                current = {
                    "version": name,
                    "slug": "v" + re.sub(r"[^0-9A-Za-z.]+", "-", name),
                    "date": date if re.match(r"\d{4}-\d{2}-\d{2}$", date) else "",
                    "beta": bool(BETA_RE.search(name)) and "final" not in name,
                    "note": "",
                    "entries": [],
                }
                by_version[name] = current
                versions.append(current)
            kind = "other"
            continue
        if current is None:
            continue
        if line.startswith("### "):
            close_entry()
            kind = TYPES.get(line[4:].strip().lower(), "other")
            continue
        if line.startswith("- ") or line.startswith("* "):
            close_entry()
            entry_lines = [line[2:]]
            continue
        if entry_lines is not None and (line.startswith(" ") or line.startswith("\t")):
            entry_lines.append(line)
            continue
        if entry_lines is not None and not line:
            entry_lines.append("")
            continue
        close_entry()
        if line and not current["entries"] and not line.startswith("#"):
            note = line.lstrip("> ").strip()
            current["note"] = (current["note"] + " " + note).strip()

    close_entry()
    for v in versions:
        if not v["entries"]:
            print(f"warning: {v['version']} has no entries", file=sys.stderr)
    return versions, bodies


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--source", help="read CHANGELOG.md from this file instead of GitHub")
    args = ap.parse_args()

    versions, bodies = parse(fetch(args.source))
    if not versions:
        raise SystemExit("CHANGELOG.md has no versions, refusing to write empty release notes")
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "index.json").write_text(
        json.dumps({"versions": versions}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    (OUT / "full.json").write_text(
        json.dumps(bodies, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    n = sum(len(v["entries"]) for v in versions)
    print(f"release notes: {len(versions)} versions, {n} entries")


if __name__ == "__main__":
    main()
