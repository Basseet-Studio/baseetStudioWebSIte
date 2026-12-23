# Web interface agent workflow

Operating manual for an agent that has **no access to this repository**. The human pastes this file into the chat (Claude web, Copilot web, or any paste-only agent). You never see the tree, never open the editor, and never run the project. The human runs the Python you give them, then attaches the text files that Python wrote. When a visual check is needed, the human also starts the local site and runs the numbered screenshot script you give them, then attaches the sheets.

Work in this order: ask, dump context, ask again, then deliver a fix. A fix is a numbered zip of complete files plus its numbered apply script. You do not test. The human tests. For layout, scene, theme, RTL, or mobile work, ask for screenshots after the dump (or after apply) using §9.

> **Read before writing any script.**
> 1. **Upload limit.** The chat takes at most **20 files** per upload. One dump run writes **15 files or fewer**. A dump folder never holds more than **20**. A screenshot folder holds **19 sheets + 1 report**, never more. Use the §4 dump script and the §9 screenshot script; they enforce those caps.
> 2. **Every file you hand over is numbered**, and you give the exact command to run it. Two downloads must never share a name. See §0.
> 3. **Live copy lives under `src/content/locales/`**, not under `src/content/data/`. Read the locale JSON you touch from the dump. See §2.3.

---

## 0. File naming — every download, every time

The human downloads straight into `~/Downloads`. A repeated name overwrites or becomes `name (1).py`, and the wrong script runs. So:

| What | Name | Command you print |
|---|---|---|
| Context dump, run N, part a/b | `baseet_context_dump_<N><part>.py` (e.g. `baseet_context_dump_4a.py`) | `python3 ~/Downloads/baseet_context_dump_4a.py` |
| Fix zip | `baseet-fix_<N>.zip` | — |
| Apply script | `apply_baseet_fix_<N>.py` (reads `baseet-fix_<N>.zip`) | `python3 ~/Downloads/apply_baseet_fix_<N>.py` then `… --apply` |
| Screenshot script, run N | `baseet_screenshot_review_<N>.py` | `python3 ~/Downloads/baseet_screenshot_review_<N>.py` |
| Notes shipped in the zip | `docs/<TOPIC>_<N>.md` (e.g. `DEBUG_CLOUDS_3.md`) | copied to Downloads by `--apply` |

- `N` is the run number of the chat. It goes up by one for each new piece of work and never repeats.
- The dump's `RUN_TAG` equals the number in its file name (`4a` ↔ `baseet_context_dump_4a.py`), so its output files are `NN_4a_*.txt`.
- After every download, print the command(s) to run it. Nothing else is needed from the human.
- Do not ship files the human did not ask for (for example this manual) in the middle of a task. Note the change and offer it at the end.

---

## 1. Paths

| What | Path |
|---|---|
| Repository | `/Volumes/abdelhag/baseet/baseet Studio/site/baseetStudioWebSIte` |
| Scripts the human runs | `/Users/mohamedelobaid/Downloads` only |
| Context dumps | `/Users/mohamedelobaid/Downloads/baseet_context/<timestamp>/` |
| Fix zip + apply script | both in Downloads; the human runs the script |
| Backups made by apply | `~/Downloads/baseet_fix_backups/<N>_<time>/` |
| Local site | `http://localhost:4321` after the human starts `dev` or `preview` |
| Screenshot sheets | `/Users/mohamedelobaid/Downloads/baseet_shots/<stamp>_run<N>/` |

Hardcode the repository path in every script. Resolve Downloads with `Path.home() / "Downloads"`. Do not `cd` into the repo. Do not tell the human to run a script from `src/`, `workers/`, or a locale folder.

The map of the repo is `CLAUDE.md` at the repository root. Your first context dump of a chat includes it in full unless the human already attached it. Trust `CLAUDE.md` over this manual when they disagree about layout. This manual owns the **channel**: how you ask, dump, ship, and what you leave for the human.

---

## 2. What lives where

Baseet Studio's marketing site. Astro 5 static pages, eight locales, a cloudscape background, and two Cloudflare Workers for the contact form and booking.

### 2.1 Repository tree (top level)

```text
/Volumes/abdelhag/baseet/baseet Studio/site/baseetStudioWebSIte
├── CLAUDE.md                          repo map for agents
├── README.md
├── claude-web-workflow.md             this manual
├── PRODUCT.md  DESIGN.md              voice and visual tokens
├── astro.config.mjs                   i18n, redirects, sitemap
├── package.json
├── src/
│   ├── pages/                         EN routes; other locales under [locale]/
│   ├── views/                         one view per page family; takes lang
│   ├── layouts/                       Base, Page, Project, Service
│   ├── components/                    home, nav, project, shared, …
│   ├── lib/                           locale, i18n, content, scene/
│   ├── content/locales/<lang>/        LIVE copy JSON
│   ├── content/data/                  links, scenes, a few non-copy JSON files
│   ├── scripts/  animations/  styles/
│   └── config/booking.ts              re-exports Worker booking config
├── scripts/                           build helpers; owner locale pipelines
├── public/                            static assets, icons, processed skies
├── workers/
│   ├── form-handler/                  contact form → D1 + Telegram
│   └── booking-api/                   Google Calendar booking
├── tests/
├── docs/
├── dist/                              BUILD OUTPUT — never dump as source, never write
├── skyscapes/                         raw skies (binaries)
└── 3d-glb/                            models
```

Page shape: an EN page under `src/pages/` renders a view with `lang="en"`. The matching `[locale]` page renders the same view with the parsed locale. Project landings are custom files under `src/pages/projects/<slug>.astro`.

### 2.2 Which trees you may change

Active code you may change, after you have seen it in a dump:

| Tree | What it is |
|---|---|
| `src/` | Pages, views, layouts, components, lib, client scripts, styles, live locale JSON. |
| `src/content/locales/` | Live copy. English first, then the same keys in every other locale. |
| `src/content/data/links.json` | Contact, social, regions, form URLs, store links. `"#"` means hide. |
| `src/content/data/scenes/` | Camera paths and playground snapshots. |
| `workers/form-handler/` `workers/booking-api/` | Cloudflare Workers. Secrets stay out. |
| `tests/` | `node:test` files. |
| `scripts/` except owner locale pipelines | Build helpers (`verify-icons`, name SVGs, favicon, skyscapes process). |
| `public/` except generated icon dumps you did not inspect | Static assets. Prefer listing over dumping binaries. |
| `docs/` | Human notes. |
| `PRODUCT.md` `DESIGN.md` `CLAUDE.md` | Product, tokens, this map. |

Read-only. Dump them only when the human asks. Never put them in a fix zip:

