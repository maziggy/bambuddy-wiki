---
title: MakerWorld Integration
description: Import and print MakerWorld models directly from Bambuddy — paste a URL, pick a plate, slice and print. No Bambu Handy app, no browser extension, no cookie paste.
---

# MakerWorld Integration

Paste any MakerWorld model URL into Bambuddy and save or slice the 3MF
directly — without leaving Bambuddy for the Bambu Handy app, a browser
extension, or a cookie-paste escape hatch.

This was the single reason most users kept Handy installed after moving
their printers to LAN-only mode. With this integration, you can finally
uninstall it.

---

## :material-earth: What it does

- **Paste a URL** — any `https://makerworld.com/en/models/…` link
  (locale prefix, slug, and `#profileId-…` fragment all accepted).
- **Preview the model** — title, summary, creator, license, download
  count, full plate list with per-plate filament counts, AMS
  requirement, and per-plate image gallery with keyboard-navigable
  lightbox.
- **Save** — downloads the 3MF and files it in a dedicated
  **MakerWorld** folder in File Manager (auto-created on first use; you
  can override per-import via the folder picker).
- **Save & Slice in Bambu Studio / OrcaSlicer** — same as Save, plus
  hands the file off to your slicer. Which slicer depends on
  **Settings → Workflow → Slicer & Pipelines → Slicer**: with **Use Slicer API** on, the
  in-app SliceModal opens against the API sidecar (**Preferred
  Slicer**); with it off, the desktop slicer set under **Open in
  Slicer** receives the URI handoff. The button label tracks whichever
  it'll actually dispatch. MakerWorld plates are **unsliced source
  files**, so they can't be sent straight to the printer — the slicer
  is the right next step.
