---
title: API Reference
description: Complete REST API documentation
---

# API Reference

Bambuddy provides a REST API for integration with external tools and automation.

---

## :material-key: Authentication

### API Key Authentication

Include your API key in the `X-API-Key` header:

```bash
curl -H "X-API-Key: your-api-key" \
  http://localhost:8000/api/v1/printers
```

### Getting an API Key

1. Go to **Settings** > **API Keys**
2. Click **Create API Key**
3. Select permissions
4. Copy the key (shown only once)

See [API Keys & Webhooks](../features/api-keys.md) for details.

### Media Token

Thumbnails, plate previews, timelapses, print photos, QR codes, cover images
and link icons are loaded by the browser as `<img>` and `<video>` sources,
which cannot carry an `Authorization` header. Those routes therefore also
accept a token in the query string:

```bash
curl -X POST -H "Authorization: Bearer <jwt>" \
  http://localhost:8000/api/v1/auth/media-token
# => {"token": "..."}

curl "http://localhost:8000/api/v1/archives/42/thumbnail?token=..."
```

Any signed-in user can mint one; it is valid for 60 minutes and is not
consumed, so one token serves every image on a page. It is **authentication,
not authorisation** — each route still applies the permission and ownership
rules of the resource it serves, so a media token reaches exactly the images
its holder could already see listed.

!!! note "Scripts and integrations do not need one"
    The media routes accept `X-API-Key` and `Authorization: Bearer` directly.
    The query token exists only for browser element loads.