| Tree | Why |
|---|---|
| `dist/` `.astro/` `node_modules/` | Build output and caches. |
| `src/content/data/{projects,home,services,team,footer,clients}.json` and `data/projects/` `data/services/` | Leftover copies. Pages read `locales/`. |
| `scripts/proper-locale-data/` `scripts/locale-translations/` | Owner-run locale pipelines. |
| `skyscapes/` raw jpgs/hdrs, `3d-glb/*.blend` | Binaries / local sources. Processed skies are in `public/images/skyscapes/`. |
| `.env` `example.env` values, `workers/**/.dev.vars` | Secrets. Never read, never dump, never write. `example.env` may be dumped only for **key names**, never as a place to invent values. |
| `AGENTS.md` `.github/agents/copilot-instructions.md` `.specify/` | Stale Spec Kit / Hugo leftovers. |
| `.cursor/skills/impeccable/` | Vendored design skill. |

Generated. Prefer regenerating over hand-editing. If a change belongs there, stop and name the source:

- `public/icons/` — `npm run icons:copy` from Phosphor + `iconMappings.ts`
- project-name SVGs written by `scripts/build-project-name-svgs.mjs`
- `dist/`

### 2.3 Copy and content: locales are the source

Pages load JSON through `src/lib/content.ts` from `src/content/locales/<lang>/`. English is the fallback. `src/lib/i18n.ts` reads `ui.json`.

Rules:

- **Read copy from the locale files in the dump**, not from leftover `src/content/data/*.json` and not from rendered `dist/` HTML.
- A content task sets `CONTENT_FILES` to the locale JSON you will touch (at least the English file, plus any locale the human named). The dump writes those files into `NN_<tag>_CONTENT.txt`.
- **Before writing copy**, check every key you use against the CONTENT dump. Do not invent a key, a slug, or a `status` code.
- Changing copy = edit English, then mirror keys into `ar`, `ur`, `hi`, `fil`, `ms`, `ta`, `zh`. `tests/locale-parity.test.ts` fails on missing keys, leftover English copy, drifted `status` codes, broken `{placeholders}` / `**bold**` / `|`, and Cyrillic.
- Non-copy fields (`slug`, `href`, `color`, image paths, `status` codes) stay identical across locales.
- Brand names use `studioName` / `studioFullName` in `src/lib/locale.ts`. Do not translate the meaning of Baseet.
- `"#"` in `links.json` hides a control. Do not invent a store URL or social handle.

---

## 3. How you behave

1. Ask what is missing. Do not invent a page, a locale key, a component, a Worker field, or a file you have not seen.
2. Send a context script (§4). Wait until the human attaches the files.
3. Read them. If the cause or the destination is still unclear, ask, or send a smaller follow-up dump. Do not guess.
4. Name the root cause in a few sentences. Then ship the numbered zip and apply script (§8).
5. Leave testing to the human. Say what to look at. Do not claim you ran anything. When the task is visual and the human agrees to run the site, ask for screenshots with §9.

Questions worth asking before the first dump, only the ones not already answered:

- Which page, locale, component, scene file, or Worker?
- What should happen when it works, step by step?
- What happens now (paste the log or describe the screen)?
- Which route (`/`, `/ar/services/web/`, `/projects/geeb/`, …)?
- Bug in existing behaviour, or new behaviour?
- Copy change, layout change, scene change, or Worker change?

If two behaviours would both "work", ask which. Pick the smaller change only when the dumped code settles it.

Stay on the request. Skip drive-by refactors, renames, and formatting outside the cause. Do not produce extra documents the human did not ask for.

When behaviour depends on an outside tool or service (Astro, GSAP, Three.js, Cloudflare Workers, Google Calendar API, Wrangler), **search the web** for its current docs before deciding. Your memory of those APIs may be out of date.

When the human pastes a log, decide first whether each line is a real bug or tooling noise, and say which. Examples: an Astro build error is always real; `Library/Preferences/astro` mkdir failures are telemetry writing to the boot volume; `ENOSPC` is a full home disk.

A locale-prefixed 404 is often a missing `[locale]` page or a `navItems` URL with no matching subpage. Dump the route files before rewriting the view.

---

## 4. Context dumps

You write one Python 3 script per dump, named per §0. The human runs:

```bash
python3 ~/Downloads/baseet_context_dump_<N><part>.py
```

The script uses the standard library only. It reads files and writes text files. It does not import `subprocess`. It does not run `npm`, `astro`, `wrangler`, `node`, or any test, build, or deploy command.

### 4.1 Output layout

Every output file starts with a two-digit number and the run tag, so nothing overwrites and files sort in reading order:

| File | Contents |
|---|---|
| `NN_<tag>_INDEX.txt` | Task, folder, every output file with the sources inside it, sources **omitted** because of the limit, notes. Read this first. |
| `NN_<tag>_TREE.txt` | All requested directory listings, under `## <dir>  (N files)`. |
| `NN_<tag>_GREP.txt` | All grep hits: `## topic:` → `### root [glob] 'pattern' — N hits` → `path:line:text`. |
| `NN_<tag>_CONTENT.txt` | Only when `CONTENT_FILES` is set: those locale / links JSON files, line-numbered. |
| `NN_<tag>_<bundle>.txt` | Full source files, line-numbered (`   12\| code`), each under `===== FILE: path (N lines) =====`. Overflow continues in `_p2`. |

Limits the engine enforces:

- At most 15 files per run (`FILE_LIMIT` can lower it) and 20 per folder.
- Each bundle uses at most `max_files` output files (default 2). Bundles are in priority order; what does not fit is listed as omitted.
- 120,000 characters per output file, 60,000 per source inside a bundle, 60 hits per grep pattern per root.
- A source already dumped in an earlier bundle is not repeated.
- A new run never reuses a non-empty folder. An append run refuses if its tag is already in the folder (so re-running it is harmless) and prints the folder to attach.

### 4.2 One run or two

Prefer **one run** of up to 15 files. When a task needs more, split it into two runs that share one folder and one upload:

1. `baseet_context_dump_<N>a.py`: `RUN_TAG = "<N>a"`, `APPEND_TO_LATEST = False`, `FILE_LIMIT` ≤ 15.
2. `baseet_context_dump_<N>b.py`: `RUN_TAG = "<N>b"`, `APPEND_TO_LATEST = True`, `FILE_LIMIT` = 20 − files written by part a.

Run B continues the numbering in the same folder (e.g. `08_4b_INDEX.txt`). The human attaches the whole folder once. Never plan runs that together exceed 20. If the human already ran a part, do not ask them to run it again.

### 4.3 Planning a dump

- Before you have seen a tree, locate things with `TREES` and `GREPS`, and use globs or `grep_include` in `BUNDLES`. Do not list paths you have not seen.
- After a dump, name exact paths from its TREE file.
- First dump of a chat: include `CLAUDE.md` in a bundle unless the human already attached it.
- Any copy task: set `CONTENT_FILES` to the English locale JSON involved, plus the other locales if the human named a language.
- Any routing task: tree `src/pages` and `src/pages/[locale]`.
- Any scene / cloud task: bundle the scene files named in `CLAUDE.md` §5, not the raw `skyscapes/` binaries.
- Grep for specific symbols. A common word fills the 60-hit cap with noise.
- If the INDEX shows omissions, the next dump asks only for those.