- **Keeps the creator's print settings** — MakerWorld models are often
  published with deliberate tweaks (five walls, 100% infill, a 0.1 mm
  first layer). When you slice an imported plate with the
  [slicer sidecar](slicer-api.md), the slice dialog lists exactly which
  settings the creator changed and carries the printer-independent ones
  onto your own printer's profile by default. See
  [Settings the file's designer changed](slicer-api.md#settings-the-files-designer-changed).
- **Import all plates** — sequentially imports every plate of a
  multi-plate model in one click. Progress is shown as "Importing
  2/5 · Downloading · 12s".
- **Recent imports sidebar** — the last 10 MakerWorld imports you can
  open in the File Manager, with one-click jump to File Manager, slicer, or
  back to MakerWorld.
- **Per-plate delete** — removes an imported plate from your library
  (file + row) via the standard Bambuddy confirm modal. The plate
  can be re-imported from MakerWorld any time.
- **Duplicate detection** — each plate is stored with a canonical
  source URL (`…/models/{id}#profileId-{pid}`), so re-importing the
  same plate is a no-op and Bambuddy surfaces "Already in library" on
  the row. That counts only copies you can open in the File Manager: if
  you see only your own files, a plate a colleague imported is imported
  again as yours.

---

## :material-login: Prerequisites

- A **Bambu Cloud account** linked to Bambuddy on the **Profiles** page
  (**Cloud Profiles** tab). The same bearer you use for firmware checks
  and slicer settings is reused for MakerWorld downloads — no separate
  login, no companion extension, no cookie paste.
- The **`makerworld:view`** permission (browse / resolve / library-status /
  see recent imports) and/or **`makerworld:import`** permission (Save / Save &
  Slice / Delete). The default Administrators and Operators groups
  have both. Viewers get `makerworld:view` only.

Without a Bambu Cloud token you can still paste a URL and read the
model's public metadata, but downloads require MakerWorld
authentication — a clear sign-in banner appears on the page when the
token is missing.

Bambu Cloud access tokens last around 90 days and cannot be renewed
without signing in again. Bambuddy detects this for you: when the token
expires, the MakerWorld page says **Bambu Cloud sign-in expired** and
disables its import buttons rather than letting a download fail, and the
Profiles page shows the login form again with the same notice.
**Sign in again on the Profiles page** and imports resume immediately.
See [Cloud Profiles](cloud-profiles.md#when-the-sign-in-expires).

---

## :material-cursor-default-click: How to use it

1. Open **Model Sources** from the sidebar and pick the **MakerWorld**
   tab. (The entry was called *MakerWorld* until the
   [Manyfold](manyfold.md) tab joined it; old `/makerworld` links still
   open this tab.)
2. Paste a MakerWorld URL into the input field and click **Resolve**.
3. Review the model details — cover image, plate list with filament
   count, AMS requirement, per-plate images (click the cover for a
   lightbox).
4. (Optional) Change the target folder in the **Import to file
   manager** dropdown; default is the auto-created *MakerWorld* folder.
5. For each plate, choose:
   - **Save** — file goes to the library, visible in File Manager.
   - **Save & Slice in Bambu Studio / OrcaSlicer** — same, plus the
     slicer opens with the file loaded.
   - Or click **Import all** to import every plate sequentially.
6. After import, each plate row gets an inline action strip with
   **View in File Manager**, **Open in Bambu Studio**, **Open in
   OrcaSlicer**, and a trash button to delete it again.

### Open a Link in Bambuddy

A MakerWorld link can be handed to Bambuddy instead of pasted
([#3517](https://github.com/maziggy/bambuddy/issues/3517)). Bambuddy opens
the **MakerWorld** tab and resolves the model, as if you had pasted the link
and clicked **Resolve**. Importing, slicing and printing stay yours to start.
The link is then taken out of the address, so reloading the page does not
resolve it again.

```text
https://<your-bambuddy>/model-sources?url=<MakerWorld link, URL-encoded>
```

- `?text=` works too, with the link anywhere in the text, as share sheets
  send it ("Check out this model ... https://makerworld.com/...").
- If you are not signed in, you sign in first and then land on the model.
- Use it in browser bookmarks, Home Assistant dashboards or other tools.

**Android:** install Bambuddy as an app (Chrome menu → **Install app**,
or **Add to Home screen** in older versions). Bambuddy then appears in the share sheet: in
MakerWorld, tap **Share → Bambuddy**. Chrome installs web apps only from
an HTTPS address, so this needs Bambuddy on HTTPS; on a plain HTTP address,
use the link above.

**iPhone and iPad:** iOS doesn't let web apps into the share sheet, but a
Shortcut can open the link:

1. In the **Shortcuts** app, create a shortcut and turn on **Show in
   Share Sheet**, receiving **URLs**.
2. Add **URL Encode** on the **Shortcut Input**.
3. Add **URL** with
   `https://<your-bambuddy>/model-sources?url=` followed by the
   **URL Encoded Text**.
4. Add **Open URLs**.

In MakerWorld, tap **Share** and pick the shortcut.

---

## :material-alert-circle-outline: Limitations

- **Browse / search is not available.** MakerWorld's public search
  endpoint returns empty results for server-originated requests
  (requires browser-specific session state we can't reproduce from a
  backend). Discovery happens outside Bambuddy — Reddit, YouTube,
  shared links — and the URL-paste flow catches you at the moment you
  actually want to print.
- **Unsliced source files only.** MakerWorld plates are project files;
  Bambuddy can save them to your library but can't send them to a
  printer directly. That's why the per-plate action is **Save & Slice
  in your slicer**, not **Print Now** — the slicer is the correct tool
  for that step.
- **Keep the creator's settings when you server-side slice.** By default
  [server-side slicing](slicer-api.md) applies *your* printer/process/
  filament presets, which replace the tweaks the model's author baked in
  (wall count, infill, and so on). To slice it exactly as they set it up,
  pick the printer the model was designed for and tick **Use the file's
  built-in settings** in the slice modal — see
  [Slice as designed](slicer-api.md#slice-as-designed-keep-the-files-embedded-settings).
- **Download URLs are short-lived.** MakerWorld returns a signed CDN
  URL valid for ~5 minutes. Bambuddy fetches the 3MF immediately and
  stores it locally; the signed URL is never cached.
- **Bambu Cloud token has ~90 day lifetime**, and Bambu offers no way to
  renew it without a fresh sign-in. Bambuddy notices when it expires and
  says so; re-authenticate on the **Profiles** page (**Cloud Profiles**
  tab) and imports resume.
- **Bambu may challenge your network with a CAPTCHA.** Imports then fail
  with a message about confirming you are not a robot, which cannot be
  answered from a backend. It is keyed to your public IP address and
  normally clears within a few hours; use **Open on MakerWorld** and
  import the 3MF manually meanwhile. See
  [Bambu Cloud is asking for a CAPTCHA](../reference/troubleshooting.md#bambu-cloud-captcha).

---

## :material-shield-check: Privacy, security, and compliance

- Bambuddy is **not affiliated with or endorsed by** MakerWorld or
  Bambu Lab.
- The integration only uses community-documented endpoints
  (`api.bambulab.com/v1/design-service/*` for metadata,
  `api.bambulab.com/v1/iot-service/api/user/profile/{pid}` for the
  download URL). Credit to Pr0zak/YASTL#51 for publishing the
  iot-service endpoint shape.
- Thumbnails and MakerWorld CDN images are **proxied through Bambuddy**
  (`/api/v1/makerworld/thumbnail`) so the user's IP address is never
  exposed to MakerWorld's CDN on page render. The proxy enforces a
  host allowlist and does not follow redirects.
- The MakerWorld description HTML is sanitised with **DOMPurify**
  before rendering — user-authored content can't inject scripts, event
  handlers, or javascript: URLs.
- The Bambu Cloud bearer is used **only** against `api.bambulab.com`;
  it is never forwarded to the MakerWorld CDN or to S3 presigned
  fetches.
- No credentials are scraped or forwarded beyond the existing Bambu
  Cloud token already stored in your Bambuddy account.
- Filenames from MakerWorld responses are sanitised (`os.path.basename`
  strip) before persistence so a malicious response cannot surface
  path-traversal strings into the UI. On-disk storage uses UUID
  filenames regardless.

---

## :material-file-code: Developer reference

### Endpoints

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/api/v1/makerworld/status` | GET | `makerworld:view` | Report Bambu Cloud token presence and regional host |
| `/api/v1/makerworld/resolve` | POST | `makerworld:view` | Resolve URL → design + plate list + already-imported library file IDs |
| `/api/v1/makerworld/library-status` | POST | `makerworld:view` | Bulk local membership: which of up to 200 MakerWorld `model_ids` already have library files (DB-only; no cloud I/O) |
| `/api/v1/makerworld/import` | POST | `makerworld:import` | Download a specific plate (`profile_id`) into the library |
| `/api/v1/makerworld/recent-imports` | GET | `makerworld:view` | Last N MakerWorld library files (default 10, clamped [1, 50]) |
| `/api/v1/makerworld/thumbnail` | GET | public | Proxy the MakerWorld / public-cdn CDN for `<img>` rendering (host-allowlisted, no redirects) |

`POST /api/v1/makerworld/library-status` is for clients that only need
membership (for example scanning a MakerWorld collection grid). Body:
`{ "model_ids": [3532227, 4018786] }`. Response:
`{ "3532227": [12, 45], "4018786": [] }` — each requested id maps to the
caller's readable LibraryFile IDs. Matching uses the same canonical
`source_url` rules as resolve (`…/models/{id}` and
`…/models/{id}#profileId-{pid}`). Soft-deleted rows are excluded. Prefer
this over calling resolve in a loop: resolve fetches MakerWorld/Bambu
design metadata first and can hit upstream rate limits under load.

### Upstream flow

The actually-working upstream pattern (undocumented by Bambu; reverse
engineered from Pr0zak/YASTL#51):

1. `GET https://api.bambulab.com/v1/design-service/design/{designId}` —
   public metadata. Returns `{id, modelId, title, coverUrl, instances[], …}`.
   The `modelId` field is the alphanumeric identifier
   (e.g. `US2bb73b106683e5`) — **different from** the integer
   `designId` from the URL.
2. `GET https://api.bambulab.com/v1/iot-service/api/user/profile/{profileId}?model_id={modelId}`
   with `Authorization: Bearer {cloud_token}`. Returns
   `{url, name}` where `url` is a 5-minute-TTL presigned S3 URL
   (`s3.<region>.amazonaws.com/...?at=…&exp=…&key=…`).
3. Fetch the presigned URL **without following redirects** and without
   re-encoding the query string — S3 signatures are computed over the
   exact query bytes, so httpx / any normalising client breaks them
   with `SignatureDoesNotMatch`. Bambuddy uses `urllib.request` with a
   no-op `HTTPRedirectHandler` for this step.

The older `makerworld.com/api/v1/design-service/instance/{id}/f3mf`
path that some reverse-engineering projects document is cookie-gated
at Cloudflare and returns a generic "Please log in to download models"
regardless of bearer. The `api.bambulab.com` path does not go through
that gate.

### Code

- `backend/app/services/makerworld.py` — API client + download logic +
  thumbnail proxy helpers.
- `backend/app/api/routes/makerworld.py` — FastAPI routes.
- `backend/app/schemas/makerworld.py` — Pydantic request/response
  models.
- `frontend/src/pages/MakerworldPage.tsx` — entire UI (URL paste,
  preview, plates, image gallery, recent imports sidebar, confirm
  modal, in-flight progress labels).
