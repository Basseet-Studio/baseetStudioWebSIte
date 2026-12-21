# Burj Khalifa Spire Rebuild — Process Document

**Date:** 2026-12-21
**Scope:** The Burj Khalifa tower inside `dubai_skyline.glb` / `dubai_skyline-mobile.glb` (the Dubai home-page landmark). Nothing else in the skyline was touched.

---

## 1. The problem

Feedback on the previous tower top:

> "these are two towers a top each other and they go like width 5 4 3 2 1 then 2 1 — it goes wider then narrows, and the materials also don't cut off right."

Three concrete defects were diagnosed in the old model:

| # | Symptom | Root cause |
|---|---------|-----------|
| 1 | "Two towers stacked" | The wing lengths stayed long until ~85% height, then collapsed abruptly into a much thinner crown. The silhouette read as: wide tower #1, thin tower #2 on top. |
| 2 | "5 4 3 2 1 then 2 1" (goes wider, then narrows) | The crown's wing-ridge fins and collar rings stuck out **beyond** the body's taper. Above the narrow wing-stub tops, geometry flared outward again before narrowing — the real tower narrows **monotonically**: nothing above is ever wider than what is below it. |
| 3 | "Materials don't cut off right" | The window texture's UV formula (`u = tangential/0.28`) is continuous for round shapes but **jumps 60° at every hexagon edge**. On hexagonal crown tiers the window pattern sheared and cut mid-pane on all six faces. |

## 2. Research

### 2.1 Web search (facts)

Searched for the Burj Khalifa spire's construction and dimensions. Sources:

- [skyscraper.org — TEN TOPS: Burj Khalifa](https://old.skyscraper.org/EXHIBITIONS/TEN_TOPS/burj.php) — "The exposed portion of the spire's exterior is equipped with **stainless steel fins, which maintain the tower's spiral geometry**."
- [bernardsmith.name — The Burj Khalifa](https://www.bernardsmith.name/visiting_dubai/dubai_burj_khalifa/) — concrete structure stops at **level 159 (585 m)**; above it a **244 m** steel "spire"; the pinnacle is a **rolled-steel pipe, 2.1 m diameter, ~200 m long**, jacked up inside the tower in 8 lifts.
- [burjkhalifa.ae — Structure](https://www.burjkhalifa.ae/the-tower/structures/) — telescopic spire, 4,000+ tonnes of structural steel, **high-intensity xenon obstruction lights** at the tip.

Hard numbers used (model scale: total height = 8.28 units, so 1 unit = 100 m):

| Real world | Model units |
|---|---|
| 828 m total height | 8.28 |
| 585 m top of concrete / wings end | 5.85 (70.7%) |
| Spire structure 585 → 828 m | 5.85 → 8.28 |
| Pinnacle pipe 2.1 m ⌀, ~200 m exposed | r ≈ 0.01, from ≈ 6.3 upward (~24% of height) |
| Spire base 12 m ⌀ | r ≈ 0.06 |

### 2.2 Reference photos

Downloaded from Wikimedia Commons into `/tmp/burj/` during the session (not committed — check licenses before reusing):

- `ref1.jpg` — full tower, daylight, clean blue sky (main visual reference)
- `ref_spire1.jpg`, `ref_spire2.jpg` — construction close-ups of the spire (2008/2009): pipe has **sharp diameter steps**, a **bulbous flared base**, vertical panel rails; transitions are steps, not smooth cones.

Key observations from the photos:

- The spire pipe is **a quarter of the total height** and needle-thin — the old model's crown was far too tall/chunky and the needle too short and fat.
- **Glass cladding runs continuous up to the base of the metal spire** — the material transition happens once, where the pipe emerges (~80% height), not partway up the crown.
- The wings narrow **gradually** from the base — still substantial at 60% height, short stubs staggered near the top. No flare, no second tower.

### 2.3 Silhouette measurement (attempted)

Wrote measurement scripts (`measure_ref.py` in `/tmp/burj/`) that loaded the photos inside headless Blender (numpy + `bpy.data.images`), estimated per-column sky brightness, and tracked the tower's dark silhouette downward to extract a width-vs-height profile. The dusk photo failed (god-rays/clouds), the daylight photo's tracker wandered onto a neighbouring construction crane building. The usable signal (spire width ≈ 1–4% of base width; spire ≈ top quarter of height) agreed with the documented dimensions above, so the rebuild used the **documented numbers** as ground truth and the photos for qualitative checks.

## 3. The rebuild

### 3.1 Anatomy of the new top (model units, 8.28 = full height)

```
z 0.00 ─ 5.85   BODY: round core (r 0.165→0.106) + three capsule wings at
                90°/210°/330°. Wing length decays on a continuous curve
                L(z) = 0.68·(1 − z/6.1)^1.25, quantized into hard setback
                steps every 2 levels, each wing phased 0.42 behind the
                previous so the setbacks SPIRAL up the tower. Wings end as
                short stubs at staggered heights near 5.5–5.85.
z 5.85 ─ 6.62   CROWN: five hexagonal glass-clad tiers (r 0.104 → 0.050),
                each slightly tapered, with thin steel lip rings at the
                boundaries. Monotonic: every tier is narrower than the one
                below. Glass continues — no material change yet.
z 6.62 ─ 8.28   SPIRE PIPE: bright stainless needle with a small flared
                emergence collar, then sharp telescope steps
                (r 0.020 → 0.017 → 0.014 → 0.011 → 0.008), tip cone, and an
                emissive beacon at 8.28. Proportions follow the real
                2.1 m × 200 m pinnacle (≈ 20% of height).
```

### 3.2 Fixes mapped to defects

1. **No flare / no second tower** — wing decay is gradual from the base; the crown's first tier (r 0.104) sits just inside the body core top (r 0.106); every radius above decreases. The silhouette is now monotonically narrowing.
2. **One material transition, where it belongs** — glass (with the existing procedural window texture) runs from base to 6.62; only the pipe is bare steel. The pipe gets its own procedural vertical-panel texture (like the real spire's cladding rails).
3. **Windows cut cleanly** — new `face_tiled_uv` mode in the `Batch` builder: each hexagon face is remapped to **whole window columns** (face width → rounded column count) with rows aligned to global height (tier heights are multiples of the 0.05 row pitch). No more sheared/cut panes on flat faces.
4. **Beacon** — small emissive cylinder at the tip (`BurjBeaconLantern`, warm white, strength 6), matching the real xenon obstruction lights.

### 3.3 Scripts

All in `/tmp/burj/` during the session; the build script is saved permanently as **`dubai_burj_spire_blender.txt`** next to the other pipeline scripts in this folder:

| Script | Purpose |
|---|---|
| `build.py` → `dubai_burj_spire_blender.txt` | The rebuild. Imports the existing `dubai_skyline.glb`, deletes only `BurjKhalifa*`/`BurjDetail*` meshes, rebuilds the tower (desktop + mobile variants), re-exports both GLBs, saves the `.blend`. |
| `preview_after.py` | Day renders (site's own sky HDRI from `public/images/skyscapes/sky-morning.jpg`) + a night render (sky-night + emission boost, simulating the site's night mode). |
| `closeup.py` | Tight close-ups of crown and needle. |
| `probe.py` | Inspected imported material names (`DetailWindowGlass.002`, `DetailStainlessSteel.002`, `DetailMechanicalRoof.002`) so the rebuild reuses the existing facade materials. |
| `measure_ref.py`, `crop_ref.py` | Reference-photo silhouette measurement / cropping (research only). |

Run with:

```bash
"/Applications/Blender.app/Contents/MacOS/Blender" -b -P dubai_burj_spire_blender.txt
```

(It reads and overwrites `dubai_skyline.glb` / `-mobile.glb` / `.blend` in its own folder — back them up first if needed.)

## 4. Screenshots

In **`spire-process/`** in this folder:

| File | What it shows |
|---|---|
| `before_full.png` | The old tower — smooth "pencil" cone stack (the original complaint) |
| `day_full.png` | New tower, full height, day |
| `day_top.png`, `day_top2.png` | New crown + spire from two angles |
| `close_crown.png`, `close_needle.png` | Close-ups: hex tiers, telescope joints, panel texture, beacon |
| `night_top.png` | Night mode: lit windows, glowing beacon |

## 5. Adding back to the full model and the site

1. **Build outputs** written to `…/3D models/Dubai/`: `dubai_skyline.glb` (desktop, ~166k tris), `dubai_skyline-mobile.glb` (~82k tris), `dubai_skyline.blend`.
2. **Copied to three locations** (checksums verified identical):
   - `site/baseetStudioWebSIte/3d-glb/3d models/Dubai/` (repo copy)
   - `site/baseetStudioWebSIte/public/models/home/dubai-skyline.glb` + `dubai-skyline-mobile.glb` (what the site loads; note hyphenated names)
   - `…/baseet Studio/3D models/Dubai/` (studio working folder)
3. **Cache-buster bumped** in `src/content/data/scenes/world.ts`: `?v=<md5 prefix>` so browsers fetch the new GLB.

### Site-integration constraints honored

- **Mesh names** must match `/^(BurjKhalifa|BurjDetail)/i` — `src/lib/scene/object-registry.ts` computes the landmark bounding box (fitHeight scaling) from those meshes. New objects: `BurjDetailWindowGlass`, `BurjDetailSteel`, `BurjDetailRoofs`, `BurjDetailCrownGlass`, `BurjDetailSpire`, `BurjDetailBeacon`.
- **Material naming trap**: the site's `tuneMaterials` treats any material whose mesh/material name matches `/window|glass|glazing|lantern|amber|globe|accent/` as a "facade" and, if it has a map but no emissiveMap, **paints a generated window-grid emissiveMap on it**. The spire steel is therefore named `BurjSpireSteel` (no facade keyword) so it keeps its panel texture without getting fake lit windows at night. The beacon is `BurjBeaconLantern` (matches `/lantern/`, has no map) so the site's night mode boosts its glow.
- **Total height preserved** (8.28 units, same base/scale) so the landmark scaling and camera framing on the site are unchanged.
- `metalness` is clamped to 0.25 by the site at runtime, so the spire's brightness comes from its light base colour, not metallicity.

## 6. Result

Before → after (see `spire-process/before_full.png` vs `day_full.png`):

- Monotonic telescoping silhouette — no flare, no "second tower"
- Long, thin, segmented spire pipe at real proportions (~20% of height)
- Glass cladding continuous to the spire base; one clean material transition
- Whole windows on every crown face; spiral setbacks preserved in the body
- Lit beacon tip; windows glow in the site's night mode

## 7. Proportion pass (same day)

The spire rebuild left the **body** wrong against the real photo: the base was too wide, the shaft tapered like a cone, and the upper tower pinched too thin. That is a silhouette problem, not a uniform scale.

A later 10% lock against the Downtown Dubai photo (tip y=85, 585 m at y=250, full height ≈ 562 px) plus the raft (92 m × 81 m) set the shaft widths. Photo 0–30% is hidden by neighbours. Spire pixels bloom, so 80–90% photo widths read thicker than the 2.1 m pipe.

| Height | Real | Model after lock |
|---|---|---|
| 0% base | ~92 m | 92 m |
| 40% | 54.5 m | 52.9 m |
| 50% | 48.6 m | 49.0 m |
| 60% | 38.3 m | 38.9 m |
| 70% | 28.0 m | 26.5 m |
| Pipe | 200 m, starts ~628 m | 200 m, starts 6.28 |

Changes in `dubai_burj_spire_blender.txt`:

- 18 discrete wing setbacks, lengths tuned per 10% station
- Core tapers a little so 70% sits near the photo
- Crown runs 5.85 → 6.28, then the 200 m pipe
- Wing noses stay flatter than the first cone rebuild

Screenshots: `spire-process/proportion_full.png`, `proportion_ortho.png`, `proportion_far.png`. Cache-buster `?v=6c1cbafea51c`.

## 8. Crown pass (same day)

The proportion lock left the **top** wrong. The crown was four hexagonal drums. From the street those hex faces read as a square hat sitting on the round shaft. The real tower is not square at the top.

Research:
- SOM / Burj Khalifa: Y-shaped plan, three wings around a hexagonal core. At the top the central core emerges and is sculpted into the spire.
- Downtown Dubai photo: the last glass shaft is a slender stepped tower, then the needle. No square box stack.
- Construction aerial: even high up the plan is still the three-wing Y, with rounded noses.

Close-up of the old crown: `spire-process/crown_before_hex.png`. Top-down, the hexagon sat on the Y-plan body.

Changes in `dubai_burj_spire_blender.txt`:

- Crown stays round, continuous with the body core
- Short wing stubs on the first crown tier only, kept inside the last body stubs so the top never flares
- Four small setbacks from 5.85 to 6.28, then the 200 m pipe
- Roof lips stay thin so the crown does not read as a cake or a square cap

Screenshots: `spire-process/crown_full.png`, `crown_close.png`, `crown_top.png`. Cache-buster `?v=b86849756425`.

## 9. Building-to-spire join (same day)

The round crown looked better, but the needle sat on a wide dark roof. Last glass radius was ~19 m; the pipe started at ~7 m. That read as a pin on a lid.

A first pass replaced the lid with seven cake tiers and a steel cone. Close-ups still looked rough: roof shelves, a lampshade chamfer, and a last ring about twice the pipe.

Research:
- Downtown Dubai photo: the glass shaft keeps stepping down, then the needle leaves an already-slender crown. No roof disk, no cone hat.
- Safa Park / finished-tower photos: from a distance the join is almost invisible; the shaft is already thin when the needle starts.
- Construction close-ups: the pipe has a thicker base and a short collar, then telescope steps.
- User Blender screenshot: round shaft, then stacked rings and a hard jump into the needle.

The cake pass made the crown round, but the user's Blender screenshot still showed stacked rings and a hard jump into the needle.

Later close-ups of that cake still looked rough. A continuous glass taper removed the rings. A long steel cone read as a lampshade. A fat steel can left a roof disk and a pin. A telescope step on a wider collar brought the lid back.

Shipped join:
- Glass crown tapers continuously from 5.85 to 6.46, last radius ≈ 5.6 m
- Matching radii at each joint, so lids stay hidden
- Short steel collar continues that same radius
- Short taper into the pinnacle pipe, no roof shelf
- Floor bands stay thin so the top still reads as the building

Screenshots: `spire-process/join_full.png`, `join_close.png`, `join_elev.png`, `join_user.png`. Cache-buster `?v=fb0dfcb9cbb7`.