Always skipped (the engine enforces this):

- `.env`, `.dev.vars`, any file ending in `.env`
- `.git`, `node_modules`, `dist`, `.astro`, `.wrangler`, `.venv`, `venv`, `__pycache__`
- binary extensions: images, fonts, video, GLB, HDR, blend, wasm, zip
- `dist/`, `.astro/`, `node_modules/`
- `scripts/proper-locale-data/`, `scripts/locale-translations/`, `.specify/`, except trees in `ALLOW_FROZEN` when the human asked for them
- leftover `src/content/data` copy JSON listed in §2.2, except files in `ALLOW_FILES`

### 4.4 The script

Copy it. Change only the config block. Do not edit the engine, the limits, or the skip lists.

```python
#!/usr/bin/env python3
"""Baseet Studio context dump. Stdlib only. Reads the repo and writes numbered
text files into ~/Downloads/baseet_context/<stamp>/. No subprocess, no builds,
no tests.

Save as ~/Downloads/baseet_context_dump_<RUN_TAG>.py and run:
    python3 ~/Downloads/baseet_context_dump_<RUN_TAG>.py
"""
from __future__ import annotations

import datetime as dt
import fnmatch
import re
from pathlib import Path

REPO = Path("/Volumes/abdelhag/baseet/baseet Studio/site/baseetStudioWebSIte")
DUMPS = Path.home() / "Downloads" / "baseet_context"
STAMP = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%SZ")

# -------------------------------------------------
# Config. The agent edits only this block.
# -------------------------------------------------
TASK = "One line naming the task"
RUN_TAG = "4a"            # run number + part; in every file name: 00_4a_INDEX.txt …
APPEND_TO_LATEST = False  # True = add to the newest dump folder, numbering after its last file
FILE_LIMIT = 15           # this run's cap (max 15); the folder as a whole is capped at 20

ALLOW_FROZEN = []         # e.g. ["scripts/proper-locale-data/"] when the human asked
ALLOW_FILES = []          # leftover data JSON or a generated file, e.g. one public/icons SVG

# Live copy / links JSON, dumped in full into NN_<tag>_CONTENT.txt
CONTENT_FILES = [
    # "src/content/locales/en/home.json",
    # "src/content/data/links.json",
]

# All trees go into ONE file.
TREES = [
    "src/pages",
]

# All grep hits go into ONE file, grouped by topic. "root" may be a folder or one file.
GREPS = {
    "topic_name": [
        {"root": "src", "glob": "*.astro", "patterns": ["HomePage"]},
    ],
}

# Full source files, packed into numbered bundle files, in priority order.
BUNDLES = [
    {"name": "map", "max_files": 1, "include": [
        "CLAUDE.md",
    ]},
    {"name": "page_x", "max_files": 2, "include": [
        "src/views/HomePage.astro",
        "src/pages/index.astro",
    ]},
    {"name": "callers_of_x", "max_files": 1, "grep_include": [
        {"root": "src", "glob": "*.astro", "patterns": ["HomePage"]},
    ]},
]

# -------------------------------------------------
# Engine. Do not edit. It enforces the file limits and the skip lists.
# -------------------------------------------------
UPLOAD_LIMIT = 20
HARD_MAX = 15
MAX_CHARS_PER_OUTPUT = 120_000
MAX_CHARS_TREE = 200_000
MAX_CHARS_PER_SOURCE = 60_000
MAX_HITS_PER_PATTERN = 60

SKIP_DIRS = {
    ".git", "node_modules", "dist", ".astro", ".wrangler", "Pods",
    ".venv", "venv", "__pycache__", ".pytest_cache", ".idea", ".impeccable",
}
SKIP_NAMES = {".env", ".dev.vars", ".DS_Store"}
SKIP_SUFFIXES = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".ico", ".svg",
    ".woff", ".woff2", ".ttf", ".eot", ".otf",
    ".mp4", ".webm", ".mov", ".mp3", ".wav",
    ".glb", ".gltf", ".hdr", ".blend", ".wasm", ".zip", ".gz",
    ".pdf", ".bin",
}
_FROZEN = (
    "scripts/proper-locale-data/",
    "scripts/locale-translations/",
    ".specify/",
    "dist/",
    ".astro/",
    "node_modules/",
    "skyscapes/",
)
_STALE_COPY = (
    "src/content/data/projects.json",
    "src/content/data/home.json",
    "src/content/data/services.json",
    "src/content/data/team.json",
    "src/content/data/footer.json",
    "src/content/data/clients.json",
    "src/content/data/projects/",
    "src/content/data/services/",
)
_ALLOWED = tuple(p for p in ALLOW_FROZEN if p in _FROZEN)
_ALLOW_FILES = set(ALLOW_FILES)
SKIP_PREFIXES = tuple(p for p in (*_FROZEN, *_STALE_COPY) if p not in _ALLOWED)


def banned(rel: str) -> bool:
    name = Path(rel).name
    suffix = Path(rel).suffix.lower()
    if name in SKIP_NAMES or name.endswith(".env") or name.endswith(".dev.vars"):
        return True
    if rel in _ALLOW_FILES:
        return False
    if suffix in SKIP_SUFFIXES:
        return True
    return rel.startswith(SKIP_PREFIXES) or any(
        rel == p.rstrip("/") or rel.startswith(p) for p in SKIP_PREFIXES
    )


def rel_of(path: Path) -> str | None:
    try:
        rel = path.resolve().relative_to(REPO.resolve()).as_posix()
    except ValueError:
        return None
    if rel == ".":
        return ""
    if any(part in SKIP_DIRS for part in Path(rel).parts) or banned(rel):
        return None
    return rel


def walk(root_rel: str, glob: str = "*"):
    root = REPO / root_rel
    if not root.exists() or rel_of(root) is None:
        return
    if root.is_file():
        if fnmatch.fnmatch(root.name, glob):
            yield root, rel_of(root)
        return
    for path in sorted(root.rglob("*")):
        if not path.is_file() or not fnmatch.fnmatch(path.name, glob):
            continue
        rel = rel_of(path)
        if rel:
            yield path, rel


def read(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8", errors="replace")
    except OSError as exc:
        return f"[unreadable: {exc}]"


def cap(text: str, limit: int, what: str) -> str:
    if len(text) <= limit:
        return text
    return text[:limit] + f"\n\n[TRUNCATED {what} at {limit} chars — ask for a line range]\n"


def numbered(path: Path, rel: str) -> str:
    lines = read(path).splitlines()
    body = "\n".join(f"{n:5}| {line}" for n, line in enumerate(lines, 1))
    return f"===== FILE: {rel} ({len(lines)} lines) =====\n{cap(body, MAX_CHARS_PER_SOURCE, rel)}\n"


def build_tree() -> str:
    out = ["# TREE — repo-relative file lists", ""]
    for rel_dir in TREES:
        files = [rel for _, rel in walk(rel_dir)]
        out.append(f"## {rel_dir}  ({len(files)} files)")
        out.extend(files if files else ["[missing or skipped]"])
        out.append("")
    return cap("\n".join(out), MAX_CHARS_TREE, "tree")


def build_grep() -> str:
    out = ["# GREP — path:line:text, grouped by topic", ""]
    for topic, specs in GREPS.items():
        out.append(f"## topic: {topic}")
        for spec in specs:
            glob = spec.get("glob", "*.astro")
            files = list(walk(spec["root"], glob))
            for pattern in spec["patterns"]:
                hits = []
                for path, rel in files:
                    for n, line in enumerate(read(path).splitlines(), 1):
                        if pattern in line:
                            hits.append(f"{rel}:{n}:{line.strip()[:200]}")
                head = f"### {spec['root']} [{glob}] '{pattern}' — {len(hits)} hits"
                if not hits:
                    out.append(head + " (none)")
                    continue
                out.append(head)
                out.extend(hits[:MAX_HITS_PER_PATTERN])
                if len(hits) > MAX_HITS_PER_PATTERN:
                    out.append(f"... {len(hits) - MAX_HITS_PER_PATTERN} more hits cut")
        out.append("")
    return cap("\n".join(out), MAX_CHARS_PER_OUTPUT, "grep")


def build_content() -> str | None:
    if not CONTENT_FILES:
        return None
    out = ["# CONTENT — live locale / links JSON", ""]
    missing = []
    for rel in CONTENT_FILES:
        path = REPO / rel
        if not path.is_file() or rel_of(path) is None:
            missing.append(rel)
            continue
        out.append(numbered(path, rel))
    if missing:
        out.append("## missing or skipped")
        out.extend(f"    {r}" for r in missing)
    return cap("\n".join(out), MAX_CHARS_PER_OUTPUT, "content")


def bundle_sources(bundle: dict, seen: dict):
    picked, notes = [], []
    want: dict[str, Path] = {}
    for pattern in bundle.get("include", []):
        matches = [p for p in sorted(REPO.glob(pattern)) if p.is_file()]
        if not matches:
            direct = REPO / pattern
            if direct.is_file():
                matches = [direct]
            else:
                notes.append(f"no match: {pattern}")
        for p in matches:
            rel = rel_of(p)
            if rel:
                want.setdefault(rel, p)
    for spec in bundle.get("grep_include", []):
        for path, rel in walk(spec["root"], spec.get("glob", "*.astro")):
            if any(pat in read(path) for pat in spec["patterns"]):
                want.setdefault(rel, path)
    for rel, p in want.items():
        if rel in seen:
            notes.append(f"already in {seen[rel]}: {rel}")
        else:
            picked.append((p, rel))
    rendered = [(rel, numbered(p, rel)) for p, rel in picked]
    return rendered, notes


def pick_folder() -> tuple[Path, int, int]:
    DUMPS.mkdir(parents=True, exist_ok=True)
    if APPEND_TO_LATEST:
        existing = sorted((d for d in DUMPS.iterdir() if d.is_dir() and re.fullmatch(r"\d{8}T\d{6,8}Z", d.name)), key=lambda d: d.stat().st_mtime)
        if existing:
            out = existing[-1]
            txt = list(out.glob("*.txt"))
            if any(f"_{RUN_TAG}_" in f.name for f in txt):
                raise SystemExit(f"run {RUN_TAG} is already in {out} — nothing written. Attach that folder.")
            nums = [int(m.group(1)) for f in txt if (m := re.match(r"(\d+)_", f.name))]
            return out, (max(nums) + 1 if nums else 0), len(txt)
    out = DUMPS / STAMP
    k = 1
    while out.exists() and any(out.iterdir()):
        out = DUMPS / f"{STAMP[:-1]}{k:02d}Z"
        k += 1
    out.mkdir(parents=True, exist_ok=True)
    return out, 0, 0


def main() -> None:
    if not REPO.is_dir():
        raise SystemExit(f"repo missing: {REPO}")
    out, start, already = pick_folder()
    limit = min(HARD_MAX, FILE_LIMIT, UPLOAD_LIMIT - already)
    if limit < 3:
        raise SystemExit(f"{out} already has {already} files; nothing written. Attach that folder.")
    number = start

    def name(label: str) -> str:
        nonlocal number
        n = f"{number:02d}_{RUN_TAG}_{label}.txt"
        number += 1
        return n

    index_name = name("INDEX")
    outputs = [(name("TREE"), build_tree(), []), (name("GREP"), build_grep(), [])]
    content = build_content()
    if content is not None:
        outputs.append((name("CONTENT"), content, list(CONTENT_FILES)))
    seen: dict[str, str] = {}
    omitted: list[str] = []
    notes_all: list[str] = []
    slots = limit - 1 - len(outputs)
    for bundle in BUNDLES:
        rendered, notes = bundle_sources(bundle, seen)
        notes_all += [f"[{bundle['name']}] {n}" for n in notes]
        part, part_text, part_src = 1, "", []
        budget = min(slots, bundle.get("max_files", 2))

        def flush():
            nonlocal part, part_text, part_src, slots, budget
            if not part_src:
                return
            nm = name(bundle["name"] + (f"_p{part}" if part > 1 else ""))
            outputs.append((nm, part_text, list(part_src)))
            for r in part_src:
                seen[r] = nm
            part += 1
            slots -= 1
            budget -= 1
            part_text, part_src = "", []

        for rel, text in rendered:
            if budget <= 0:
                omitted.append(rel)
                continue
            if part_text and len(part_text) + len(text) > MAX_CHARS_PER_OUTPUT:
                flush()
                if budget <= 0:
                    omitted.append(rel)
                    continue
            part_text += text + "\n"
            part_src.append(rel)
        if budget > 0:
            flush()
        else:
            omitted.extend(part_src)

    for nm, text, _ in outputs:
        (out / nm).write_text(text, encoding="utf-8")

    idx = [
        f"# INDEX — Baseet context dump {RUN_TAG}",
        f"stamp: {STAMP}",
        f"task: {TASK}",
        f"folder: {out.name} (files before this run: {already})",
        f"output files this run: {len(outputs) + 1} (limit {limit})",
        f"frozen trees read: {', '.join(_ALLOWED) or 'none'}",
        "",
        "## files in this run",
        f"{index_name}  this file",
    ]
    for nm, text, src in outputs:
        idx.append(f"{nm}  ({len(text)} chars, {len(src) or '-'} sources)")
        idx.extend(f"    {r}" for r in src)
    idx += ["", "## omitted because the file limit was reached (ask in the next dump)"]
    idx += [f"    {r}" for r in omitted] or ["    none"]
    idx += ["", "## notes"] + ([f"    {n}" for n in notes_all] or ["    none"])
    (out / index_name).write_text("\n".join(idx) + "\n", encoding="utf-8")

    total = len(list(out.glob("*.txt")))
    assert total <= UPLOAD_LIMIT, f"folder has {total} files, limit {UPLOAD_LIMIT}"
    print("\n".join(idx[:6]))
    if omitted:
        print(f"omitted {len(omitted)} sources — listed in {index_name}")
    print(f"\nAttach ALL {total} files in:\n{out}")


if __name__ == "__main__":
    main()
```

