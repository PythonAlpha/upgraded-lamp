# ADEPTUS CUSTODES — The Golden Legion (Infinite Imperial War Archive)

Static site: `index.html`, `style.css`, `script.js`, plus `assets/`. No build step, no backend, no API keys.

## Run
- Quick look: open `index.html` (everything works except the optional `assets/manifest.json` fetch).
- Recommended: `python3 -m http.server 8000` in this folder, then open http://localhost:8000
- Host: push the folder to a GitHub repo → Settings → Pages → deploy from branch root.

## What is real
- **Infinite personnel archive**: deterministic generator; 300 profiles prepared at start, ~300 more prepared whenever you scroll within 150 of the end. No Load More, no end. Names are unique (4,096 before a numeral suffix is added). All personnel are male.
- **IDs are strings** (20+ digits, never `Number`/`parseInt`). Any valid numeric ID resolves exactly via BigInt arithmetic; the original string is always what is shown and compared. Long IDs scroll inside their own field.
- **Search**: name, ID, rank, Shield Host, formation, weapon, armour, Dreadnought type. Name/field searches cover every loaded profile plus the first 6,000 identities.
- **Storage**: IndexedDB (profiles, personal profile, posts, likes, bookmarks, comments); localStorage (settings). Falls back to localStorage if IndexedDB is unavailable. Export/Import JSON in Settings. Nothing syncs between devices.
- Stories (6 s, tap sides, hold to pause, arrows/Esc), motion-record viewer (play/pause/restart/seek), Shield Host and Dreadnought pages, filters, My Profile (uploads are resized and stored locally), post creation, comments, share (Web Share or copy link), performance mode, reduced motion, 3 accent themes.

## What is NOT real (please read)
- **No image-generation tool was available when this was built.** The Custodians, environments, weapons, Dreadnoughts and crests are **procedural SVG illustrations** drawn by `script.js`. They are not photographs and not photorealistic.
- **"Videos" are procedural motion records** (animated SVG: drifting scenes, falling particles, figure sway). They are not filmed footage. No video files are bundled.
- Lore text (Shield Hosts, weapons, classes) is short, original fan-archive wording, not official text. Generated ranks are not an official rank structure. Imperial dates (`0906.026.M42`) are a fictional format, not a canonical conversion.
- Fonts (Cinzel, Source Sans 3, JetBrains Mono) load from Google Fonts; system fallbacks apply offline. To self-host, put files in `assets/fonts/`.

## Using real licensed art
Add images you have the rights to under `assets/images/custodians/` and list them in `assets/manifest.json` (`"custodians": ["assets/images/custodians/a.jpg", ...]`). Personnel portraits then use them (chosen by profile index); a broken image falls back to the illustration once, with no retry loop. Only `custodians` is wired in this version; other categories are reserved. Do not hotlink Games Workshop artwork without permission. If you add an image-generation service, call it from a backend and never place keys in client JS.