!!! warning "Not the camera stream token"
    A `camera_stream`, `camwall` or `overlay` token is refused on these routes,
    and a media token is refused on the camera routes. Before Bambuddy 1.2.6
    the media routes took the camera stream token, which made `camera:view` a
    prerequisite for seeing any image in the app; see
    [Long-Lived Camera Tokens](../features/camera.md#long-lived-camera-tokens)
    for what the camera scopes do reach.

### Camera Stream and Snapshot

A browser loads the camera as an `<img>`, so the stream and snapshot routes (and
the plate-detection reference thumbnail,
`/api/v1/printers/{id}/camera/plate-detection/references/{index}/thumbnail`) take
a camera stream token in the query string (`?token=`). A server-side integration
can send an API key in a header instead, which keeps the credential out of a
reverse proxy's access log:

```bash
curl -H "X-API-Key: bb_..." \
  http://localhost:8000/api/v1/printers/1/camera/snapshot -o snapshot.jpg

curl -H "Authorization: Bearer bb_..." \
  http://localhost:8000/api/v1/printers/1/camera/stream
```

- The key needs **Read Status** (camera:view) and only reaches the printers it is limited to.
- An open stream ends when the key is disabled, expires, or loses that access.
- Only API keys work in the header; a login token there is refused. Browsers keep using `?token=`.
- When a request carries both a `?token=` and a key, the token decides.

---

## :material-web: Interactive API Browser

Bambuddy includes a built-in API browser for exploring and testing endpoints without external tools.

### Accessing the API Browser

1. Go to **Settings** > **API Keys**
2. The API Browser appears in the right column

### Features

| Feature | Description |
|---------|-------------|
| **OpenAPI Integration** | Automatically loads all endpoints from the schema |
| **Grouped by Category** | Endpoints organized by printers, archives, settings, etc. |
| **Parameter Inputs** | Fill in path, query, and body parameters |
| **Auto-examples** | Request body pre-filled with schema examples |
| **Live Execution** | Execute requests and see real responses |
| **Response Display** | Formatted JSON with status code and timing |
| **Search** | Filter endpoints across all categories |

### Testing with API Keys

1. Paste your API key in the "API Key for Testing" input
2. The key is sent as `X-API-Key` header with each request
3. Test authenticated endpoints without external tools

!!! tip "Quick Setup"
    After creating a new API key, click "Use in API Browser" to automatically add it for testing.

---

## :material-link: Base URL

```
http://your-server:8000/api/v1
```

All endpoints are relative to this base URL.

---

## :material-printer-3d: Printers

### List Printers

```http
GET /printers
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Workshop X1C",
    "ip_address": "192.168.1.100",
    "serial_number": "01P00A000000001",
    "model": "X1C",
    "location": null,
    "is_active": true
  }
]
```

### Get Printer

```http
GET /printers/{id}
```

**Response:**
```json
{
  "id": 1,
  "name": "Workshop X1C",
  "ip_address": "192.168.1.100",
  "serial_number": "01P00A000000001",
  "model": "X1C",
  "location": null,
  "is_active": true
}
```

Live state (print progress, temperatures, AMS) comes from `GET /printers/{id}/status`.

### Get Printer Status

```http
GET /printers/{id}/status
```

**Response:**
```json
{
  "id": 1,
  "name": "X1C-Lab",
  "connected": true,
  "state": "RUNNING",
  "progress": 45,
  "remaining_time": 3600,
  "layer_num": 120,
  "total_layers": 267,
  "current_archive_id": 42,
  "current_plate_id": 1,
  "temperatures": {
    "nozzle": 220,
    "nozzle_target": 220,
    "bed": 60,
    "bed_target": 60,
    "chamber": 35
  },
  "hms_errors": [
    {
      "code": "0x8004",
      "attr": 50364420,
      "module": 3,
      "severity": 2,
      "actions": [],
      "job_id": "1234567890",
      "full_code": "03008004",
      "description": "Filament ran out. Please load new filament."
    }
  ],
  "awaiting_plate_clear": false
}
```

`layer_num` is the current layer; `total_layers` is the layer count of the running job. `temperatures` carries a `_target` companion for the heaters that have one, and omits `chamber` entirely on models without a chamber sensor. `state` is the firmware's own value (`IDLE`, `PREPARE`, `SLICING`, `RUNNING`, `PAUSE`, `FINISH`, `FAILED`), not a lowercased Bambuddy label.

`current_archive_id` is the [archive](#get-archive) of the running print while `state` is `RUNNING` or `PAUSE`, and `null` otherwise. Use it to tie a running print to its archive, for prints sent from the cloud and over LAN alike, rather than matching by file name or time, which can pick an earlier run of the same file. One case is matched by name: after a Bambuddy restart mid-print, a print that reports no job id (sent from Bambu Studio over LAN, Handy or the printer's screen) is linked to the printing archive of that name. It stays `null` until the archive exists, which can take a minute while Bambuddy downloads the 3MF from the printer at the start, for a print Bambuddy does not archive (Auto-archive off), and once the archive has been deleted. `current_plate_id` is the plate of the 3MF being printed, with the same `RUNNING`/`PAUSE` rule: the plate Bambuddy sent when it started the print, otherwise the one in the G-code path the printer reports.

`full_code` identifies the fault: 16 hex characters for a fault from the printer's `hms[]` array (the four groups the printer screen shows), 8 for a `print_error`.

`severity` is Bambu's alert level: `1` error (the print was stopped), `2` warning (the print is paused), `3` notice (the print carries on), `0` when the printer set no valid level. For an `hms[]` fault it is the level the printer sends; a `print_error` carries no level, so it is taken from the first digit of the error number (`4xxx` → 1, `8xxx` → 2, `Cxxx` → 3).

`description` is the text Bambu publishes for the fault on this printer model, taken from Bambu Studio's HMS files, so a client does not have to carry its own copy of the catalogue. It is English only and is not localized. It is `null` when Bambu publishes no text for the code. Treat `null` as "no text available", never as "no fault": the fault is fully reported either way, and `full_code` is what identifies it. Bambuddy's own UI counts a fault when it offers actions, or when it has a description and isn't an `hms[]` notice (`severity` 3 with a 16-character `full_code`). The same fields are on the `printer_status` [WebSocket](../features/monitoring.md) message.

`awaiting_plate_clear` is a Bambuddy-side gate, not printer telemetry. It goes `true` when a print reaches a terminal state and stays `true` until the plate is confirmed clear via [Clear Plate](#clear-plate); the queue will not dispatch the next job in the meantime. It survives restarts and Auto Off power cycles, so a printer that reports `IDLE` after a reboot can still be waiting. The same flag is pushed over the [WebSocket](../features/monitoring.md) `printer_status` message and over [MQTT](../features/mqtt.md) — including a dedicated retained topic, which is the better subscription for automations because it does not depend on the printer still being powered on.

`plate_capacity` and `plates_remaining` count the plates of a plate changer. Both are `null` when the printer has no capacity set. `plate_capacity` is 1-999 and can be set with the printer update; `plates_remaining` goes down by one for each successful print that needed no plate-clear confirmation. At `0` the queue sends the printer nothing. Setting `plate_capacity` starts the count full, lowering it clamps the count, and `null` turns counting off. `plates_remaining` can be sent too (0 up to the capacity, otherwise `422`). `plate_changer_show_count` (default `true`) only decides whether the printer card shows the count; an empty plate changer is shown anyway. Changes are pushed as the `printer_plates_changed` [WebSocket](../features/monitoring.md) message with `plates_remaining` and `plate_capacity`. See [Plate Changer Capacity](../features/printer-control.md#plate-changer-capacity).

### Refresh Printer Status

Request a full status update from the printer via MQTT pushall command. Useful for getting fresh AMS data after swapping spools.

```http
POST /printers/{id}/refresh-status
```

**Response:**
```json
{
  "status": "refresh_requested"
}
```

**Errors:**

- `404` - Printer not found
- `400` - Printer not connected

### Clear HMS Errors

Clear HMS/print errors on the printer. Sends a `clean_print_error` MQTT command and clears errors locally.

```http
POST /printers/{id}/hms/clear
```

**Response:**
```json
{
  "success": true,
  "message": "HMS errors cleared"
}
```

**Errors:**

- `404` - Printer not found
- `400` - Printer not connected
- `500` - Failed to clear HMS errors

**Permission:** `printers:control`

### Clear Plate

```http
POST /printers/{id}/clear-plate
```

Acknowledge that the build plate has been cleared after a finished/failed print. Sets a plate-cleared flag so the scheduler can start the next queued print.

**Response:**
```json
{
  "success": true,
  "message": "Plate cleared, next print will start shortly"
}
```

Acknowledgement is accepted whenever `awaiting_plate_clear` is `true`, whatever the printer currently reports — after an Auto Off power cycle it boots into `IDLE` with no memory of the finished print, and the gate still needs clearing. The reported state only matters as a fallback when the flag is not set.

The printer does **not** have to be online. Clearing the plate only mutates Bambuddy-side state — no command is sent to the printer — so it works on a machine [Auto Power Off](../features/smart-plugs.md) has switched off, which with that feature enabled is the normal end-of-print situation. The queue still waits for the printer to come back before dispatching; releasing the gate is what allows it to power the printer on again.

**Errors:**

- `404` - Printer not found
- `400` - Printer is not awaiting acknowledgement and is not in `FINISH`/`FAILED` state

**Permission:** `printers:clear_plate`

### Refill Plates

```http
POST /printers/{id}/refill-plates
```

Reset the plate changer count after the changer was refilled and its bin emptied. Sets `plates_remaining` to `plate_capacity` and returns the updated printer. It only changes Bambuddy-side state, so the printer does not have to be online, and it does not touch `awaiting_plate_clear`.

**Errors:**

- `404` - Printer not found
- `400` - The printer has no plate changer capacity set

**Permission:** `printers:clear_plate`

### Set Print Speed

Change the print speed preset during an active print.

```http
POST /printers/{id}/print-speed?mode=N
```

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|:--------:|-------------|
| `mode` | int | Yes | Speed preset: `1` (Silent 50%), `2` (Standard 100%), `3` (Sport 124%), `4` (Ludicrous 166%) |

**Response:**
```json
{
  "success": true,
  "message": "Print speed set to Standard"
}
```

**Errors:**

- `404` - Printer not found
- `400` - Printer not connected
- `422` - Invalid mode (must be 1-4)
- `500` - The printer could not be sent the command (its connection is down)

**Permission:** `printers:control`

### Add Printer

```http
POST /printers
```

**Request:**
```json
{
  "name": "New Printer",
  "ip_address": "192.168.1.101",
  "access_code": "12345678",
  "serial_number": "01P00A000000002"
}
```

### Update Printer

```http
PATCH /printers/{id}
```

**Request:**
```json
{
  "name": "Updated Name"
}
```

Fields for a printer with a chamber and a BirdsEye camera:

| Field | Type | Description |
|-------|------|-------------|
| `detection_camera` | string \| null | The camera failure detection reads: `chamber` or `birdseye`. `null` means `chamber` |
| `detection_camera_at_print_start` | bool | Keep that camera live during prints. See [Failure Detection](../features/failure-detection.md) for when it switches. Default `false` |
| `plate_detection_roi_birdseye` | object \| null | The plate check's detection area for the BirdsEye camera, as `{"x", "y", "w", "h"}` in fractions of the picture. `null` clears it. `plate_detection_roi` is the chamber's |

### Delete Printer

```http
DELETE /printers/{id}
```

`?delete_archives=false` keeps the printer's archives. What is limited to the printer is deleted with it: notification providers and smart plugs assigned to it, and virtual printers that send to it. API keys limited to it lose it; a key whose last printer goes reaches none.

### Download Multiple Printer Files

API clients can request a disk-backed ZIP containing files from printer storage:

```http
POST /printers/{id}/files/download-zip
Content-Type: application/json

{
  "paths": [
    "/timelapse/video.mp4",
    "/ipcam/ipcam-record.20260812.mp4"
  ],
  "sizes": {
    "/timelapse/video.mp4": 773468,
    "/ipcam/ipcam-record.20260812.mp4": 250000000
  }
}
```

The response is a ZIP attachment. `sizes` is an optional map of FTP-reported byte sizes. Supplying it lets Bambuddy reject an oversized selection or insufficient free space before FTP transfer begins; existing clients that send only `paths`, relative paths, or duplicate paths remain supported, and actual downloaded bytes are always capped. Up to 1,000 paths and 10 GiB total can be requested. Files that cannot be downloaded are skipped; response headers report requested, downloaded, and failed counts, and an all-failed request preserves the historical empty-ZIP response.

`sizes` is all-or-nothing: send it for every path or omit it entirely. A map covering only some of the selection is rejected, as is a negative size, and the keys must match the `paths` strings exactly — if `paths` are relative, the `sizes` keys have to be relative too.

| Status | Meaning |
|--------|---------|
| `400` | Empty selection |
| `413` | Selection exceeds 1,000 paths or 10 GiB |
| `422` | `sizes` does not cover exactly the selected paths, or a size is negative |
| `504` | The 30-minute preparation deadline passed |
| `507` | The app data volume cannot safely stage the selection |

**Permission:** `printers:files`

The web UI uses an asynchronous browser-native variant so neither large source files nor the result have to be buffered into a JavaScript `Blob`, and the initiating HTTP request does not occupy a proxy connection for the whole FTP transfer:

1. `POST /printers/{id}/files/download-job` with normal authentication and `paths`, `sizes`, `filename`, and `as_zip`. The endpoint returns the job immediately. It validates more strictly than `download-zip` does: duplicate paths are rejected with `400`, and `as_zip: false` requires exactly one path, because a native download has no container to put a second file in.
2. Poll `GET /printers/{id}/files/download-jobs/{job_id}`. The body carries `job_id`, `printer_id`, `state`, `requested`, `successful`, `failed`, `token`, `filename`, and `message`, where `state` is one of `queued`, `preparing`, `ready`, `failed`, or `cancelled`. `DELETE` the same URL to cancel; the FTP worker cooperatively stops and removes partial staging.
3. When `state` is `ready`, the body's `token` fills in the native `GET /printers/{id}/files/dl/{token}/{filename}` URL. The token is short-lived, single-use, and bound to the printer ID. A spent or expired token answers `403` with a short text file rather than JSON, because the browser reaches this URL through a download click and saves whatever comes back.

All job and polling endpoints require `printers:files`, including the API key's optional `printer_ids` allowlist. Only the final `/dl/` URL bypasses the gateway middleware, and it validates its resource-bound token itself. Staging lives under the configured archive data volume and is eligible for cleanup after one hour; cleanup runs at startup, before preparation, and every 15 minutes. Job state and cancellation are published as files, so any app worker can report on or cancel a job that another one is running. Preparations do not wait on each other: free space is re-checked against the bytes actually written throughout every transfer, so two jobs that start together each stop on their own when the volume runs low.

---

## :material-archive: Archives

### Archives and their prints

An archive is a file. Each print of it is a **run** with its own printer, plate, start and end, status and failure reason, outcome verdict, filament, cost, energy, timelapse and finish photos. Plates of one file, reprints, and the same file printing on several printers at once are all runs of one archive.

- `GET /archives/{id}/runs` lists an archive's runs, newest first. Each carries its own `notes`, `photos` (served by `GET /archives/{id}/photos/{filename}`) and `timelapse_path`. `photos` is a list for a run that keeps its own (empty when it has none), and null for a run logged before runs kept their own photos: its photos are among the archive's. `estimate_seconds` and `estimate_grams` are the slicer's estimate for the plate it printed. They are null for a run of a multi-plate file whose plate is not known, and for every run of an archive printed more than once whose plates are not known (a plain G-code file, or the 3MF missing).
- `GET /archives/{id}/runs/{run_id}/timelapse` streams one run's timelapse video (media token, as the archive's own timelapse route): plates of one file each keep their own. `404` for a run of another archive, without a video, or on a printer outside your access.
- `PATCH /print-log/{run_id}` with `notes` sets one run's own note.
- `GET /archives/prints?date_from=&date_to=` lists the runs that ended between two days (`tz`, `printer_id`, `limit` up to 1000, `offset`), of the archives you see as in the archive list, in id order: the archives calendar. `GET /print-log` answers `deleted_archive_ids`: archives of its runs that were deleted.
- `GET /archives/{id}?run_id=<run>` returns the archive as that run printed it: the run's printer, status, times, plate, verdict, video and photos.
- `PATCH /archives/{id}` with `run_id` sets one finished run's outcome: only `user_verdict` (with its `user_verdict_source`), `status` and `failure_reason` (`400` for other fields; `404` for a run that is not the archive's, is still printing, or is on a printer outside your access).
- `latest_run_id` on an archive is its latest run by start, a print running now included: the one its per-print fields show.
- `queue_item_id` on a run (in `GET /print-log/` and `GET /archives/{id}/runs`) is the queue job that started it, so an app that queued a job can find its prints, reprints included. `null` for a print that did not come from the queue.

**Deprecated fields.** On an archive, `status`, `started_at`, `completed_at`, `failure_reason`, `user_verdict`, `user_verdict_source`, `user_verdict_at`, `printer_id`, `plate_id`, `timelapse_path`, `actual_time_seconds`, `time_estimate_seconds` (the estimate for the plate it printed, which `time_accuracy` compares with; `print_time_seconds` adds every plate up) and `time_accuracy` describe its latest run, `energy_kwh`, `energy_cost` and `wear_cost` its first, and `photos` holds every run's finish photos together with the ones uploaded by hand. They are flagged `deprecated` in the OpenAPI schema and stay for one more release. Read them from the runs instead.

**Printer access.** A user limited to some printers sees an archive when it, or any of its runs, is on one of their printers, and then only their runs of it. When the archive's latest run is on a printer outside their access, the per-print fields show their own latest run instead. On an archive that also printed on printers outside their access, `energy_kwh`, `energy_cost` and `wear_cost` are those of the run shown to them, and the time-accuracy fields are empty. The run list and counts include only their runs, and the video and finish photos of prints on other printers are left out (`404` on their routes). Changes to the whole archive (delete, its video, its source, F3D and project page, and in `PATCH` anything but `notes`, `tags`, `is_favorite`, `project_id` or a `run_id` outcome) answer `403` while it also printed on printers outside their access.

### List Archives

```http
GET /archives
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `printer_id` | int | Archives with any run on this printer (none for a printer outside your access); their run counts are of the runs on it. `GET /archives/search` takes it the same way |
| `project_id` | int | Filter by project |
| `date_from` | date | From this day (YYYY-MM-DD) |
| `date_to` | date | To this day, inclusive (YYYY-MM-DD) |
| `tz` | string | IANA time zone the dates are calendar days in (e.g. `Europe/Berlin`); Bambuddy's own `TZ` when omitted or not a zone |
| `limit` | int | Max results (default: 50) |
| `offset` | int | Pagination offset |

For text search use `GET /archives/search?q=...` (at least 2 characters; also takes `printer_id`, `project_id`, `status`, `limit` and `offset`).

**Response:** a list of archives, newest first.
```json
[
  {
    "id": 1,
    "print_name": "Benchy",
    "filename": "benchy.3mf",
    "printer_id": 1,
    "status": "completed",
    "created_at": "2024-01-15T14:30:00",
    "started_at": "2024-01-15T12:15:00",
    "completed_at": "2024-01-15T14:30:00",
    "print_time_seconds": 8100,
    "filament_used_grams": 45.2,
    "filament_type": "PLA"
  }
]
```

`status` is one of `completed`, `failed`, `aborted`, `cancelled` or `printing`.

`started_at` is when the print started, as Bambuddy saw it start, not when the archive was written: that waits for the 3MF download. `created_at` is when the archive was written. `started_at` and `completed_at` belong to the latest run (`latest_run_id`); each run has its own.

### Get Archive

```http
GET /archives/{id}
```

The id of an archive merged into another (see [Merge Duplicate Archives](#merge-duplicate-archives)) returns the archive it went into.

### Find Archive Videos

```http
GET /archives/{id}/printer-media
```

Returns an attached timelapse, matching printer-side timelapse, and IP-camera chunks whose timestamps overlap the print window. Directory inspection is read-only; no printer file is downloaded until a separate download request is made. Callers without `printers:files` still receive an attached local timelapse, plus a `printer_files_forbidden` warning, while printer discovery is skipped.

A printer-side timelapse is only looked for when nothing is attached to the archive yet, so `local_timelapse` and a `"kind": "timelapse"` entry in `remote_files` do not appear together. When a copy is attached, `local_timelapse` is `{"name": ..., "size": ...}`; otherwise it is `null`.

```json
{
  "archive_id": 42,
  "printer_id": 1,
  "local_timelapse": null,
  "remote_files": [
    {
      "name": "video_2026-08-12_14-38-46.mp4",
      "path": "/timelapse/video_2026-08-12_14-38-46.mp4",
      "size": 773468,
      "mtime": "2026-08-12T14:40:12",
      "kind": "timelapse"
    }
  ],
  "warnings": []
}
```

`warnings` distinguishes the reasons a listing came back short, so a caller can tell an unreachable printer from one that simply has no footage:

| Warning | Meaning |
|---------|---------|
| `printer_files_forbidden` | The caller lacks `printers:files`, so only the attached copy was considered |
| `printer_missing` | The archive names a printer that no longer exists |
| `timelapse_unavailable` | No timelapse directory could be read — the printer is off, unreachable, or in the FTPS handshake cool-off |
| `ipcam_unavailable` | `/ipcam` could not be read, for the same set of reasons |

An archive with no printer or no recorded start time returns empty lists and no warning, because there is nothing to look for rather than something that failed.

**Permissions:** `archives:read_all` or ownership through `archives:read_own`; `printers:files` is additionally required for the printer-side portion of the response

### Download an Attached Timelapse

```http
POST /archives/{id}/media-download-token
```

Mints a single-use token bound to this archive's attached timelapse and returns it with the file's name:

```json
{
  "token": "0e2a...",
  "filename": "video_2026-08-12_14-38-46.mp4"
}
```

Then fetch the file itself, which needs no other credential:

```http
GET /archives/{id}/media/dl/{token}/{filename}
```

The token expires after five minutes and is consumed on first use. Because a browser reaches this URL through a download click and saves whatever comes back, a spent token, a missing attachment, or a file gone from disk answers with a short text file explaining the failure rather than a JSON error body.

**Permissions:** `archives:read_all` or ownership through `archives:read_own`. Printer access is not required, and neither is `camera:view` — the attached copy is an archive asset. `404` if this archive has no attached timelapse.

Printer-side files found by the endpoint above are fetched through the printer download job endpoints instead, which require `printers:files`.

### Update Archive

```http
PATCH /archives/{id}
```

**Request:**
```json
{
  "print_name": "Updated Name",
  "notes": "Great print",
  "tags": "functional,gift",
  "filament_used_grams": 46.16
}
```

`filament_used_grams` is accepted between 0 and 100000 and is written to the archive's most recent run as well, so the filament totals on the Projects page and in the Prometheus metrics — which sum the runs, not the archives — agree with the card. A run that measured its own weight through spool tracking keeps that measurement; only a run with no figure, or one that inherited the archive's, is updated. Nothing is deducted from Spoolman or from internal inventory. It exists for a print that archived without its 3MF, where nothing else can supply a figure: the figure is read out of the 3MF when the print is archived, and such an archive has no file to read. Changing the figure, or setting `cost`, needs `archives:update_all`; with `archives:update_own` the figure can only be filled in on your archive without its 3MF while it has none (`403` otherwise).

`status` accepts `completed`, `failed`, `aborted` or `cancelled` (`422` for anything else) and is written to the most recent run as well. `failed` and `aborted` count as failures in the statistics, `cancelled` as stopped.

`cost` accepts 0 to 1000000 (`422` otherwise). A completed most recent run that had the archive's cost (or none) gets the new cost too, so the statistics and project totals agree with the card; a run priced from its own spools, and a failed or cancelled one, keep theirs. **Recalculate costs** (`POST /archives/recalculate-costs`) updates such a run the same way.

While the archive is being reprinted (`status` is `printing`), its most recent run is the previous print's: an edit then changes the archive only, and none of the fields above reach that run.

### Delete Archive

```http
DELETE /archives/{id}
```

### Download 3MF

```http
GET /archives/{id}/download
```

Returns the 3MF file as a download. Add `?inline=true` to open it instead of saving it.

### Attach a Source 3MF by Name

```http
POST /archives/upload-source?print_name=Benchy
```

For slicer post-processing scripts: attaches the project 3MF (the unsliced
source) to the most recent archive matching the name, replacing a source it
already had: an exact print name first, then a file name starting with it, then
a print name containing it. Send the file as multipart `file`; it must be a `.3mf`. Without
`print_name` the file name is used, with a trailing `_source` dropped
(`Benchy_source.3mf` → `Benchy`). Only archives on printers you may use are
matched.

```bash
curl -H "X-API-Key: your-key" -F "file=@Benchy_source.3mf" \
  "http://localhost:8000/api/v1/archives/upload-source?print_name=Benchy"
```

**Response:** `{"status": "uploaded", "archive_id": 123, "archive_name": "Benchy", "source_3mf_path": "...", "filename": "Benchy_source.3mf"}`

**Errors:** `400` not a 3MF · `404` no archive matches the name

**Permission:** `archives:update_all`

### Merge Duplicate Archives

```http
GET /archives/merge-count
GET /archives/merge-preview
POST /archives/merge
```

Archives holding the same file (same content), owned by the same user and in the same project merge into the oldest of them, which takes in their runs, photos, videos and files; the others are hidden. `GET /archives/{id}` of a merged id returns the archive it went into, and a queued print of one prints it; the other per-archive routes answer `404` for a merged id. See [Merging duplicates](../features/archiving.md#merging-duplicates).

`GET /archives/merge-preview` lists the groups:

```json
{"groups": [{"survivor": {"id": 12, "print_name": "Planter", "filename": "Planter.3mf", "created_at": "2026-09-01T09:00:00", "run_count": 2},
             "merged": [{"id": 31, "print_name": "Planter", "filename": "Planter.3mf", "created_at": "2026-10-02T10:00:00", "run_count": 1}],
             "skipped": null}]}
```

`skipped` is `busy` (an archive of the group is printing, queued, being dispatched, tracked by Spoolman, sliced or edited, or finished printing in the last 30 minutes) or `conflicting_files` (different source 3MF / F3D files, or a hand-attached video beside another), else `null`.

`GET /archives/merge-count` returns `{"groups": 3}`: how many groups there are, whether or not one can merge now. It is cheap (it reads no files), for offering the merge.

`POST /archives/merge` with `{"survivor_ids": [12, ...]}` merges each listed group as it stands at that moment and returns `{"merged": [{"survivor_id": 12, "merged_ids": [31]}], "skipped": [{"survivor_id": 40, "reason": "busy"}]}`. A reason can also be `failed` (that group was rolled back; the others still merged) or `not_a_group`.

**Permission:** `archives:update_all` and `archives:delete_all`. A user limited to some printers only sees and merges archives every print of which ran on their printers.

### Export Archives

```http
GET /archives/export
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `format` | string | csv or xlsx |
| `printer_id` | int | Filter by printer |
| `project_id` | int | Filter by project |
| `status` | string | `completed`, `failed`, `aborted`, `cancelled` or `printing`; several comma-separated (`failed,aborted`) |
| `date_from` | string | From this date (YYYY-MM-DD) or date and time (ISO) |
| `date_to` | string | To this date, inclusive (YYYY-MM-DD), or date and time (ISO) |
| `tz` | string | IANA time zone a plain date is a calendar day in; Bambuddy's own `TZ` when omitted or not a zone. A date and time without an offset is UTC |
| `search` | string | Search query |
| `fields` | string | Comma-separated columns to include, from the columns below (`400` for any other) |

One row per print: the archive's file columns (`id`, `print_name`, `filename`, `project_name`, `tags`, `notes`, the slicer settings, `created_at`) repeated on each, then that print's own `run_id`, `status`, `printer_id`, `printer_name`, `plate_id`, `started_at`, `completed_at`, `duration_seconds`, `filament_type`, `filament_used_grams`, `cost`, `energy_kwh`, `energy_cost`, `wear_cost`, `failure_reason`, `user_verdict` and `quantity`. An archive printed before prints were logged as runs is one row of its own fields, with no `run_id`.

`printer_id`, `status`, `date_from` and `date_to` pick prints (the dates by when the print started; an archive without runs by when it was created). `project_id` and `search` pick archives. A user limited to some printers gets only the prints on theirs; a file they see whose every print ran elsewhere is one row with empty print columns.

---

## :material-folder-multiple: Projects

### List Projects

```http
GET /projects
```

### Get Project

```http
GET /projects/{id}
```

### Create Project

```http
POST /projects
```

**Request:**
```json
{
  "name": "Voron Build",
  "description": "Building a Voron 2.4",
  "color": "#4caf50",
  "target_count": 100
}
```

### Update Project

```http
PATCH /projects/{id}
```

### Delete Project

```http
DELETE /projects/{id}
```

---

## :material-printer-3d-nozzle: Print Queue

### Get Queue

```http
GET /queue
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `printer_id` | int | Filter by printer |
| `status` | string | pending, printing, completed |

### Get To Do List

```http
GET /queue/todo
```

Everything the pending queue waits on, grouped by printer. It needs the same permissions as `GET /queue` and applies the same filters: you see only your jobs (without read-all) and only printers in your printer scope. A printer entry is returned only while a job you can see could go to that printer. A job queued for a printer model counts only for the printers its creator may use. Nothing is written.

**Response:**
```json
{
  "count": 3,
  "groups": [
    {
      "printer_id": 1,
      "printer_name": "P1S-1",
      "target_model": null,
      "printer_model": "P1S",
      "entries": [
        {
          "kind": "plate_clear",
          "jobs": [{"id": 12, "name": "Bracket", "can_start": false}],
          "filaments": [],
          "printers": [],
          "detail": null,
          "plate_capacity": null
        },
        {
          "kind": "load_filament",
          "jobs": [{"id": 14, "name": "Lid", "can_start": false}],
          "filaments": [
            {
              "type": "PLA", "color": "#8B5A2B", "color_name": "Earth Brown", "no_stock": false, "nozzle": null,
              "short": false, "short_trays": [], "required_grams": null
            }
          ],
          "printers": [],
          "detail": null,
          "plate_capacity": null
        }
      ]
    },
    {
      "printer_id": null,
      "printer_name": "P2S",
      "target_model": "P2S",
      "printer_model": "P2S",
      "entries": [
        {
          "kind": "start_staged",
          "jobs": [{"id": 15, "name": "Case", "can_start": true}],
          "filaments": [],
          "printers": [],
          "detail": null,
          "plate_capacity": null
        }
      ]
    }
  ]
}
```

| Field | Description |
|-------|-------------|
| `count` | Number of entries over all groups |
| `groups[].printer_id` | The printer, or `null` for the group of a printer model (jobs queued as "Any &lt;model&gt;") |
| `groups[].printer_name` | The printer name, or the model for a model group |
| `groups[].target_model` | The model of a model group, else `null` |
| `groups[].printer_model` | The printer's model, or the target model for a model group. It names the slots, for example the external inputs of a rack printer |
| `entries[].kind` | `plate_clear`, `plate_changer_empty`, `sensor_interlock`, `power_on_failed`, `load_filament` or `start_staged`. Entries come in this order |
| `entries[].jobs` | The waiting jobs: `id`, `name`, and `can_start` (true only for a staged job you may start now) |
| `entries[].filaments` | `load_filament` only: the filaments to load, with `type`, `color` (`#RRGGBB` or empty), `color_name`, `no_stock` (no spool in the inventory has any left), `nozzle` (`0` right, `1` left on a dual-nozzle job, else `null`), and for a spool that holds too little `short: true`, `short_trays` (`ams_id`, `tray_id`, `remaining_grams` or `null`; empty when several printers are listed) and `required_grams`. Empty for other kinds |
| `entries[].printers` | `load_filament` in a model group only: the printers (`id`, `name`) where loading the filaments lets the job start. Empty otherwise |
| `entries[].detail` | `sensor_interlock`: the sensor name. Otherwise `null` |
| `entries[].plate_capacity` | `plate_changer_empty`: the count **Refilled / Emptied** resets the plate changer to. Otherwise `null` |

Groups are ordered by the queue position of their first job.

### Add to Queue

```http
POST /queue
```

**Request:**
```json
{
  "archive_id": 123,
  "printer_id": 1,
  "scheduled_time": "2024-01-15T18:00:00Z"
}
```

#### Clearing the plate

A file or job can clear its own plate: after a successful print the queue does not wait for a plate confirmation. See [Files and Jobs That Clear Their Own Plate](../features/print-queue.md#files-and-jobs-that-clear-their-own-plate).

| Where | Field | Notes |
|-------|-------|-------|
| `POST /queue` | `clears_plate` (bool, optional) | Leave it out to take the library file's value; for a job that may run on any printer of a model, the value shared by all its alternatives; else the archive's; else `false`. An explicit value always wins and applies to every alternative |
| `POST /queue`, `variants[]` | `clears_plate` (bool, optional) | Per alternative; leave it out to take that alternative's file value. The alternative that prints decides |
| `POST /queue` | `bed_levelling`, `flow_cali`, `nozzle_offset_cali` (`off`/`on`/`auto`), `vibration_cali`, `layer_inspect`, `timelapse` (bool), all optional | Leave one out to take its default from **Settings > Print Queue**; a value you send, `false` included, is used as sent |
| `PATCH /queue/{id}` and `PATCH /queue/bulk` | `clears_plate` (bool, optional) | Sets it for the job(s) and all their alternatives |
| Queue item response | `clears_plate` (bool) | |
| `GET /library/files`, `GET /library/files/{id}` | `clears_plate` (bool) | |
| `PUT /library/files/{id}` | `clears_plate` (bool, optional) | |
| `POST /library/files` and the ZIP extract | `clears_plate=true` (query parameter) | Marks every uploaded file. Default `false` |
| Archive response | `clears_plate` (bool) | Copied from the job when it starts, so a reprint inherits it |

**Permission:** switching `clears_plate` on, in any of these requests, needs `printers:clear_plate`; without it the request returns `403` and nothing is written. An API key needs the same access as for [Clear Plate](#clear-plate). `false`, a left-out value and a value the job or file already has need nothing.

The queue skips the plate confirmation only for a `completed` print of a flagged job on a printer whose plate-clear setting follows the global **Require plate-clear confirmation**. A printer whose own setting is *On* still waits, and failed or cancelled prints are unchanged.

### Remove from Queue

```http
DELETE /queue/{id}
```

### Reorder Queue

```http
POST /queue/reorder
```

**Request:**
```json
{
  "items": [
    {"id": 3, "position": 1},
    {"id": 1, "position": 2}
  ]
}
```

Only pending items move. Positions must be unique.

### List Batches

```http
GET /queue/batches
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | `active`, `completed`, or `cancelled` |

Batches with neither queue items nor per-plate targets are omitted &mdash; see
[Batch Orders](../features/print-queue.md#batch-orders). Fetching one by id
(`GET /queue/batches/{batch_id}`) returns it regardless.

### Create Batch or Order

```http
POST /queue/batches
```

Without `plates` this creates a plain grouping: pass `item_ids` to group existing
pending items, or omit them and pass the returned `id` as `batch_id` on later
`POST /queue` calls. With `plates` it becomes an **order** that records how many
runs of each plate are wanted, so a failed run still counts as owed.

**Request:**
```json
{
  "name": "Bracket run",
  "library_file_id": 42,
  "plates": [
    { "plate_id": 1, "quantity_target": 1 },
    { "plate_id": 2, "quantity_target": 2 },
    { "plate_id": 3, "quantity_target": 3 }
  ],
  "due_date": "2026-09-01T12:00:00Z",
  "notes": "Rush job"
}
```

`plate_id` is `null` for a single-plate file. A `quantity_target` of `0` is
allowed &mdash; a plate that is not required yet keeps its row so the target can
be raised later &mdash; but an order in which every target is `0` is rejected.

### Update an Order

```http
PATCH /queue/batches/{batch_id}
```

Every field is optional. Supplying `plates` **replaces** the whole target set, so
a plate left out of the list has its target row removed. Lowering a target below
what has already been dispatched is allowed and simply leaves nothing owed;
queued items are never cancelled implicitly.

**Request:**
```json
{
  "name": "Bracket run (revised)",
  "plates": [{ "plate_id": 1, "quantity_target": 5 }]
}
```

To clear the project, due date or notes, send `null` for `project_id`,
`due_date` or `notes` respectively. For example, `{"due_date": null}`
removes the deadline and keeps the current project and notes.

### Dispatch Remaining Runs

```http
POST /queue/batches/{batch_id}/dispatch
```

Creates queue items for the runs the order still owes. Each is copied from the
most recent item for that plate, inheriting its printer or model target, AMS
mapping, filament overrides and print options, and is appended to the end of the
relevant printer's queue.

**Request:**
```json
{
  "plate_id": 2,
  "only_plate": true,
  "limit": 3
}
```

| Field | Type | Description |
|-------|------|-------------|
| `plate_id` | int \| null | Which plate to dispatch. Only read when `only_plate` is true |
| `only_plate` | bool | Restrict to the single plate named above. Default `false` &mdash; every plate with work outstanding |
| `limit` | int | Cap on items created across all plates. Omit to queue everything owed |

Returns `400` when a plate owes runs but has never been queued, since there is no
existing item to copy settings from, and when the batch has been cancelled.

### Ungroup a Batch

```http
POST /queue/batches/{batch_id}/ungroup
```

Clears `batch_id` from every member the caller owns. The batch row is deleted
once no members remain.

### Cancel a Batch

```http
DELETE /queue/batches/{batch_id}
```

Cancels the batch's pending items and marks the batch cancelled. Items that have
already run are untouched.

### List Inventory Filaments

```http
GET /printers/inventory-filaments
```

The stock of the inventory, per filament type and color: the built-in inventory, or your Spoolman spools in Spoolman mode. It works whatever the **Show inventory colours** setting says, so external tools can use it to check the stock. Only the print dialog needs the setting. The print dialog uses it for the [filament override](../features/print-queue.md#two-groups).

**Permission:** `queue:create` and `inventory:read`. An API key needs **Queue** and **Read Status**.

**Response:**
```json
{
  "inventory_available": true,
  "filaments": [
    {
      "type": "PLA",
      "color": "#7D6556",
      "tray_info_idx": "",
      "subtype": "Basic",
      "color_name": "Earth Brown",
      "rgba": "7D6556FF",
      "extra_colors": null,
      "effect_type": null,
      "spool_count": 2,
      "remaining_grams": 1380.0
    }
  ]
}
```

| Field | Description |
|-------|-------------|
| `inventory_available` | `false` when Spoolman can't be reached. The list is then empty |
| `type`, `color` | Filament type and color (`#RRGGBB`) |
| `tray_info_idx` | The filament variant (e.g. `GFA01`). Empty unless two variants of one color are in stock |
| `spool_count`, `remaining_grams` | Active spools with filament left, and the filament they hold. `0` means none left |

Entries with no spool left come last. The response holds no spool ids, prices or locations.

---

## :material-fire: AMS Drying

### Get an AMS Drying Plan

```http
GET /printers/{id}/ams/{ams_id}/drying-plan
```

What one AMS dryer should dry at, with each spool's setting and the spool that limits it: the same plan [auto-drying](../features/ams.md#drying-settings-per-spool) starts its cycles from.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `printing` | bool | The values for drying while printing. Left out, it follows whether the printer is printing now |

**Response:**
```json
{
  "printer_id": 1,
  "ams_id": 32,
  "dryer": "n10a",
  "printing": false,
  "dryer_slots": [5, 7],
  "temp": 55,
  "hours": 12,
  "filament": "PLA",
  "inlet_safe_temp": 55,
  "pull_out_slots": [],
  "limiting_slots": [7],
  "longest_slots": [5, 7],
  "trays": [
    {
      "slot": 5,
      "material": "PETG",
      "filament_id": "GFG00",
      "name": "Bambu PETG Basic",
      "filament": "PETG",
      "source": "studio",
      "temp": 65,
      "hours": 12,
      "fully_dryable": true,
      "heat_distortion_temp": 70,
      "opted_out": false,
      "limiting": false,
      "longest": true
    }
  ]
}
```

| Field | Description |
|-------|-------------|
| `dryer` | The AMS type: `n3f` AMS 2 Pro, `n3s` AMS-HT, `n10a` AMS 3H, `n11a` AMS 3P |
| `dryer_slots` | The slots (0-based) the dryer heats. `null` when it heats the whole unit, empty while an AMS 3H hasn't reported its dryer |
| `temp`, `hours` | Bambu Studio's recommendation for the spools in the dryer: the lowest temperature, the longest time. `null` when no spool has settings |
| `filament` | The material the start command names: the limiting spool's |
| `inlet_safe_temp` | The highest temperature at which no spool has to be pulled out of the inlet: `temp` held to the lowest heat distortion temperature of the spools with a Studio profile. Auto-drying dries at this one |
| `pull_out_slots` | The slots whose filament end Bambu Studio asks to pull out of the inlet before drying at `temp`. Empty when `inlet_safe_temp` equals `temp` |
| `limiting_slots`, `longest_slots` | The slots whose spool set `temp` and `hours` |
| `trays[].source` | Where the spool's setting came from: `studio` (Bambu Studio's profile for `filament_id`), `tag` (its RFID tag), `material` (the drying presets), or `null` (none, an empty slot, or `opted_out`) |
| `trays[].fully_dryable` | Whether Bambu Studio says this AMS type dries the filament completely; `null` when the source doesn't say |
| `trays[].heat_distortion_temp` | Bambu Studio's for this AMS type; `null` without a Studio profile |

**Errors:**

- `404` - Printer or AMS unit not found
- `400` - The AMS unit can't dry
- `401` / `403` - Not logged in / no `printers:read` (with authentication on)

**Permission:** `printers:read`

---

## :material-calendar-clock: Scheduled Drying Sessions

### Get Scheduled Drying Sessions

```http
GET /scheduled-dryings
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `printer_id` | int | Filter by printer |

Returns sessions that are `pending`, `running`, or `failed`, earliest start time first, with sessions that have no start time ahead of the rest. Completed and cancelled sessions are not returned.

**Permission:** `printers:read`

### Create Scheduled Drying Session

```http
POST /scheduled-dryings
```

**Request:**
```json
{
  "printer_id": 1,
  "ams_id": 2,
  "temp": 45,
  "duration_hours": 12,
  "filament": "PLA",
  "rotate_tray": true,
  "start_after": "2026-07-26T18:00:00Z"
}
```

`start_after` is the earliest start, and it is optional: omit it (or send `null`) and the session runs as soon as the printer is idle and the AMS is ready. The drying popover has no equivalent — its **Now** option starts drying immediately through `POST /printers/{id}/drying/start` instead — so this is an API-only way to say "next time the printer is free".

**Permission:** `printers:control`

### Cancel or Dismiss Scheduled Drying Session

```http
DELETE /scheduled-dryings/{id}
```

Cancels a `pending` or `running` session and responds with `{"status": "cancelled"}`. A running session is also sent a stop command. On a `failed` session the record is deleted instead, and the response is `{"status": "dismissed"}`.

**Permission:** `printers:control`

---

## :material-cube-scan: Spool Inventory

### List Spools

```http
GET /inventory/spools
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `include_archived` | bool | Include archived spools (default `false`) |
| `location_id` | int | Only spools in this storage location. Repeat it for several: `?location_id=4&location_id=5` |
| `no_location` | bool | Only spools without a storage location. With `location_id`, spools in those locations or without one |
| `include_children` | bool | With `location_id`, also the spools in every location inside those (default `false`) |

An unknown `location_id` returns an empty list. The same parameters work on `GET /spoolman/inventory/spools` in Spoolman mode.

### Get Spool

```http
GET /inventory/spools/{id}
```

### Find Spool by Tag

Look up a single spool by its NFC tag identifiers without listing the whole inventory. This is intended for NFC inventory integrations that scan a Bambu Lab spool tag and need to check whether it already exists before creating or updating it.

```http
GET /inventory/spools/by-tag
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `tray_uuid` | string | Bambu Lab spool UUID from the tag — the same value the AMS reports over MQTT |
| `tag_uid` | string | RFID tag UID |
| `include_archived` | bool | Include archived spools (default `false`) |

At least one of `tray_uuid` or `tag_uid` must be supplied. Values are normalised (case-insensitive, non-hex separators ignored). `tray_uuid` is matched first and `tag_uid` is used as a fallback. Returns the single matching spool.

**Response:**
```json
{
  "id": 42,
  "material": "PLA",
  "brand": "Bambu",
  "color_name": "Red",
  "tray_uuid": "AABBCCDDEEFF0011AABBCCDDEEFF0011",
  "tag_uid": "04A1B2C3"
}
```

**Errors:**

- `400` - Neither `tray_uuid` nor `tag_uid` was provided
- `404` - No matching spool found

!!! note "Required scope"
    This endpoint accepts **inventory read** *or* **inventory update** access — for API keys, either the **Read Status** scope *or* the **Manage Inventory** scope. This lets a key that can already create, update, and delete spools look one up to dedupe an NFC scan. (Listing spools and fetching a spool by id still require **Read Status**.)

### Assign a Held Spool to the Slot Loaded Next

A SpoolBuddy device that has just identified a spool can ask Bambuddy to assign it to the AMS slot it goes into, so nobody picks the slot on a screen. The spool is assigned when exactly one empty slot of the printer is loaded within the window. In Spoolman mode `spool_id` is the Spoolman spool's id.

```http
POST /spoolbuddy/devices/{device_id}/pending-load
```

**Request Body:**
```json
{
  "spool_id": 42,
  "printer_id": 1,
  "timeout_s": 60
}
```

`timeout_s` is 10 to 600 seconds, 60 by default.

**Response:**
```json
{
  "device_id": "spoolbuddy-1",
  "state": "pending",
  "spool_id": 42,
  "printer_id": 1,
  "expires_in_s": 60,
  "ams_id": null,
  "tray_id": null,
  "configured": null,
  "printer_offline": null,
  "reason": null
}
```

How the slot is found:

- When the request arrives, Bambuddy notes which slots of the printer are empty. Only those, or slots that empty afterwards (a spool swapped in the same slot), can take the spool. A slot that held a spool all along doesn't count.
- A slot is loaded when the AMS reports a spool in it. Bambuddy then waits until the slot has fed the spool, up to 30 seconds, and reads it again.
- A slot that reports an RFID tag is left to Bambuddy's RFID matching. On a printer that is printing, a slot that already has a spool assigned is not replaced. An AMS that is drying doesn't feed the spool, so the request ends without an assignment when its window runs out.
- If two slots are loaded, nothing is assigned. If none is, the request expires.
- Once a loaded slot has passed these checks, the assignment always finishes: cancelling the request, a new request from the device, or another slot loading no longer stops it.
- The assignment is the same as **Assign to AMS**: the spool leaves any other slot, and the slot gets the spool's own filament settings and K-profile.

Each device has at most one request, and a new one replaces it (one already being assigned still finishes). Each printer has at most one: a request from another device for the same printer gets `409`. Requests are kept in memory, so a restart of Bambuddy clears them.

```http
GET /spoolbuddy/devices/{device_id}/pending-load
DELETE /spoolbuddy/devices/{device_id}/pending-load
```

`GET` returns the request in the same form, and `DELETE` cancels it; one whose spool is already being assigned is returned still `pending`, and ends `assigned`. `state` is `pending` (with the `ams_id` and `tray_id` of a slot that is loading and settling, once one is), `assigned` (with `ams_id`, `tray_id`, and `configured` and `printer_offline` as Assign to AMS returns them: whether the slot's settings reached the printer, and whether they are sent once a printer that is off is back), `expired`, `cancelled` or `failed` (with a `reason`). A finished request is kept for five minutes; after that, or when there is none, `state` is `expired`. When a spool is assigned, the `spool_auto_assigned` websocket event carries the `device_id` and `"source": "pending_load"`.

**Errors:**

- `400` - The spool is archived
- `404` - The device isn't registered, or the spool or printer doesn't exist
- `409` - Another device already has a request for this printer
- `422` - `timeout_s` is outside 10 to 600

!!! note "Required scope"
    Making or cancelling a request needs **inventory update** access (for API keys, the **Manage Inventory** scope), as assigning a spool does; reading one needs **inventory read**.

### Nozzle Range of a Preset

The nozzle temperature range a slicer preset carries, resolved for the caller. The spool dialog uses it to fill in a new spool's **Nozzle temperature**. Nothing is stored.

```http
GET /inventory/preset-nozzle-range
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `slicer_filament` | string | The spool's slicer preset: a local preset id (`12`), a custom Bambu Cloud preset (`PFUS…`, `PFCN…`) or a Bambu filament (`GFA00`, `GFSA00_07`) |

**Response:**
```json
{
  "nozzle_temp_min": 190,
  "nozzle_temp_max": 240,
  "source": "system"
}
```

`source` is `local`, `cloud` (a custom Bambu Cloud preset) or `system` (a Bambu filament). All three are `null` when the preset is unknown, states no range, or could not be looked up (a Bambu Cloud preset needs the caller's own Bambu Cloud sign-in, or the API key owner's, and for a key only if it has **Allow cloud access**); this is not an error. A missing or empty `slicer_filament` is a `422`.

!!! note "Required scope"
    Needs inventory read access — for API keys, the **Read Status** scope.

### Print Labels on a Label Printer

Print spool labels on the configured network label printer ([Label printer](../features/inventory.md#label-printer)).

```http
POST /inventory/labels/print
POST /spoolman/labels/print
```

The body is the label request without `format`, `dpi` and `starting_position`.

```json
{
  "template": "roll",
  "roll": { "tape": "50", "length_mm": 40 },
  "fields": ["brand", "material"],
  "spool_ids": [12, 13]
}
```

| Field | Description |
|-------|-------------|
| `template` | `roll` for Brother QL or `ipp` for an IPP queue |
| `ipp_size` | Required for IPP only. Width and height in millimetres, such as `50x30`. Must match the configured size. Omit `roll` for IPP |
| `roll.tape` | Tape width in mm as text: `12`, `29`, `38`, `50`, `54` or `62`. Must equal the tape in the settings |
| `roll.length_mm` | 20 to 200 |
| `fields` | The lines to print, as for the label download. Optional |
| `spool_ids` | 1 to 100 spool ids |

For example, to print two spool labels on the configured IPP queue, send this body to the same endpoint. The server gets the printer URI from settings.

```json
{ "template": "ipp", "ipp_size": "50x30", "spool_ids": [17, 18] }
```

The request is checked, the labels are queued, and the answer comes at once. Printing continues on the server.

**Response:** `202 Accepted`

```json
{ "job_id": "9f1c0b6e2d4a4f0f8a7e6f3b2c1d0e9a", "total": 2 }
```

**Errors:**

- `400` - No label printer is set up, or the template or size differs from the printer settings
- `404` - A spool does not exist
- `422` - Invalid body, more than 100 labels, or more than 4000 mm of tape in total
- `503` - 20 jobs already wait for the printer, or too many jobs are unfinished. Try again once some have printed

**Permission:** `inventory:update` (for API keys, the **Manage Inventory** scope). Downloading labels stays at `inventory:read`: each print uses tape.

**Project labels** print the same way through `POST /projects/labels/print`. The body is the [project label](../features/projects.md#project-labels) request without `format`, `dpi` and `starting_position`, with 1 to 100 `items`. Use the same `template` and `ipp_size` or `roll` fields as for spool labels. It needs `projects:update`; downloading project labels stays at `projects:read`. A project that doesn't exist answers `404`.

### Get a Label Print Job

```http
GET /labels/print-jobs/{job_id}
```

```json
{ "job_id": "9f1c0b6e2d4a4f0f8a7e6f3b2c1d0e9a", "state": "printing", "printed": 0, "total": 2, "error": null }
```

| `state` | Meaning |
|---------|---------|
| `queued` | Waiting for earlier jobs on the same printer. Jobs for one printer run one at a time |
| `printing` | Being sent to the printer |
| `done` | The printer confirmed all labels. `printed` equals `total` |
| `failed` | `error` says why, for example `Label printer reports: cover open`. It does not name the printer's address |

Poll about once a second until `done` or `failed`.

**Errors:**

- `404` - Unknown or expired job id. Jobs are kept in memory for 15 minutes after they finish, up to 200 jobs, and are lost when Bambuddy restarts

**Permission:** `inventory:read` or `projects:read`. The job only says how many labels are out, not what is on them, so spool and project label prints use the same route.

### Check IPP media

```http
POST /settings/label-printer/ipp-media
```

Requires `settings:update`. Send the queue URI to check PDF support and read fixed sizes without printing.

```json
{ "ipp_uri": "ipp://printserver.local:631/printers/labels" }
```

An example response follows.

```json
{ "sizes": ["50x30", "40x30"] }
```

Save `label_printer_type` as `ipp`, `label_printer_ipp_uri` as the URI and `label_printer_ipp_size` as one of the returned values.

### Test the Label Printer

```http
POST /settings/label-printer/test
```

Prints a small test label and waits for the printer. The body is optional. Give any of `type`, `host`, `model` and `tape` to test values you have not saved. Missing ones come from the saved settings.

```json
{ "type": "brother_ql", "host": "192.168.1.50", "model": "QL-820NWB", "tape": "50" }
```

**Response:**

```json
{ "status": { "media_width_mm": 50, "media_type": "continuous", "errors": [], "status_type": "reply", "phase": "waiting" } }
```

For IPP, use `type` set to `ipp` with `ipp_uri` and `ipp_size`. The response has `status` set to `null` after the queue confirms completion. Brother printers that send no status also return `null`.

**Errors:**

- `400` - No label printer is set up
- `409` - The tape in the printer is not the tape in the settings
- `422` - Invalid address, type, model or tape. The address must be a LAN address
- `502` - The printer is not reachable (the error names the address here) or reports a fault
- `503` - The printer is busy
- `504` - The printer did not confirm the label

**Permission:** `settings:update`

---

## :material-chart-line: Statistics

### Get Statistics

```http
GET /archives/stats
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `date_from` | date | Period start, `YYYY-MM-DD` (inclusive) |
| `date_to` | date | Period end, `YYYY-MM-DD` (inclusive) |
| `tz` | string | IANA time zone the dates are calendar days in (e.g. `Europe/Berlin`); Bambuddy's own `TZ` when omitted or not a zone |
| `created_by_id` | int | Only prints by this user (`-1`: prints with no user) |

**Response (excerpt):**
```json
{
  "total_prints": 1234,
  "successful_prints": 1100,
  "failed_prints": 100,
  "cancelled_prints": 34,
  "total_print_time_hours": 1000.5,
  "total_filament_grams": 15000.5,
  "total_cost": 350.0,
  "total_energy_kwh": 120.4,
  "total_energy_cost": 36.1,
  "prints_by_filament_type": {"PLA": 900, "PETG": 334},
  "prints_by_printer": {"1": 800, "2": 434}
}
```

### Export Statistics

```http
GET /archives/stats/export?format=csv
```

| Parameter | Type | Description |
|-----------|------|-------------|
| `format` | string | `csv` (default) or `xlsx` |
| `days` | int | How many days back (default 30) |
| `printer_id` | int | Filter by printer |
| `project_id` | int | Filter by project |
| `created_by_id` | int | Only prints by this user (`-1`: prints with no user) |

---

## :material-camera: Camera

An `<img>` or `<video>` tag cannot send an `Authorization` header, so the stream
and snapshot endpoints also accept a token in the query string. Pass either a
60-minute browser token (`POST /printers/camera/stream-token`) or a long-lived
camera token — see [Long-Lived Camera Tokens](../features/camera.md#long-lived-camera-tokens).

A user with `camera:view_own` instead of `camera:view` can mint the browser
token too, but the stream, snapshot, status and stop endpoints then answer only
while the printer runs a print from a queue job of theirs (see
[Watching Only Your Own Prints](../features/authentication.md#watching-only-your-own-prints)),
and `403` otherwise: the token is still good. The stream ends when that print
ends or another one starts.

### Camera Access

```http
GET /printers/{id}/camera/access
```

Whether you may open the printer's camera now: `{"allowed": true}` with
`camera:view`, and with `camera:view_own` only during your own print. Needs one
of the two permissions; `404` for a printer that does not exist or that you
can't use.

### Stream (MJPEG)

```http
GET /printers/{id}/camera/stream
```

Returns MJPEG stream. Query params:

| Parameter | Type | Description |
|-----------|------|-------------|
| `fps` | int | Frames per second (1-30) |
| `token` | string | Camera token, when auth is enabled |
| `viewer` | string | Optional id of this viewer, repeated on its stop call (see Stop Stream) |

### Snapshot

```http
GET /printers/{id}/camera/snapshot
```

Returns single JPEG image. Accepts the same `token` query param. It shows the camera that is live now; see `active_camera` in the printer status.

### Switch Live-View Camera

```http
POST /printers/{id}/camera/liveview?camera=chamber
```

On printers with a BirdsEye camera, picks which camera feeds the live view (`chamber` or `birdseye`). Needs `printers:control` (API keys: Control Printer). The switch is global: Bambu Studio and Handy follow. Answers `{"active_camera": "chamber"}` once the printer confirms; `400` when the printer isn't connected or has no such camera, `409` when the printer uses an external camera, `500` when the command can't be sent to the printer, `504` when the printer doesn't confirm in 5 seconds. Frames from before the switch are never served afterwards. The printer status lists the cameras the printer reports in `cameras` (`["chamber"]` for a printer with one camera) and the live one in `active_camera`.

### Plate Check

| Endpoint | Description | Permission |
|----------|-------------|------------|
| `GET /printers/{id}/camera/check-plate` | Compares the current picture with the empty-plate references | `camera:view` |
| `POST /printers/{id}/camera/plate-detection/calibrate` | Saves the current picture as a reference | `printers:update` |
| `GET /printers/{id}/camera/plate-detection/status` | Whether the plate check is available and calibrated | `camera:view` |
| `GET /printers/{id}/camera/plate-detection/references` | Lists the saved references | `camera:view` |

Each answer carries `camera`, which is `chamber` or `birdseye` on a printer with both cameras. In the references list it is on each entry.

- **check-plate**: the camera whose references and detection area the check used
- **calibrate**: the camera the new reference belongs to
- **status**: the camera a check would read now
- **references**: the camera the reference was taken with. `null` counts as `chamber` on a printer with both cameras

`camera` is `null` for a printer with one camera, for an external camera, and while the live camera isn't known.

### Stop Stream

```http
POST /printers/{id}/camera/stop?viewer={viewer}
```

Terminates active streams for printer. The shared stream of a built-in camera
is left running while any viewer is still attached. For an external camera
(RTSP, USB), pass the `viewer` id you put on your stream URL (letters, digits,
`-` and `_`, up to 64): your own streams end, as does any that has sent no
picture for 10 seconds, and other viewers' streams keep running. Without
`viewer`, every stream of the printer ends.

---

## :material-monitor-dashboard: Cam Wall

### Wall Feed

```http
GET /camwall/printers
```

Every printer plus the handful of status fields a [Cam Wall](printers.md#cam-wall-view)
tile draws. One call for the whole wall — a kiosk display polls this on a fixed
interval with no WebSocket to invalidate it.

| Parameter | Type | Description |
|-----------|------|-------------|
| `token` | string | A **Cam Wall**-scoped camera token, when auth is enabled |

Authenticated **only** by a `camwall`-scoped token. A `camera_stream` token is
refused here — it was minted to hand out video, not to enumerate a fleet by
name.

```json
[
  {
    "id": 1,
    "name": "X1C-Lab",
    "camera_rotation": 0,
    "connected": true,
    "state": "RUNNING",
    "progress": 42.0,
    "remaining_time": 33,
    "layer_num": 120,
    "total_layers": 300,
    "hms_errors": []
  }
]
```

That list is the entire payload. It deliberately carries no `serial_number`, no
`ip_address`, no `access_code`, and no print filename: the token travels in a URL
displayed on a screen, so the feed behind it must not disclose more than the
camera picture already does.

---

## :material-video-box: Streaming Overlay

### Overlay Status

```http
GET /printers/{printer_id}/overlay-status
```

Everything the [streaming overlay](../features/camera.md#streaming-overlay-for-obs)
draws for one printer — name, model, camera rotation, live print state,
temperatures, and the one display setting it reads. A token-authenticated
sibling of the printer status endpoint, so an OBS browser source with no login
session can back the overlay.

| Parameter | Type | Description |
|-----------|------|-------------|
| `token` | string | A **Streaming Overlay**-scoped camera token, when auth is enabled |

Authenticated **only** by an `overlay`-scoped token. A `camwall` or
`camera_stream` token is refused here — unlike the Cam Wall feed this names the
file being printed, so it sits behind its own scope.

```json
{
  "id": 1,
  "name": "X1C-Lab",
  "model": "X1C",
  "camera_rotation": 0,
  "connected": true,
  "state": "RUNNING",
  "current_print": "Benchy.gcode.3mf",
  "gcode_file": "Metadata/plate_1.gcode",
  "progress": 42.0,
  "remaining_time": 33,
  "layer_num": 120,
  "total_layers": 300,
  "stg_cur_name": null,
  "temperatures": {"nozzle": 219.7, "nozzle_target": 220.0, "bed": 60.0, "bed_target": 60.0},
  "time_format": "system"
}
```

`model` is `null` when the printer has none stored. `temperatures` holds only
the readings the printer reports and is `{}` when it reports none; chamber
readings are left out on models without a real chamber sensor.

That object is the entire payload. Like the Cam Wall feed it carries no
`serial_number`, `ip_address`, or `access_code` — but it *does* carry the print
filename, which is why the overlay scope is distinct from `camwall`.

---

### Overlay branding logo

All paths below are relative to `/api/v1`. The logo is shared by the installation.

| Method | Path | Purpose | Permission when login is enabled |
|--------|------|---------|----------------------------------|
| `POST` | `/settings/overlay-logo` | Upload multipart `file` | `settings:update` |
| `GET` | `/settings/overlay-logo` | Read PNG for settings preview | `settings:read` |
| `DELETE` | `/settings/overlay-logo` | Remove saved logo | `settings:update` |
| `GET` | `/overlay-branding/logo?token=...` | Read PNG for OBS | Valid `overlay` token |

Uploads accept static PNG and WebP images up to 2 MiB and 4 million pixels. Images are decoded, resized to fit 512 × 512, and stored as PNG with transparency. Invalid images return `400`; oversized uploads return `413`. Reading a missing logo returns `404`. Reads use `Cache-Control: no-store`. Upload and delete return `{"status":"ok"}`. Deleting an absent logo succeeds.

---

## OctoEverywhere AI Failure Detection

For setup, inspection timing, and recovery from usage limits or account errors, see
[AI Failure Detection](../features/failure-detection.md#octoeverywhere).

### Settings

Read these fields with `GET /settings/` and update them with `PUT /settings/`.
When authentication is enabled, these endpoints require `settings:read` and
`settings:update`, respectively. Omitted fields are preserved by a settings update.

| Key | Default / values |
|-----|------------------|
| `octoeverywhere_enabled` | `false` |
| `octoeverywhere_api_key` | Write-only Gadget API key. Omit it from an update to preserve the saved key; send an empty string to clear it. Always empty in settings responses and excluded from Git backups. |
| `octoeverywhere_api_key_configured` | Read-only boolean indicating whether a key is saved; defaults to `false`. |
| `octoeverywhere_poll_interval` | `20` by default; an integer from `5` to `30` seconds. Normally clamped to the server minimum; temporarily shortened to the recommended interval when `FasterInspectionSuggested` is true, still respecting the minimum. |
| `octoeverywhere_confidence` | `medium`; accepts `lowest`, `low`, `medium`, `high`, `highest`, sent as API confidence levels 1, 2, 3, 4, 5 respectively for both `WarningConfidenceLevel` and `PauseConfidenceLevel`. |
| `octoeverywhere_action` | `notify`; accepts `notify`, `pause`, `pause_and_off`. |
| `octoeverywhere_enabled_printers` | Empty string (default) for all printers, or a JSON-encoded array of printer IDs; `"[]"` monitors none. |

For example, to select printers 1 and 2 and use a 30-second interval while preserving
the saved key and other settings:

```json
{
  "octoeverywhere_enabled_printers": "[1, 2]",
  "octoeverywhere_poll_interval": 30
}
```

### Status and Test Endpoints

All paths below are relative to the `/api/v1` base URL.

| Endpoint | Purpose | Permission when authentication is enabled |
|----------|---------|-------------------------------------------|
| `GET /octoeverywhere/status` | Service status, `last_error_code`, `api_key_configured`, `poll_interval`, per-printer quality, recent history, and notification coverage. Printer data, history, and coverage are limited to the caller's accessible printers. | `settings:read` |
| `GET /octoeverywhere/printer-status` | Printer-card monitoring state, limited to the caller's accessible printers. Error messages and codes also require `settings:read`. | `printers:read` |
| `POST /octoeverywhere/test-connection` | Test key/account eligibility using optional `api_key` and `confidence` fields, falling back to saved settings when omitted. Does not update settings or upload an image. | `settings:update` |

Send an empty JSON object (`{}`) to test the saved settings. Sending an empty
`api_key` tests with no key. The `confidence` field accepts the same five values
as `octoeverywhere_confidence`.

A successful test with the configured key resumes blocked inspections and preserves
existing monitoring contexts, but it does not verify the remaining inspection
allowance. The next inspection can stop monitoring again if the allowance is still
exhausted. See [Troubleshooting OctoEverywhere](../features/failure-detection.md#troubleshooting-octoeverywhere)
for account recovery steps.

Notification providers use the existing `on_ai_failure_detection` event subscription.
The status response's `notifications.configured` indicates that an enabled provider
subscribes to this event for all printers or a printer within the caller's scope;
`notifications.uncovered_printers` lists monitored active printer IDs within that
scope without a matching subscription. These fields describe configuration, not
successful notification delivery.

Each per-printer status and Test result includes a nullable `error_code`. Status
responses also include `last_error_code` alongside `last_error`. These codes identify
known API errors without exposing remote response details. In the printer-status
response, error messages and codes are `null` for callers without `settings:read`.

---

## :material-cog: System

### System Info

```http
GET /system/info
```

**Response** (trimmed):
```json
{
  "app": {"version": "1.2.6b1"},
  "database": {"engine": "SQLite", "archives": 1234},
  "printers": {"total": 3, "connected": 2},
  "storage": {"database_size_bytes": 47815065},
  "system": {"uptime_seconds": 86400}
}
```

Sections: `app`, `database`, `printers`, `storage`, `system`, `memory`, `cpu`.

**Permission:** `system:read`

### Health Check

```http
GET /health
```

At the server root, not under `/api/v1`, and without authentication.

**Response:**
```json
{
  "status": "healthy"
}
```

---

## :material-alert-circle: Error Responses

### Error Format

```json
{
  "detail": "Error message",
  "code": "ERROR_CODE"
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized (no/invalid API key) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 429 | Rate Limited |
| 500 | Server Error |

---

## :material-speedometer: Rate Limits

The API has no general request limit and sends no rate-limit headers. A few routes answer `429` when repeated too often:

| Route | Limit |
|-------|-------|
| Login | 10 failed attempts per username and 20 per IP address in 15 minutes |
| 2FA code | 5 failed attempts in 15 minutes |
| Email code | 3 sends in 10 minutes |
| Password reset email | 3 per address and 10 per IP address in 15 minutes |
| `POST /notifications/app-message` | 20 per minute per API key or user |
| `POST /connect/token` (connected apps) | 20 failed exchanges per app and per IP address in 15 minutes |

---

## :material-code-json: Content Types

### Request

```http
Content-Type: application/json
```

### Response

```http
Content-Type: application/json
```

Except for file downloads (application/octet-stream) and images (image/jpeg).

---

## :material-webhook: Webhooks

Bambuddy can send webhooks for events. Configure in Settings > Notifications.

### Webhook Payload

The payload is flat: `title`, `message`, `timestamp`, `source`, `event`, and the event's own values as top-level fields.

```json
{
  "title": "Print Completed",
  "message": "Workshop X1C: benchy\nTime: 2h 15m\nFilament: 15.2g",
  "timestamp": "2026-04-02T14:30:00.123456",
  "source": "Bambuddy",
  "event": "print_complete",
  "app_name": "Bambuddy",
  "printer": "Workshop X1C",
  "filename": "benchy",
  "duration": "2h 15m"
}
```

See [Notifications](../features/notifications.md#webhook-custom) for every field and the Slack format.

### Event Types

| Event | Trigger |
|-------|---------|
| `print_start` | Print begins |
| `print_progress` | Progress milestone |
| `print_complete` | Print finishes |
| `print_failed` | Print fails |
| `print_stopped` | Print is stopped |
| `printer_offline` | Connection lost |
| `printer_error` | HMS error |