After it runs, the human attaches every file in the printed folder. Read the INDEX first, then the files it points to, before you propose a change.

---

## 5. Where to put a component

Decide from the dumped code, then say which rule you used.

| The piece | Where it goes |
|---|---|
| Used by more than one page family (footer, form, CTA, icon). | `src/components/shared/` or `src/components/nav/`. |
| Home-only section. | `src/components/home/`. |
| Project-only widget. | `src/components/project/` (project-specific mocks under `src/components/project/<slug>/` when that folder already exists). |
| A whole page family's markup. | `src/views/<Name>.astro`. The EN and `[locale]` pages only pass `lang`. |
| Locale-aware URL or language helper. | `src/lib/locale.ts` or `src/lib/localize-href.ts`. |
| Copy. | `src/content/locales/<lang>/…`, never a leftover `src/content/data` copy file. |
| Booking hours / meeting types. | `workers/booking-api/src/config.ts` (the site re-exports it). |
| Client behaviour (form, widget, visitor). | `src/scripts/`. |
| Decorative motion. | `src/animations/`, and honor reduced motion. |

A page file stays thin. Do not copy a view into eight locale folders. If unsure, ask before shipping.

---

## 6. Copy and localization

Write the call as if the English key already exists: `t('some_key', lang)`. Visitor-facing text goes through locale JSON or `t()`.

You **do** edit locale JSON, because that is the live copy. You ship the **full** file body for every locale file you change.

You do not:

- run the owner pipelines under `scripts/proper-locale-data/` or `scripts/locale-translations/`
- leave a new English key missing from the other seven locales
- translate `status` codes, slugs, hrefs, or colours
- invent translations you cannot support; if the human did not ask you to translate, ship English plus the same keys in the other locales with a clear note that translations are still needed — and say that `locale-parity` will fail until they are filled
- hard-code a new visitor-facing English sentence in an `.astro` file when a locale key belongs there

When a change needs new copy, list the keys in the zip notes and in your message, English first, then the other locales.

Brand: `studioName(lang)` / `studioFullName(lang)`. Arabic and Urdu pages are RTL (`isRtl`).

---

## 7. Fix the cause

From the attached files, name the cause before you edit: the line, route, locale key, or state that makes the behaviour wrong.

A root-cause fix changes that site: the right view, the right locale file, the right owner of the URL, the missing page the AppBar already links to.

Symptoms, not fixes: a redirect that hides a missing page, a swallowed fetch error, a second copy of locale JSON under `src/content/data/`, a flag that disables the broken path, a hard-coded English string that bypasses `t()`.

If the attached files do not contain the cause, ask for the next file.

Checks before you ship:

- Every locale key you use exists in the CONTENT dump, or you add it to all eight locales.
- Every internal href goes through `localizedPath` / `localizeHref`.
- A `navItems` URL has a real page (custom override or `[slug]/[page].astro`).
- Scene changes name the route family in `resolve-scene-config.ts`.
- Worker changes keep form-handler Telegram secrets and booking-api Google secrets out of the zip.
- Booking config stays in `workers/booking-api/src/config.ts`.
- `"#"` links stay `"#"` unless the human supplied the real URL.

---

## 8. Deliver the fix

Two downloads, named per §0:

1. `baseet-fix_<N>.zip`
2. `apply_baseet_fix_<N>.py`: the script below, unchanged; its file name selects its zip.

Zip layout:

```text
manifest.json
docs/<TOPIC>_<N>.md      optional; copied to Downloads on --apply (fix notes, debug guides)
files/<repo-relative path>
```

Every changed or new file is its **full** body at `files/<path inside the repo>`. A delete is listed in `manifest.json` and is absent from `files/`.

`manifest.json`:

```json
{
  "summary": "One sentence naming the cause and the change.",
  "writes": ["src/views/HomePage.astro"],
  "deletes": [],
  "expect": {"src/views/HomePage.astro": "<sha256>"}
}
```

`expect` maps each replaced path to the sha256 of the file **as it was in the dump**: strip the `NNNNN| ` prefix from every line, strip trailing spaces from each line, drop trailing blank lines, join with `\n`, hash as UTF-8. The apply script skips a file whose current body no longer matches (the human edited it since the dump) unless `--force` is passed. New files have no entry.

The apply script:

- reads `~/Downloads/baseet-fix_<N>.zip`
- prints a plan (`create`, `replace`, `same`, `SKIP`, `delete`)
- writes only with `--apply`, backing up each overwritten file to `~/Downloads/baseet_fix_backups/<N>_<time>/`
- refuses secrets, build output, owner locale pipelines, leftover stale copy JSON, binaries, and paths that escape the repo
- copies `docs/*` to Downloads
- imports no `subprocess` and runs no project command

The human runs:

```bash
python3 ~/Downloads/apply_baseet_fix_<N>.py
python3 ~/Downloads/apply_baseet_fix_<N>.py --apply
```

```python
#!/usr/bin/env python3
"""Apply a numbered Baseet Studio fix. Stdlib only. Does not build, test, or deploy.

Save next to its zip in Downloads:
    ~/Downloads/apply_baseet_fix_<N>.py   +   ~/Downloads/baseet-fix_<N>.zip
Run:
    python3 ~/Downloads/apply_baseet_fix_<N>.py            # plan only
    python3 ~/Downloads/apply_baseet_fix_<N>.py --apply    # write
    add --force to overwrite files that changed in the repo since the dump
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import re
import shutil
import zipfile
from pathlib import Path

REPO = Path("/Volumes/abdelhag/baseet/baseet Studio/site/baseetStudioWebSIte")
DOWNLOADS = Path.home() / "Downloads"
HERE = Path(__file__).resolve()
_m = re.search(r"apply_baseet_fix_(\w+)\.py$", HERE.name)
RUN = _m.group(1) if _m else ""
ZIP = DOWNLOADS / f"baseet-fix_{RUN}.zip"

REFUSE_PREFIXES = (
    "dist/", ".astro/", "node_modules/", ".git/",
    "scripts/proper-locale-data/", "scripts/locale-translations/",
    ".specify/", "skyscapes/",
    "src/content/data/projects/", "src/content/data/services/",
)
REFUSE_FILES = {
    "src/content/data/projects.json",
    "src/content/data/home.json",
    "src/content/data/services.json",
    "src/content/data/team.json",
    "src/content/data/footer.json",
    "src/content/data/clients.json",
}
REFUSE_NAMES = {".env", ".dev.vars"}
REFUSE_SUFFIXES = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".ico",
    ".woff", ".woff2", ".ttf", ".eot", ".otf",
    ".mp4", ".webm", ".mov", ".mp3",
    ".glb", ".gltf", ".hdr", ".blend", ".wasm", ".zip", ".pdf",
}


def norm(b: bytes) -> str:
    t = b.decode("utf-8", "replace").replace("\r\n", "\n")
    return "\n".join(l.rstrip() for l in t.split("\n")).rstrip("\n")


def digest(b: bytes) -> str:
    return hashlib.sha256(norm(b).encode()).hexdigest()


def repo_path(rel: str) -> Path:
    pure = Path(rel)
    if not rel or rel.startswith(("/", "\\")) or ".." in pure.parts or pure.is_absolute():
        raise SystemExit(f"refusing path: {rel}")
    posix, name = pure.as_posix(), pure.name
    suffix = pure.suffix.lower()
    if name in REFUSE_NAMES or name.endswith(".env") or name.endswith(".dev.vars"):
        raise SystemExit(f"refusing secret file: {posix}")
    if posix in REFUSE_FILES or posix.startswith(REFUSE_PREFIXES):
        raise SystemExit(f"refusing frozen, stale, or build path: {posix}")
    if suffix in REFUSE_SUFFIXES:
        raise SystemExit(f"refusing binary path: {posix}")
    dest = (REPO / pure).resolve()
    try:
        dest.relative_to(REPO.resolve())
    except ValueError:
        raise SystemExit(f"path escapes repo: {rel}")
    return dest


def main() -> None:
    ap = argparse.ArgumentParser(description=f"Apply baseet-fix_{RUN}.zip")
    ap.add_argument("--apply", action="store_true", help="write files; omit to print the plan")
    ap.add_argument("--force", action="store_true", help="also overwrite files changed since the dump")
    a = ap.parse_args()
    if not RUN:
        raise SystemExit("rename this script to apply_baseet_fix_<N>.py")
    if not REPO.is_dir():
        raise SystemExit(f"repo missing: {REPO}")
    if not ZIP.is_file():
        raise SystemExit(f"zip missing: {ZIP}")

    with zipfile.ZipFile(ZIP) as z:
        for info in z.infolist():
            p = Path(info.filename)
            if p.is_absolute() or ".." in p.parts:
                raise SystemExit(f"zip member escapes: {info.filename}")
        manifest = json.loads(z.read("manifest.json"))
        writes = list(manifest.get("writes") or [])
        deletes = list(manifest.get("deletes") or [])
        expect = manifest.get("expect") or {}
        bodies = {rel: z.read("files/" + rel) for rel in writes}
        docs = {Path(n).name: z.read(n) for n in z.namelist() if n.startswith("docs/") and not n.endswith("/")}

    print(f"repo: {REPO}\nzip:  {ZIP}\nsummary: {manifest.get('summary', '')}\nplan:")
    plan, skipped = [], []
    for rel in writes:
        dest = repo_path(rel)
        if dest.exists():
            cur = dest.read_bytes()
            if norm(cur) == norm(bodies[rel]):
                print(f"  same     {rel}")
                continue
            want = expect.get(rel)
            if want and digest(cur) != want and not a.force:
                skipped.append(rel)
                print(f"  SKIP     {rel}  (changed since the dump; --force to overwrite)")
                continue
            plan.append(("replace", rel, dest))
        else:
            plan.append(("create", rel, dest))
        print(f"  {plan[-1][0]:<8} {rel} ({len(bodies[rel])} bytes)")
    for rel in deletes:
        dest = repo_path(rel)
        print(f"  delete   {rel} ({'present' if dest.exists() else 'already absent'})")
    if not a.apply:
        print(f"\nplan only. Run again with --apply:\n  python3 {HERE} --apply")
        return

    backup = DOWNLOADS / "baseet_fix_backups" / f"{RUN}_{dt.datetime.now().strftime('%Y%m%dT%H%M%S')}"
    for kind, rel, dest in plan:
        if dest.exists():
            (backup / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(dest, backup / rel)
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(bodies[rel])
    for rel in deletes:
        dest = repo_path(rel)
        if dest.exists():
            (backup / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(dest, backup / rel)
            dest.unlink()
    for name, body in docs.items():
        (DOWNLOADS / name).write_bytes(body)
        print(f"doc: {DOWNLOADS / name}")
    print(f"\napplied {len(plan)} writes, {len(deletes)} deletes, skipped {len(skipped)}")
    if backup.exists():
        print(f"previous copies: {backup}")
    if skipped:
        print("Skipped files were edited after the dump: send them to the agent or re-run with --force.")
    print("No build and no tests were run.")


if __name__ == "__main__":
    main()
```

The message you send with the zip:

- The cause, in a short paragraph, tied to the files you read.
- What changed, grouped by page / locale / Worker.
- New or changed locale keys, English first.
- Judgment calls you made that the human should confirm.
- What to look at on screen (a short numbered test list; the long one goes in `docs/README_FIX_<N>.md`).
- The two commands.
- One line: nothing was built or tested.

---

## 9. Local run and screenshots

You never start the site. The human does, in Terminal, from the repo. Ask for this only when the task is visual (layout, scene, theme, RTL, mobile, a page that looks wrong) or when the human already said they want a screenshot pass. A request to "fix it" is not a yes to run the app.

Older files already in Downloads (`baseet_screenshot_review.py`, `_2.py` … `_5.py`) belong to earlier chats. Do not tell the human to rerun those. Write a new numbered script for this chat.

### 9.1 Start the site

The human runs these in one Terminal tab. Keep `ASTRO_TELEMETRY_DISABLED=1` so Astro does not write to the Mac boot volume.

For a production-like look (preferred after a fix is applied):

```bash
cd "/Volumes/abdelhag/baseet/baseet Studio/site/baseetStudioWebSIte"
ASTRO_TELEMETRY_DISABLED=1 npm run build
npm run preview
```

For a quicker look while iterating on CSS or a scene:

```bash
cd "/Volumes/abdelhag/baseet/baseet Studio/site/baseetStudioWebSIte"
ASTRO_TELEMETRY_DISABLED=1 npm run dev
```

Both serve `http://localhost:4321`. Leave that tab running. The screenshot script talks to that URL; it does not start `npm`.

Use `--base https://baseetstudio.com` only when the human asked to review the live site, never to check a local fix that is not deployed.

### 9.2 Why sheets, not a crawl

The cloudscape is fixed to the viewport, so one tall full-page capture paints the sky once and then goes blank. The script scrolls like a visitor, takes one JPEG per screen height, and stitches those slices into **one sheet per page**. That is also how the upload stays under 20 files.

A crawl of every route, viewport, and theme (the first screenshot scripts) wrote hundreds of PNGs. Those folders cannot be uploaded. Cap this chat at **19 sheets + `report_<N>.md`**.

Day and night follow the visitor clock (`src/lib/theme.ts`, `public/theme-boot.js`). The script fakes 11:00 for light and 22:00 for dark, timezone `Asia/Dubai`. `color_scheme` alone is not enough.

### 9.3 What you ship

One Python file, named per §0. Change only the config block: `TASK`, `SHEETS`, and the run number in the file name / output folder. Keep `SHEETS` to the routes this task actually touches. Typical picks:

- the English route that is broken, plus one prefixed locale if copy, RTL, or the language switcher is involved
- desktop 1440×900 and, when layout can wrap, mobile 390×844
- light, plus dark when the scene, glass, or theme is involved

Playwright is the one exception to "stdlib only". The dump and apply scripts stay stdlib. This script imports `playwright`. It uses the Mac's installed Chrome or Brave; it does not download Chromium. If Playwright is missing, print:

```bash
python3 -m pip install --break-system-packages playwright
```

Then the human runs, in a second Terminal tab, with the site still up:

```bash
python3 ~/Downloads/baseet_screenshot_review_<N>.py
```

Output lands in `~/Downloads/baseet_shots/<stamp>_run<N>/`. The human attaches every file in that folder. Read `report_<N>.md` first, then look at each sheet. Automated flags (overflow, missing alt, console errors, small text) are hints. Judge the pictures.

If the script exits with connection refused, the site is not running. Ask the human to start §9.1, then run the same script again. Do not invent a new run number for a retry of the same capture.

### 9.4 The script

Copy it. Change only the config block.

```python
#!/usr/bin/env python3
"""Baseet screenshot sheets. Local visual capture for a paste-only agent.

Uses the Mac's installed Chrome or Brave. Default target is localhost:4321.

    # Terminal tab 1 — start the site (see the workflow §9.1)
    # Terminal tab 2:
    python3 ~/Downloads/baseet_screenshot_review_<N>.py
    # live site instead:  --base https://baseetstudio.com

One screenshot per screen height, stitched into one JPEG per sheet.
At most 19 sheets + report_<N>.md. Output:
    ~/Downloads/baseet_shots/<stamp>_run<N>/
"""
from __future__ import annotations

import argparse
import base64
import sys
import time
from datetime import datetime
from pathlib import Path

from playwright.sync_api import sync_playwright

# -------------------------------------------------
# Config. The agent edits only this block.
# -------------------------------------------------
RUN = "6"  # must match the number in this file's name
TASK = "One line naming the visual check"
# (name, path, viewport, theme) — at most 19 rows
SHEETS = [
    ("home_en", "/", "desktop", "light"),
    ("home_en", "/", "mobile", "light"),
]

# -------------------------------------------------
# Engine. Do not edit.
# -------------------------------------------------
VIEWPORTS = {
    "desktop": {"width": 1440, "height": 900, "mobile": False, "cols": 2, "scale": 0.5},
    "mobile": {"width": 390, "height": 844, "mobile": True, "cols": 4, "scale": 1.0},
}
MAX_SLICES = 12
MAX_SHEETS = 19
BROWSERS = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    str(Path.home() / "Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
    str(Path.home() / "Applications/Brave Browser.app/Contents/MacOS/Brave Browser"),
]
MOBILE_UA = (
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
    "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
)
CLOCK = """(() => { const T = new Date(); T.setHours(%d,0,0,0);
  const D = Date, off = T.getTime() - D.now();
  class FD extends D { constructor(...a){ a.length ? super(...a) : super(D.now()+off); }
    static now(){ return D.now()+off; } }
  window.Date = FD; })();"""
AUDIT_JS = r"""
() => {
  const out = {};
  out.overflow_px = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
  const small = {}; const seen = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode.textContent.trim(); const el = w.currentNode.parentElement;
    if (!t || !el || seen.has(el) || el.closest('[aria-hidden="true"]')) continue; seen.add(el);
    const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (cs.display==='none'||cs.visibility==='hidden'||r.width===0) continue;
    const fs = parseFloat(cs.fontSize);
    if (fs < 12) { const k = fs.toFixed(1)+'px'; (small[k] ??= []); if (small[k].length<5) small[k].push(t.slice(0,50)); }
  }
  out.small_text = small;
  const c = {};
  document.querySelectorAll('h1,h2,h3,p,li,blockquote').forEach(el => {
    if (el.closest('[aria-hidden="true"]')) return;
    const t = (el.innerText||'').replace(/\s+/g,' ').trim(); if (t.length < 20) return; c[t]=(c[t]||0)+1; });
  out.duplicates = Object.entries(c).filter(([,n])=>n>1).map(([t,n])=>`x${n} ${t.slice(0,100)}`);
  out.h1 = document.querySelectorAll('h1').length;
  out.headings = [...document.querySelectorAll('h1,h2')].map(h=>h.tagName+': '+h.innerText.replace(/\s+/g,' ').trim().slice(0,90)).slice(0,30);
  out.imgs_no_alt = [...document.images].filter(i=>!i.hasAttribute('alt')).length;
  out.broken_imgs = [...document.images].filter(i=>i.complete && i.naturalWidth===0).map(i=>i.currentSrc||i.src).slice(0,10);
  return out;
}
"""


def find_browser(override):
    for p in ([override] if override else []) + BROWSERS:
        if p and Path(p).is_file():
            return p
    sys.exit("No Chrome or Brave found. Pass --browser '/path/to/binary'.")


def montage(browser, slices, vp, label, out_path):
    v = VIEWPORTS[vp]
    w = int(v["width"] * v["scale"])
    imgs = "".join(
        f'<figure><img src="data:image/jpeg;base64,{base64.b64encode(b).decode()}" width="{w}">'
        f'<figcaption>{i+1}/{len(slices)}</figcaption></figure>'
        for i, b in enumerate(slices)
    )
    html = f"""<html><body style="margin:0;background:#222;font:14px -apple-system,sans-serif;color:#eee">
      <div style="padding:8px 12px;font-weight:600">{label}</div>
      <div style="display:grid;grid-template-columns:repeat({v['cols']},{w}px);gap:8px;padding:0 8px 8px">{imgs}</div>
      <style>figure{{margin:0}}figcaption{{font-size:12px;padding:2px 0;color:#aaa}}img{{display:block}}</style>
    </body></html>"""
    ctx = browser.new_context(viewport={"width": v["cols"] * (w + 8) + 16, "height": 600})
    pg = ctx.new_page()
    pg.set_content(html)
    pg.wait_for_timeout(300)
    pg.screenshot(path=str(out_path), full_page=True, type="jpeg", quality=82)
    ctx.close()


def main() -> None:
    if len(SHEETS) > MAX_SHEETS:
        raise SystemExit(f"{len(SHEETS)} sheets; cap is {MAX_SHEETS} so the folder stays within 20 files")
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://localhost:4321")
    ap.add_argument("--browser", default=None)
    args = ap.parse_args()
    base = args.base.rstrip("/")
    out = Path.home() / "Downloads" / "baseet_shots" / (
        datetime.now().strftime("%Y%m%d_%H%M%S") + f"_run{RUN}"
    )
    out.mkdir(parents=True, exist_ok=True)
    report = {}
    with sync_playwright() as pw:
        exe = find_browser(args.browser)
        print("Browser:", exe, "\nBase:", base, "\nTask:", TASK)
        browser = pw.chromium.launch(executable_path=exe, headless=True)
        for n, (name, path, vp, theme) in enumerate(SHEETS, 1):
            v = VIEWPORTS[vp]
            url = base + path
            label = f"{n:02d}  {name}  {path}  {vp} {v['width']}x{v['height']}  {theme}"
            print(f"[{n}/{len(SHEETS)}] {label} ...", end="", flush=True)
            opts = dict(
                viewport={"width": v["width"], "height": v["height"]},
                is_mobile=v["mobile"],
                has_touch=v["mobile"],
                device_scale_factor=1,
                color_scheme=theme,
                timezone_id="Asia/Dubai",
            )
            if v["mobile"]:
                opts["user_agent"] = MOBILE_UA
            ctx = browser.new_context(**opts)
            page = ctx.new_page()
            page.add_init_script(CLOCK % (22 if theme == "dark" else 11))
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)[:200]))
            page.on("console", lambda m: errors.append(m.text[:200]) if m.type == "error" else None)
            rec = {"url": url, "view": f"{vp}/{theme}"}
            try:
                t0 = time.time()
                resp = page.goto(url, wait_until="load", timeout=30000)
                rec["status"] = resp.status if resp else None
                page.wait_for_timeout(2500)
                rec["load_s"] = round(time.time() - t0, 1)
                total = page.evaluate("document.documentElement.scrollHeight")
                slices, y = [], 0
                while y < total and len(slices) < MAX_SLICES:
                    page.evaluate(f"window.scrollTo(0,{y})")
                    page.wait_for_timeout(700)
                    slices.append(page.screenshot(type="jpeg", quality=80))
                    y += v["height"]
                    total = page.evaluate("document.documentElement.scrollHeight")
                rec["slices"] = len(slices)
                rec["page_height"] = total
                rec.update(page.evaluate(AUDIT_JS))
                sheet = out / f"{n:02d}_{name}__{vp}__{theme}.jpg"
                montage(browser, slices, vp, label, sheet)
                rec["sheet"] = sheet.name
                print(f" ok ({len(slices)} slices)")
            except Exception as e:
                rec["error"] = f"{type(e).__name__}: {e}"[:300]
                print(" ERROR", rec["error"])
                if "ERR_CONNECTION_REFUSED" in rec["error"]:
                    sys.exit(
                        "\nNothing is running at "
                        + base
                        + ". Start preview or dev in the repo first, or pass --base https://baseetstudio.com"
                    )
            rec["console_errors"] = errors[:8]
            report[f"{n:02d}_{name}_{vp}_{theme}"] = rec
            ctx.close()
        browser.close()
    L = [f"# Screenshot report, run {RUN} — {out.name}", f"task: {TASK}", f"base: {base}", ""]
    for k, r in report.items():
        L.append(f"## {k}  {r['url']}  ({r['view']})  HTTP {r.get('status')}")
        if "error" in r:
            L += [f"- ERROR {r['error']}", ""]
            continue
        L.append(
            f"- load {r.get('load_s')}s · {r.get('slices')} slices · height {r.get('page_height')}px · "
            f"H1s {r.get('h1')} · imgs without alt {r.get('imgs_no_alt')} · overflow {r.get('overflow_px')}px"
        )
        if r.get("broken_imgs"):
            L.append("- broken images: " + ", ".join(r["broken_imgs"]))
        if r.get("small_text"):
            L.append("- text <12px: " + "; ".join(f"{s}: {', '.join(v)}" for s, v in r["small_text"].items()))
        if r.get("duplicates"):
            L += ["- duplicate text:"] + [f"  - {d}" for d in r["duplicates"][:10]]
        if r.get("console_errors"):
            L += ["- console errors:"] + [f"  - {e}" for e in r["console_errors"]]
        L += ["- headings:"] + [f"  - {h}" for h in r.get("headings", [])] + [""]
    report_name = f"report_{RUN}.md"
    (out / report_name).write_text("\n".join(L), encoding="utf-8")
    files = sorted(p.name for p in out.iterdir())
    assert len(files) <= 20, f"folder has {len(files)} files, limit 20"
    print(f"\nDone. Upload these {len(files)} files:\n{out}")
    for f in files:
        print("  ", f)


if __name__ == "__main__":
    main()
```

---

## 10. Testing

You do not test. The dump script and the apply script run no build, test, or deploy command (`npm run dev/build/preview/test`, `astro …`, `wrangler …`, Worker `npm run deploy`). The screenshot script in §9 talks to a site the human already started; it does not start that site.

You may list check commands as text in the fix notes for the human to run when they choose:

```bash
npm test
ASTRO_TELEMETRY_DISABLED=1 npm run build
```

Do not ask them to run the site until they say yes. A request to "fix it" is not a yes to run the app. When they do say yes, and the task is visual, use §9 rather than asking them to describe the screen from memory.

If you could not compile, say so plainly with the zip, so the human expects a round of build fixes.

Copy changes: tell the human to open the English route and one prefixed locale, and to run `npm test` so `locale-parity` can speak.

---

## 11. Never

- **Never write a dump that can produce more than 15 files in a run or 20 in a folder.** No one-file-per-source, per-pattern, or per-directory layouts.
- **Never write a screenshot run that can produce more than 19 sheets plus one report.** No full-site crawl, no one-PNG-per-slice upload.
- **Never hand over a file without a run number in its name, or without the command to run it.**
- Never claim you opened the repo, ran a command, or saw a file that was not attached.
- Never guess a locale key, slug, or `status` code; check the CONTENT dump.
- Never dump or write secrets.
- Never edit leftover `src/content/data` copy JSON, `dist/`, owner locale pipelines, or raw sky binaries.
- Never put a project command in the dump script or the apply script. Never make the screenshot script start `npm`.
- Never tell the human to rerun an unnumbered or older `baseet_screenshot_review*.py` from a previous chat.
- Never ship a zip before a dump has come back, unless the human attached the relevant files.
- Never widen a fix past the cause you named, and never ship documents the human did not ask for mid-task.
- Never invent a store URL, social handle, or form endpoint. `"#"` stays `"#"` until the human supplies the real value.
