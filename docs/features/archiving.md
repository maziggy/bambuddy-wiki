---
title: Print Archiving
description: Automatic 3MF archiving with metadata extraction
---

# Print Archiving

Bambuddy automatically archives every print with full metadata, 3D previews, and duplicate detection.

![Archives Page](../assets/archives.png){ .screenshot }

---

## :material-archive: How Archiving Works

!!! warning "SD Card Required"
    An SD card must be inserted in your printer for archiving to work. Bambuddy downloads the 3MF file from the printer's SD card after each print completes.

When a print completes:

```mermaid
graph LR
    A[Print Completes] --> B[Download 3MF]
    B --> C[Extract Metadata]
    C --> D[Generate Thumbnail]
    D --> E[Check Duplicates]
    E --> F[Save to Archive]
```

### What Gets Archived

| Data | Description |
|------|-------------|
| **3MF File** | Complete print file from printer |
| **Thumbnail** | Preview image from slicer |
| **Metadata** | Print settings, layers, filament, etc. |
| **Print result** | Success, failed, or stopped |
| **Duration** | Actual print time |
| **Filament used** | Grams consumed |
| **Camera snapshot** | Photo at completion (if enabled) |

### What Gets Skipped

Bambuddy automatically skips archiving for:

- **Calibration prints** — Internal printer operations like flow rate calibration, vibration compensation, and bed leveling (gcode files under `/usr/` on the printer)
- **Prints with auto-archive disabled** — **Settings → General → Archive Settings → Auto-archive prints** switches it off for every printer. While it is on, each printer's own toggle in its printer settings decides. This applies to prints started outside Bambuddy; prints sent from Bambuddy are archived as before. A print that is not archived is also missing from the print history and statistics, and has no cost; spool inventory still counts its filament. To keep statistics without keeping every 3MF, leave archiving on and use [auto-purge](#auto-purge) with **Also remove from statistics** off: purged archives lose their files, and the statistics keep them

### Manual Upload via Drag-and-Drop

Drop `.3mf` files anywhere on the Archives page to upload them directly — the upload modal opens pre-populated. Non-`.3mf` drops surface a "only .3mf files are supported" toast. The overlay self-clears on cancel: drag back outside the browser window, press Escape mid-drag, or release outside the page all return you to the normal view without a refresh.

---

## :material-cube-scan: 3D GCode Preview

Click the **3D-preview badge** (layers icon) on an archive card — or the **3D Preview** context-menu entry — to open the G-code viewer for that archive. It draws the sliced toolpath with the same renderer OrcaSlicer uses for its own preview, so extrusions are solid volumes that occlude one another and the print reads the way it does on the desktop — you can inspect exactly what the printer will do without leaving the app.

### Opening the Viewer

- **Archive card badge** - Click the layers icon in the bottom-right corner of any card
- **Context menu** - Right-click an archive → **3D Preview**
- **List-view menu** - Works the same way in compact list layout

The viewer opens in the main content pane with the Bambuddy sidebar still visible. Reloading the page keeps you in the shell — the viewer URL carries the archive reference so it re-renders correctly.

### Plate Picker

For multi-plate 3MF files, a picker modal appears first:

- **Grid layout** - Plate thumbnails from the slicer, two columns on wider screens
- **Object lists** - Each row shows the first few object names on that plate + print time
- **Scrollable** - Archives with dozens of plates scroll inside the modal rather than overflow the page

Single-plate archives skip the picker and open the viewer directly.

Once the viewer is open, a **plate switcher** in its header moves between the plates of the same file without going back to the picker. The plate you are on is part of the viewer's URL, so a link to one particular plate keeps working, and reloading stays where you were. Sliced files opened from the **File Manager** take the same viewer but have no picker modal in front of them — they open on the file's first plate and you switch from the header.

### Viewer Controls

- **Colour by** - Four ways to read the same toolpath:
    - **Filament** (the default) shows the print in the colours you assigned at slice time, so a multi-material model looks like what will come off the plate.
    - **Feature** gives walls, sparse and solid infill, bridges, supports, skirt, gap fill, ironing and the prime tower each their own colour — the slicer's own palette, so it matches what you are used to.
    - **Height** and **Width** shade the toolpath along a graduated scale, for spotting a variable layer height or an unexpectedly thin wall.
- **Hide what is in the way** - Every entry in the legend is a switch. Click a filament or a feature to take it out of the view; it is removed rather than merely hidden, so it stops covering whatever sits behind it and you can look inside a part without its supports in the way. Click again to bring it back. In Filament view, all 16 filament slots can be hidden individually.
- **Layer range** (right side) - Two handles, so you can isolate a band of layers rather than only cap the top.
- **Travel moves** - Off by default; switch on to see where the nozzle moves without printing. The preview follows absolute and relative XYZ moves, for straight lines and arcs. Text after a semicolon on a move is ignored. Full-line slicer annotations still mark layers and feature types.
- **Mouse** - Left-drag to rotate, scroll to zoom, right-drag to pan
- **Bed size** - Automatically matches the printer model the archive was sliced for (H2D → 350 × 320 × 325 mm, X1C/P1S → 256³, A1 → 256³, etc.), no configuration needed

### Source-Only Archives

Pure project 3MF files — exported from BambuStudio without being sliced — don't contain any G-code to preview. Clicking 3D Preview on those archives shows a short toast telling you to slice the file in BambuStudio first; the viewer isn't opened.

---

## :material-content-duplicate: Duplicate Detection

Bambuddy automatically detects duplicate prints:

### How It Works

1. Extracts file hash from 3MF
2. Compares with existing archives
3. Marks potential duplicates
4. You decide what to keep

### Duplicate Indicators

- Badge showing "Duplicate"
- Link to original print
- Side-by-side comparison available

### Managing Duplicates

- **Keep both** - Sometimes you intentionally reprint
- **Delete duplicate** - Remove the newer one

### Printing a file again

A file printed from the File Manager, a project or the queue gets one archive. Printing it again, the same plate or another plate of it, adds the print as a run to that archive's [Print Log](#per-archive-print-log) instead of archiving the file a second time. The card shows the latest run, with every run's finish photos and a count of their timelapse videos: with more than one, the video button opens the archive, where each run's video plays.

A print joins the archive when it is the same file (same content), printed by the same user, in the same project, and the archive came from the same File Manager file or from none (that file was deleted since, or the print was started from the slicer). Otherwise it gets an archive of its own, as before.

This also holds while the file prints elsewhere: the same file sent to two printers at once is one archive with two runs, each with its own outcome, charge, energy, timelapse and photos.

### Sending a slice again from the slicer

A print sent from Bambu Studio or OrcaSlicer, or started on the printer's screen, whose G-code is the same as an archive's adds a run to that archive instead of archiving the file again. The slicer writes a new 3MF each time it sends, so the two files differ, but the G-code inside them is the same. The archive takes the new 3MF in place of its old one; its photos, timelapses, notes, tags and earlier runs stay. A name you gave the archive stays too, while a name it took from the file follows the new file. While another print of the archive is still running, or a queue job is sending its file, the archive keeps its file and only gets the new run.

The print joins an archive nobody owns that is in no project and did not come from a File Manager file: the kind of archive a print from the slicer gets. A model sliced again with other settings has other G-code and gets an archive of its own.

!!! note "OrcaSlicer"
    OrcaSlicer writes the time it sliced into the G-code, so with it only the same slice sent again joins its archive: slicing the model again, even with the same settings, gives it an archive of its own. Bambu Studio does not write that time.

Archives made before this are read once in the background after the update, so a slice sent again finds them too. Uploaded files still get an archive each.

### Merging duplicates

Archives created before this can still hold the same file more than once. **Merge duplicates** in the Archives page header (also offered in the **Duplicates** collection) makes them one.

Archives are one when they hold the same file (same content), belong to the same user and are in the same project. In each group:

- The **oldest** archive stays. It takes in every print of the others as runs of its Print Log, with their photos, timelapses, source 3MF and F3D files, queue history, batches, project BOM entries and spool usage. A print logged before Print Logs existed gets a run written from its archive, so it is not lost.
- Notes are joined, tags combined, and the archive stays a favourite if any of them was one.
- The others disappear from the archives. Links to them in Bambuddy still work and open the archive they went into: Archives page bookmarks, notification links and one-tap outcome links, and queued prints of them print it.
- Wallet charges and budget reservations stay where they were booked: merging never changes money already accounted for.

The dialog lists every group, with the archive that stays and the ones merging into it. Untick a group to leave it as it is. Some groups are left out for now, with the reason:

- **In use** - one of its archives is printing, queued, being sent, tracked by Spoolman, being sliced or edited, or finished printing in the last half hour (its timelapse and finish photo may still be on their way). Try again later.
- **Different files** - its archives carry different source 3MF or F3D files, or a video attached by hand beside another one. Only one can stay, so keep the one you want by hand first.

A group can also be left out when you merge, when something changed since the dialog opened (a print started, or the merge of that group failed and was undone). The dialog then stays open and lists those groups with their reason.

While duplicates exist, the Archives page shows a banner offering the merge (after an update, or a restore of an older backup). Dismissing it hides it in that browser until there are more groups than when it was dismissed.

Merging needs both `archives:update_all` and `archives:delete_all`. A user limited to some printers merges only archives every print of which ran on their printers.

---

## :material-card-text: Archive Cards

Each archive displays as a card with key information:

```
┌────────────────────────────────────────┐
│  [Thumbnail]                           │
│                                        │
│  Benchy.3mf                           │
│  Workshop X1C • 2h 15m                │
│  ✓ Success • 45g PLA                  │
│                                        │
│  [Tags] [Project Badge]               │
└────────────────────────────────────────┘
```

### Card Information

- **Thumbnail** - Visual preview
- **Filename** - Original file name
- **Printer** - Which printer completed it
- **Duration** - How long its latest print took, with a badge comparing it to the slicer's estimate for the plate that print printed (hover for both). A multi-plate file is measured plate by plate, not against the whole file
- **Result** - Success, failed, or stopped
- **Filament** - Material and weight used (slicer estimate from the 3MF — actual per-run usage lives in the [Print Log](#per-archive-print-log) below)
- **Object Count** - Number of printable objects in the 3MF
- **Tags** - Custom labels
- **Project** - Assigned project badge
- **Uploaded by** - Username who uploaded (when authentication is enabled)
- **N prints badge** - Orange badge shown when this archive has been printed more than once. Click it to open the [archive window](#the-archive-window) with every print of it.
- **AMS mapping saved badge** - Green badge shown when the archive carries the AMS slots the slicer itself picked, saved by a virtual printer with [Save AMS mapping](virtual-printer.md#queue-mode-save-ams-mapping) on. It names the printer the slots were resolved against, because tray numbers only mean something on that printer — see [Reuse the slicer's saved mapping](#reuse-the-slicers-saved-mapping) below.

Click a card (or the name in the list view) to open the [archive window](#the-archive-window). The buttons and badges on a card still do what they say, and the right-click menu is unchanged.

### The archive window

A click on an archive's card (or its name in the list) opens it over the archives list. **Escape**, a click outside it or **X** closes it. Its address is `/archives/<id>`, so a link to an archive opens it the same way. It shows the file at the top, then its details, its plates and every print of it. An archive is one file; printing it again, or printing another of its plates, adds a print to the same archive.

**The file:**

- Thumbnail (pointing at it, or at a plate's, shows it larger), name, what it was sliced for (printer, nozzle, bed type) and its project
- How many times it was printed, good and failed, and the slicer's estimate for the whole file
- The archive's note, which belongs to the file
- **Print** (a sliced file only; a source file offers **Slice**), **Slice** and **Edit**. A greyed-out button says why when you point at it. The **...** menu holds **3D preview**, **Download**, **All photos** (every photo of the archive) and **Delete**
- **File:** layer height, nozzle, bed type, the printer it was sliced for, layers, size, when it was archived, its MakerWorld source and its tags
- **Where the filament goes:** how much of the file's filament ends up in the part, and how much goes to support, the prime tower, purges, the brim and skirt, and the prime line. See [Where the filament goes](#where-the-filament-goes)

**Plates:** a multi-plate file shows each plate with its thumbnail, objects, estimate and filaments, how often it printed good and failed, and how far its last finished print ran from the plate's estimate (`+9%` took 9 % longer). Its prints' finish photos and the newest print's **Timelapse video** open from the card. **Print this plate** opens the print dialog on that plate; **Show its prints** narrows the print table to it, as do the plate buttons above the table.

**Each print, newest first,** one row each: when it started, the plate, the printer, its outcome and verdict, its time against its plate's estimate (`1h 0m vs 55m (+9%)`, or `20m of 1h 0m` for one that stopped), filament (`40.0 g (est. 42.0 g)`), cost, and its filament (a dot in each colour, then the types). A `~` marks a time that wasn't measured. A print still waiting for its verdict shows **outcome?** in its row. On a narrower screen each row's values are stacked instead of laid out as columns. A click on a row opens the print:

- **Timelapse video** and photos of that print. Each plate keeps its own video, so a file printed plate by plate has one per plate. A print from before prints kept their own photos shows the archive's photos that no other print holds (and the archive's video, if it has none of its own)
- When it started and ended, its energy, its failure reason and who started it
- **Its own note:** **Add note** keeps a note on that print, beside the archive's note on the file
- **Set outcome** / **Change outcome**, which answers for that print only, and **Reprint this print**, which opens the print dialog on its plate

A link to an archive that was [merged](#merging-duplicates) into another opens the one it went into. A link from the calendar or the Print Log (`/archives/<id>?run=<print id>`) marks the print it points at and opens it.

!!! info "Printer-scoped users"
    A user limited to some printers sees only their prints of an archive in its window, with their videos and photos.

### Where the filament goes

![Where the filament goes, in the archive window](../assets/filament-split-archive.png){ .screenshot }

On a multi-colour print a large share of the filament never ends up in the part: it is pushed out on colour changes, printed into the prime tower, the support or the brim, or laid down as the line at the start of the print. The archive window splits the filament of the plate printed last into six parts, each with its grams and its share of the total. A file with several plates has a split for each, so after a reprint of another plate the window shows that plate's:

| Part | Glyph | What it counts |
|------|-------|----------------|
| **In the part** | ■ | Walls, infill, surfaces, bridges: every feature not listed below |
| **Support** | ▲ | Support, support interface and support transition, and a raft |
| **Prime tower** | ◆ | The prime tower |
| **Purges** | ● | What a filament change pushes out (between `; FLUSH_START` and `; FLUSH_END`), the purge an H2D or H2C prints on the prime tower before it changes nozzles, and the flush those printers run on their own |
| **Brim and skirt** | ▼ | The brim, brim ears and the skirt |
| **Prime line** | ★ | Everything before the first feature (the line at the start of the print), and custom G-code |

Under the parts, a line such as **Not in the part: 76.1 g (44%)** adds up everything but the part. Each part has a glyph and a name as well as a colour, so the split reads without telling the colours apart.

The figures are as sliced: they are read from the archive's own G-code, Bambu Studio's or OrcaSlicer's, with the file's own filament diameter and density. The reload after each filament cut puts back what the cut pulled, so it counts for nothing. The total can differ by a few percent from the slicer's own figure, which leaves most of the prime line out. A print that stopped part way used less than its archive's split; [Statistics](statistics.md#where-the-filament-goes) adds up completed prints only for that reason.

An archive whose file has no G-code (a source file, or an archive without its 3MF) or is damaged shows no split, and neither does a file with several plates while it is not known which one printed. Bambuddy reads each file once, in the background: a new archive's split appears shortly after its print starts, and the archives made before an upgrade to this version are read one file at a time, starting a minute after Bambuddy starts. A large G-code takes a few seconds.

### Per-archive Print Log

Every time you print or reprint an archive, Bambuddy records the event independently — date, status, duration, actual filament used, cost, failure reason. The archive card itself stays representative of the *file* (one card per unique 3MF), but the full per-print history is always one click away.

**Access paths:**

- **The [archive window](#the-archive-window)**, from a click on the card or the orange `N prints` badge
- **Right-click the card → Print Log** (visible on every archive, including single-run ones)
- The same log also renders at the top of the **Edit Archive** dialog for context

**What you'll see in the log:**

| Column | Description |
|--------|-------------|
| **Date** | When this specific run started |
| **Plate** | The plate of a multi-plate file that this run printed. Shown once a run printed a plate other than plate 1 |
| **Status** | Completed, Failed, Cancelled, Stopped, or Skipped |
| **Duration** | Actual elapsed time for this run |
| **Filament** | Actual grams used for this run (from spool tracking when configured, otherwise scaled to the print's progress percentage) |
| **Cost** | Actual cost for this run |
| **Failure reason** | Shown under failed runs, when one was recorded |

**Why this matters:** a failed reprint at 10 g no longer overwrites a previous successful 100 g print on the same archive — both runs stay visible, and Quick Stats correctly sum to 110 g across the two events.

### Correcting the status by hand

**Edit Archive** can set an archive's outcome to **Completed**, **Failed**, **Aborted** or **Cancelled**; the change lands on the print's most recent run in the Print Log as well. Failed and Aborted count as failures in the statistics. Cancelled counts as stopped and does not lower the success rate. An archive that is still printing, or was uploaded and never printed, shows that status until you pick an outcome; it cannot be set back to printing.

### Correcting the filament figure by hand

**Edit Archive** has a **Filament used (g)** field. Most prints never need it — the figure comes out of the sliced 3MF — but a print that archived *without* its 3MF has no figure at all, and no way to get one: the figure is read from the 3MF, and that archive has no file to read. Typing the weight in is the only route.

Where to find the real number: the 3MF the printer kept — `slice_info.config` carries `weight` per filament — or the slicer's own estimate for that plate.

The correction stays inside Bambuddy. It does not deduct anything from a [Spoolman](spoolman.md) spool or from internal inventory: those are charged at print completion from what was actually tracked, and a print that recorded nothing has nothing to reverse. Correct the spool's remaining weight in Spoolman itself if it needs it.

The figure counts towards the filament totals on the Projects page and in the metrics, because it lands on the print's most recent run as well as on the card — that run is what the totals are summed from. The exception is a run that measured its own weight through spool tracking: there the measurement stands and only the card changes.

The cost follows the new weight, priced the way **Recalculate Costs** prices it (see [Statistics](statistics.md#recalculate-costs)), on the card and on the run that took the weight. With [Spoolman](spoolman.md) pricing the print, the cost it recorded is scaled to the new weight instead. An API request that sets `cost` along with the weight keeps that cost.

Later prints of an archive are charged from its cost and weight, so setting either takes `archives:update_all`. With `archives:update_own` you can type a weight in only for an archive that archived without its 3MF and has no weight yet: it cannot be printed again. Everywhere else the field is locked. The cost is then priced only if the archive had none either. See [Authentication](authentication.md#ownership-based-permissions).

### Attaching the print file afterwards

When Bambuddy cannot find a print's file, the archive is kept with the name and timing alone. The printer never says what the file on the card is called: for a print started from the slicer it reports the project's title and the plate (`plate_2.gcode`). So a file saved under another name, for example one renamed in Bambu Studio's **Send** dialog, is not found.

For such an archive the context menu offers **Attach Print File**. Upload the sliced `.gcode.3mf` the print used, and the archive is filled in as if the file had been found: thumbnail, filament, slicer settings, and **Print** works again. The file must be sliced and must hold the plate the printer reported. A project that was never sliced, or a file without that plate, is refused. For a finished print nothing is deducted from a spool: its filament was charged when it finished.

!!! note "An archive that has its 3MF"
    The field is editable there too with `archives:update_all`, but on those archives the 3MF stays the authority: when the archive records which plate was printed, a later print of it takes its weight from that plate in the 3MF, not from what you typed, and its cost is scaled to that weight.

### Card Action Buttons

Each archive card has action buttons at the bottom for quick access:

| Button | Description |
|--------|-------------|
| **Print** | Open the print modal to choose ASAP, Queue, Schedule |
| :material-open-in-new: | Open in Slicer (Bambu Studio or OrcaSlicer — set via **Settings → Workflow → Slicer & Pipelines → Slicer → Open in Slicer**, which can differ from the API slicer) |
| :material-web: | Open external link (if set) |
| :material-cube-outline: | 3D Preview |
| :material-download: | Download 3MF file |
| :material-pencil: | Edit archive details |

!!! note "Permission Required"
    The Print button requires the `queue:create` permission. Users without this permission will see the button disabled.

### Downloading Print Videos

Bambuddy can find the video files that belong to a print. On a card, use :material-file-video: **Download print videos** in the [context menu](#context-menu-actions); in list view the same action is a button in the row's action bar. Bambuddy checks for:

- A timelapse already attached to the archive
- A matching timelapse that is still on the printer
- IP-camera recording chunks from the print's start and completion window

Attached timelapses download through a short-lived archive-bound token, so archive permission is sufficient and camera permission is not required. Printer-side files open in a selection dialog so you can choose one or more files before downloading them as a ZIP archive. A single match is ticked for you; where there are several, nothing is preselected, because an IP-camera chunk can be hundreds of megabytes and picking is the point. Preparation reports per-file progress and partial failures, can be cancelled by closing the dialog, and is limited to 10 GiB and 30 minutes. Bambuddy checks the free space on its data volume before and during preparation. Unclaimed staging becomes eligible for cleanup after one hour; cleanup runs when Bambuddy starts, before another download is prepared, and every 15 minutes.

!!! note "Printer Storage"
    Printer-side videos remain on the printer and are only read when you request a download. If the printer is powered off, unreachable, in the FTPS handshake cool-off period, or the file has already been removed from its storage, Bambuddy cannot offer that file. The dialog distinguishes an unreadable printer directory from a directory that is genuinely empty.

!!! note "Permission Required"
    Opening this action requires archive read permission. An attached timelapse remains available without printer access. Finding files still on the printer additionally requires the **Printer Files** permission (`printers:files`), because that search lists filenames and metadata from printer storage; without it, Bambuddy returns the attached file with a permission warning and skips printer discovery.

### Context Menu Button

Each card has a three-dot menu button (⋮) that appears on hover:

- Provides quick access to all context menu actions
- Always visible on mobile devices
- Located on the left side of the card

### Multi-Plate Browsing

For archives created from multi-plate 3MF files, you can browse through each plate's thumbnail directly on the card:

1. **Hover** over the archive card to reveal navigation controls
2. **Arrow buttons** (◀ ▶) on left/right to cycle through plates
3. **Dot indicators** at bottom show current plate (clickable)
4. Each plate shows its individual thumbnail preview

!!! tip "Lazy Loading"
    Plate data is only fetched when you hover over the card, keeping the archives page fast even with many archives.

---

## :material-thumb-up: Post-print Outcome Confirmation

A print the printer reports as *Completed* can still be scrap — warped, out of tolerance, wrong colour. Outcome confirmation adds the user's own verdict on top of the machine status: after an opted-in print finishes, Bambuddy asks **"How did your print come out?"** and records a **Good** / **Reject** answer.

### Opting In

- **Per print**: in the print dialog under *Print Options*, enable **Ask for Outcome**. The flag travels with the queue item and sticks to the archive, so a reprint of that archive asks again.
- **Global default**: *Settings → Workflow → Printing → Default Print Options → Ask for Outcome* pre-sets the toggle for new prints. Off by default — nothing changes unless you opt in.
- **Prints Bambuddy did not start**: a print started at the printer, in Bambu Studio or in the Handy app has no queue item to carry the flag, so it is never asked about — unless *Also ask for prints started outside Bambuddy* (in the same card) is on, which gives those archives the same prompt. Also off by default, and it never overrides a queue item that has *Ask for Outcome* switched off.

### Answering

When the print completes, a dialog with the [finish photo](#when-the-finish-photo-is-taken) and thumbs-up / thumbs-down buttons opens in the web UI. On the phone, the **Outcome Confirmation** [notification event](notifications.md#event-triggers) asks as well: on **ntfy** and **Telegram** it carries Good/Reject buttons that answer from the notification itself; on every other channel, Pushover and Bark included, it carries a link that opens the outcome dialog in Bambuddy. On Telegram you can also answer by reacting 👍 / 👎 to the message itself — no External URL or inbound access needed; see [Verdict mode](notifications.md#verdict-mode).

The printer card asks too: while an answer is pending, the plate-clear area of the expanded card shows the question — thumbs-up records *Good* right there, thumbs-down opens the dialog for an optional reason, and simply clearing the plate works exactly as before.

Not ready to decide? Choose *Ask me later*. The archive card then carries an amber **outcome?** badge (click it to answer), the Archives page gains an **Unconfirmed** filter, and the verdict stays editable any time via the card's **Confirm Outcome** context-menu entry or the Edit Archive modal.

With authentication on, answering needs permission to update the archive (`archives:update_all`, or `archives:update_own` for your own prints). Users without it don't get the dialog or the card buttons, and see the **outcome?** badge as a status only.

### What a One-Tap Link Does

The ntfy buttons record the verdict in the background and dismiss the notification; no page opens. Every other one-tap link (the Telegram buttons, or `{good_url}` / `{reject_url}` if you put them into your own template) carries a single-use capability for one verdict on one print, and opening it shows a small page that says one of three things:

| Situation | What you see |
| --- | --- |
| The prompt is still open | The page asks you to confirm the verdict, and recording it is one press. Coming from a **Telegram button**, the page submits itself, so the button is still the only tap. |
| The print was already answered | **Already answered**, with the verdict on file, when it was recorded and how (in the app, with a link, from the printer card, or when the plate was cleared), plus a link into Bambuddy for changing it. Nothing is overwritten. |
| The link is not a Bambuddy link | A plain *not found* page. |

!!! note "Why the link asks before it records"
    Humans aren't the only ones that open links. Telegram and Slack fetch the URLs in a message to
    build a preview card, mail gateways open links before delivering the mail, and browsers prefetch
    them. If opening a link recorded the verdict, any of those could answer the question before you
    had read it. So a plain open only shows the question, and recording takes a separate
    confirmation. The Telegram buttons carry a marker that makes the page submit itself, and ntfy's
    buttons send the answer directly, which is why answering from the notification still takes one
    tap. The default message body carries only the link into the app, never a verdict link.

A link never changes a verdict that already exists — the answer on file always wins, and the app is the place to revise it.

Wherever a recorded verdict is shown, Bambuddy also says where it came from: as a muted line under the verdict in the Edit Archive dialog and in the outcome dialog, and in the tooltip of the green **good** / red **rejected** badge on the archive card.

### Answering by Clearing the Plate

If answering every print is too much ceremony, enable *Settings → Workflow → Queue & Dispatch → Plate-Clear Confirmation → Count unanswered outcomes as good on plate release*. Releasing the plate — manually, or automatically by the next queued print — then records a still-unanswered prompt as a good part.

The two interact in a way that is worth knowing before you switch it on: the plate release **is** the answer. A print counts as good the moment its plate is released, so a Telegram button or link tapped after that finds the question already settled and shows *Already answered — recorded when the plate was cleared* instead of registering your tap. On a busy farm, where the next job frees the plate within seconds of the prompt going out, this is the common case rather than the exception. Leave the setting off if the phone is where you actually answer.

### Rejecting

Rejecting offers an optional reason (the same vocabulary as failure reasons, so rejects classify alongside failures) and a **Print again** button that records the reject and opens the regular print dialog for that archive, so a replacement is queued without going back to the Archives page.

### Effect on Statistics

- The machine's failure rate is untouched — a rejected print still *completed*.
- The Failure Analysis widget shows rejected prints as their own line with a **yield** figure (completed *and* not rejected).
- Project part counts include only non-rejected parts, so project progress reflects usable parts.

## :material-view-grid: View Modes

Switch between different archive views using the toolbar buttons:

### Grid View (Cards)

Default view showing archive cards in a responsive grid:

- Large thumbnails for visual browsing
- All metadata visible at a glance
- Best for visual identification

### List View

Compact table view for data-focused browsing:

- One archive per row
- Sortable columns
- Inline edit and delete buttons
- Three-dot menu for full context menu access
- Best for managing large archives

!!! tip "Page controls at the top"
    In the grid and list views the page controls (page number, previous / next and page size) appear above the results as well as below them when there is more than one page, so you can change page without scrolling to the bottom first ([#3079](https://github.com/maziggy/bambuddy/issues/3079)).

### Calendar View

Browse prints by date:

- Monthly calendar layout
- Each print is on the day it ended, so a file printed three times this month is there three times. Archives never printed are not shown
- Dots indicate prints on each day, colour coded for success/failure (aborted counts as failed)
- The page's filters apply: only the prints of archives they show, and with a printer picked only the prints on it
- Click a day to see that day's prints
- Click a print to open its [archive window](#the-archive-window) at that print

### Cross-View Highlighting

Click an archive in a project's archive list, or open one from the queue's :material-open-in-new: icon (the links use `/archives?highlight=<id>`):

1. Switches to grid view automatically (a link from a project or the queue leaves the list view as it is)
2. Scrolls to the selected archive
3. Highlights with a yellow border for 5 seconds
4. Great for finding specific prints across views

When the current filters hide the archive, a warning says so instead.

---

## :material-mouse: Context Menu Actions

Right-click (or long-press on mobile) for quick actions:

| Action | Description |
|--------|-------------|
| :material-printer-3d: **Print** | Open the print modal |
| :material-folder-move: **Add to Project** | Assign to a project |
| :material-tag: **Edit Tags** | Add or remove tags |
| :material-pencil: **Edit Details** | Modify name, notes, etc. |
| :material-download: **Download 3MF** | Get the original file |
| :material-file-video: **Download print videos** | Find and download the print's timelapse and `/ipcam` footage (see [Downloading Print Videos](#downloading-print-videos)) |
| :material-upload: **Attach Print File** | For an archive without its 3MF: upload the sliced file to fill it in (see [Attaching the print file afterwards](#attaching-the-print-file-afterwards)) |
| :material-upload: **Upload Timelapse** | Manually attach a timelapse video |
| :material-delete: **Remove Timelapse** | Remove attached timelapse |
| :material-cube-outline: **Upload/Replace F3D** | Attach Fusion 360 design file |
| :material-download: **Download F3D** | Download attached F3D file |
| :material-delete: **Delete** | Remove from archive (see [Delete Behavior](#delete-behavior) below) |

---

## :material-delete: Delete Behavior

When you delete a print from the archive, Bambuddy by default **keeps the print's filament, time, cost, and energy contribution in [Quick Stats](statistics.md)**. The archive entry disappears from the listings and its files are removed from disk (so you reclaim the storage), but the totals on the Statistics page stay honest.

This is the right default when you reprint the same model many times and want to keep the file list tidy — deleting nine of ten Benchies no longer rewinds the 300 g and 24 hours back to whatever the surviving archive contributed.

### "Also remove this print from Quick Stats" checkbox

If you actually want the print *gone* from statistics — typical for failed prints that shouldn't pollute success-rate dashboards, or one-off experiments you don't want to count — tick the **Also remove this print from Quick Stats (filament, time, cost, energy)** checkbox in the delete confirmation dialog. With the box ticked, the row is hard-deleted and its contribution disappears from totals just like before.

The checkbox is opt-in per delete — it resets to off every time the dialog closes, so a destructive choice on one print never carries over to the next one.

| Action | Files on disk | Listings / search | Quick Stats |
|--------|---------------|-------------------|-------------|
| **Delete** (default, soft) | Removed | Hidden | **Still counted** |
| **Delete + checkbox** (hard) | Removed | Hidden | Dropped from totals |

!!! note "Auto-purge works the same way"
    The [Auto-Purge](#auto-purge) sweeper and **Purge old** delete like the default **Delete**: files go, the statistics keep the prints. Their own **Also remove from statistics** option drops them from the statistics too.

### Linked queue items are removed with the archive

When you delete an archive that has queue items pointing at it (for example, several plates of a multi-plate archive queued for reprinting), the delete cascades to every linked row in the print queue regardless of status. Both the default (soft) and the checkbox (hard) delete paths behave the same way &mdash; the queue rows are removed, not left behind as orphan "cancelled" entries.

Before the dialog closes, Bambuddy queries the archive for any related queue items:

- **`N queue items linked to this archive will also be removed`** &mdash; amber notice, shown when one or more queue items reference the archive and none are currently printing. Confirm and they're deleted with the archive.
- **`Cannot delete &mdash; M queue items are currently printing`** &mdash; red notice, shown when at least one of the linked queue items is in `printing` state. The Confirm button is disabled. Cancel or finish the in-flight print(s) first; deleting an archive that's actively being printed would strip the dispatcher's filament / plate / `ams_mapping` metadata out from under the running print.

Print **history** (the per-run Print Log on the archive card) is unaffected by either delete path. Its rows live in a separate table with `ON DELETE SET NULL`, so Quick Stats and the per-archive accuracy bands stay consistent with the soft-vs-hard delete choice above.

---

## :material-printer-3d: Print with AMS Mapping

When printing an archive, Bambuddy shows a filament comparison with auto-matching and manual override options:

![Print AMS Mapping](../assets/reprint_ams_mapping.png){ .screenshot }

### What It Shows

| Required (from 3MF) | → | Loaded (in AMS) | Status |
|---------------------|---|-----------------|--------|
| PLA Red (25g) | → | PLA Red (AMS-A Slot 1) | ✓ Match |
| PETG Black (10g) | → | PETG White (AMS-B Slot 2) | ⚠ Color mismatch |
| PLA Blue (5g) | → | TPU (AMS-A Slot 3) | ⚠ Type mismatch |

### Status Indicators

| Icon | Color | Meaning |
|------|-------|---------|
| ✓ | Green | Type and color both match (exact or similar) |
| ⚠ | Yellow | Same type, different color |
| ⚠ | Orange | Different filament type or not loaded |

### Features

- **Auto-Matching** - Automatically finds the best AMS slot for each required filament (type + color)
- **Manual Slot Selection** - Click the dropdown to override auto-matching and select any AMS slot
- **Color Names** - Dropdown shows color names (decoded from Bambu filament codes like "Jade White", "Cobalt Blue", or derived from hex for third-party filaments)
- **Blue Ring Indicator** - Shows which slots have been manually selected vs auto-matched
- **AMS Slot Labels** - Shows which AMS unit and slot contains the filament (e.g., "AMS-B Slot 3")
- **Fuzzy Color Matching** - Colors are matched within a tolerance, so slight hex variations still show as a match
- **Re-read Button** - Refresh AMS status from the printer if you've swapped spools since the modal opened

### Reuse the slicer's saved mapping

When the archive carries a saved slicer AMS pick — see the **AMS mapping saved** badge on the [archive card](#card-information) — a **Mapping** button appears next to **Re-read**:

- **Click once** to snap every filament slot straight to the AMS tray the slicer originally resolved, bypassing the type/colour auto-match
- **Click again** to drop those picks and go back to the auto-match. Only the slots the button itself set are cleared, so a slot you had picked by hand and the button never touched keeps your choice
- Slots the slicer left unresolved are skipped rather than cleared

**The button only appears on the printer the mapping belongs to.** A tray number means nothing on a different machine, so selecting another printer hides the button and the panel auto-matches as usual — even though the archive card still shows the badge. The badge is a property of the archive; the button depends on what you are printing to.

It also appears when you edit a still-pending queue item, since that is the same panel. A saved mapping comes only from a Queue-mode virtual printer with **Save AMS mapping** on: it stays on the queue job until the job prints, and then goes onto the archive that print makes. Files added to the queue from the File Manager by hand never have one.

!!! note "It does not re-check the spool"
    The saved mapping records a tray number, not a spool. If you have swapped the filament in that tray since the original print, the button will still select it. Use **Re-read** and the per-slot dropdown if you are not sure what is loaded.

### Multi-Plate 3MF Files

When printing a multi-plate 3MF file (exported from Bambu Studio with "All sliced file"), Bambuddy shows a plate selection grid:

- **Plate Thumbnails** - Visual preview of each plate to help identify the correct one
- **Plate Names** - Shows object names and print time estimates
- **Filtered Filaments** - Only filaments used by the selected plate are shown for mapping
- **Required Selection** - You must select a plate before printing

This prevents the issue where all plates' filaments were shown together, causing incorrect AMS mapping.

!!! tip "Single-Plate Exports"
    For 3MF files exported as a single plate ("Plate sliced file"), the plate is auto-selected and no grid is shown.

### Print Options

Click **Print Options** to configure settings before starting:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| **Bed Leveling** | Off / Auto / On | Auto | Level the bed before print (Auto skips it if done recently) |
| **Flow Calibration** | Off / Auto / On | Auto | Calibrate extrusion flow (Auto skips it if done recently) |
| **Vibration Calibration** | On / Off | On | Reduce ringing artifacts |
| **First Layer Inspection** | On / Off | Off | AI inspection of first layer |
| **Timelapse** | On / Off | Off | Record timelapse video |

!!! tip "Multi-Color Prints"
    Bambuddy sends AMS mapping in the same format as Bambu Studio, ensuring reliable filament switching on multi-color prints.

### How It Works

1. Click **Print** on an archive
2. Select target printer
3. **For multi-plate files**: Select which plate to print from the grid
4. Review filament comparison (click **Re-read** if you've changed spools)
5. Choose ASAP, Queue,or Schedule
6. Expand **Print Options** to adjust settings if needed
7. Click **Print** to submit the job to the scheduler

!!! tip "File Type Badge"
    Archive cards show a **GCODE** (green) or **SOURCE** (orange) badge. Only GCODE files have AMS mapping data - SOURCE files are slicer project files without embedded print settings.

---

## :material-image-multiple: Photo Attachments

Add photos to your archives:

### Camera Snapshot

Automatic camera capture on print completion:

1. Go to **Settings** > **General**
2. Enable **Capture snapshot on print complete**
3. Photos are automatically added to archives

### When the Finish Photo Is Taken

Getting this shot right is harder than it looks, because the printer moves twice at the end of a print and both moves spoil a photo taken at the wrong instant.

Bambuddy takes the photo when the print reports itself finished. At that point the toolhead has parked, so nothing is standing over your model — but on many printers (X1, P1, A1) the printer's own end G-code has also just dropped the build plate around 100 mm, which leaves the finished print well below where the camera is pointed.

So Bambuddy raises the plate back up before taking the picture, when it needs to:

1. The print finishes and the printer parks the toolhead and lowers the plate.
2. Bambuddy reads from the print's file where the end G-code left the plate. If that is no lower than 10 mm above the last printed layer, the print is already in view and nothing moves (H2-series end G-code, and tall prints on any printer, often leave it there).
3. Otherwise it sends the plate back to 10 mm above the last printed layer and takes the photo.
4. It then puts the plate back exactly where the end G-code had left it, so the print is as easy to lift out as the printer left it.

Where the plate moves, you will see it rise and drop once, a few seconds after a print ends. This adds roughly 15 seconds to the print-complete notification.

Bambuddy only ever sends the plate to heights the print itself used, never one it works out: the printer does not stop G-code sent over the network at its travel limits.

!!! note "Prints that record a timelapse"
    When a timelapse is recording, the photo normally comes from the video's last frame instead — the printer stops recording while the toolhead is parked and before the plate drops, which is already the shot you want, so no plate move happens.

    If the video has not finished transferring by the time the notification goes out — the usual case on P1-series printers — Bambuddy takes a live photo instead, and that one does get the plate restore. When the video arrives, its last frame replaces the live photo in the archive, under the same name, so the archive keeps one finish photo. With authentication off, the link in a notification already sent shows the better one too; with it on, that link opens a copy of the live photo made when the notification was sent.

!!! info "Turning it off"
    **Settings** > **General** > **Restore plate for finish photo**. On by default. With it off, the photo is taken wherever the plate happens to be — which is what earlier Bambuddy versions did.

Bambuddy also skips the plate move on its own in three cases, so it never guesses at a height:

- **It cannot confirm the print's height or where the plate ended up.** Both come from the sliced file of the print that just finished, and Bambuddy checks that file really is this print — matching it by name, and cross-checking the layer count in the file against the layer count the printer reported. If anything disagrees, or the end G-code's last plate position can't be told (for example, it's inside a block the printer may skip), no move is made.
- **Another job is queued for that printer.** A plate move and a print start are not worth interleaving.
- **The printer has already started something else.**

!!! warning "Plate-swap and auto-eject setups"
    If you use Bambuddy's **G-code Injection** to add plate-swap End G-code (SwapMod and similar), your model is gone from the bed before the print reports finished — no photo taken afterwards could show it.

    Bambuddy detects this by itself, because it is the thing that injected the snippet. For those prints it uses the most recent camera frame from during the print instead, and makes no plate move. That frame is taken while printing is still going, so the toolhead may appear in the shot — an unavoidable trade for capturing a model that is about to be ejected.

    This detection only covers snippets added through Bambuddy's G-code Injection setting. Plate-swap G-code added in your slicer instead is invisible to Bambuddy, and those prints will get an empty-plate photo.

### Manual Photos

Upload photos of your finished prints:

1. Open an archive
2. Click **Add Photo**
3. Upload from your device
4. Photos are stored with the archive

!!! tip "Failure Documentation"
    Add photos of failed prints to help analyze what went wrong.

---

## :material-movie-edit: Timelapse Editor

Edit your timelapse videos directly in Bambuddy:

![Timelapse Editor](../assets/edit-timelapse.png){ .screenshot }

### Supported Formats

| Format | Printers | Handling |
|--------|----------|----------|
| **MP4** | X1, X1C, X1E, A1, A1 Mini, H2D | Attached directly |
| **AVI** | P1S, P1P | Saved immediately, converted to MP4 in the background |

!!! info "Background Conversion"
    AVI files from P1-series printers are converted to MP4 automatically using FFmpeg. The conversion runs at low CPU priority (`-threads 1`, `nice -n 19`) to avoid impacting performance on Raspberry Pi. The timelapse is available immediately after the print — the conversion happens silently in the background.

### How Bambuddy Finds Your Timelapse

Your printer names its videos after its own clock, and a printer in LAN Only mode cannot reach Bambu's time server — so those timestamps drift, sometimes by days. Bambuddy therefore never matches a video by its name or its date. Instead it lists the printer's `/timelapse` folder when the print starts, and after the print looks for a file that was not there before. That comparison does not depend on the clock being right.

The printer only writes the video once the print has finished, and a long print makes a large file, so Bambuddy keeps checking for several minutes rather than giving up after the first look.

This also covers prints that fail or are cancelled: the printer saves the video up to the point where the print stopped, and Bambuddy attaches it to that print's run, so you can watch what went wrong.

If the printer's card cannot be read when the print starts (for example while its file service is in the FTPS handshake cool-off), Bambuddy reads it again while the print runs, but only if the print is recording a timelapse. It tries again after two minutes and doubles the wait after each failed try, up to 30 minutes. After five failed tries in a row it stops for that print, so a printer whose file service has stopped answering is not asked over and over. Until the card has been read, Bambuddy does not know which videos were there before. If the print ends first and several unclaimed videos are on the printer, none is attached automatically: they stay on the printer, and you can pick the right one with [Scan for Timelapse](#scan-for-timelapse). A single video is still attached as usual.

!!! info "Removing the video from the printer"
    By default the timelapse stays on the printer's storage after Bambuddy has attached its copy to the archive. To have it deleted from the printer instead, turn on **Delete timelapses from the printer after archiving** under **Settings > General > Archive Settings** ([#2842](https://github.com/maziggy/bambuddy/issues/2842)). That keeps the printer's card from filling up with old videos, a real problem on P1-series printers, where each print writes a large AVI.

    The delete only happens after the transfer has been verified: the download is checked against the file size the printer reported, and the file is checked again afterwards to confirm the printer has finished writing it. If a download comes up short, or the video is still growing, the printer keeps its copy and Bambuddy tries again.

    With the setting off, move the videos off the card yourself: over FTP, or by selecting the files in the printer's file manager and downloading them as a ZIP. Keeping old videos on the card does not confuse which video belongs to which print: Bambuddy compares against the videos that were already on the card when the print started. Watch the free space on P1-series printers.

!!! tip "Your archive may gain a second photo"
    When a print records a timelapse, the best finish photo is the video's last frame — the printer stops recording while the toolhead is parked and before the end G-code lowers the bed, so it shows the finished print head-on. A photo taken live at that moment catches an already-lowered plate instead.

    Bambuddy waits about a minute for the video so the print-complete notification is not held up, and sends the notification with a live photo if the video has not arrived. It then keeps waiting quietly, and adds the better frame to the archive when the video lands — first in the photo list, so it is the one you see when you open the gallery. The photo in the notification stays as it was sent. On P1-series printers, where videos take longest to transfer, this is the usual outcome.

### Opening the Editor

1. Open an archive with a timelapse
2. Click the timelapse to view it
3. Click **Edit** in the viewer header

### Editor Features

| Feature | Description |
|---------|-------------|
| **Trim** | Set start and end points with visual timeline |
| **Speed** | Adjust playback from 0.25x to 4x |
| **Music** | Add audio overlay with volume control |
| **Preview** | Preview changes before saving |

### Timeline Controls

- **Thumbnail strip** - Visual preview of video frames
- **Trim handles** - Drag to set start/end points
- **Playhead** - Shows current position
- **Play/Pause** - Preview trimmed section

### Adding Music

1. Click the **Music** section
2. Upload an audio file (MP3, WAV, M4A, AAC, OGG)
3. Adjust volume with the slider
4. Preview synced with video playback

### Saving Changes

Click **Save** to process the video. The original timelapse will be replaced with the edited version. The music is mixed in at the volume set with the slider; muted, the music track is silent.

Processing runs on the server with FFmpeg and can take a few minutes for a long timelapse. While it runs, the **Save** button shows how far it has got, and **Cancel** next to it stops it and keeps the original. You can close the editor meanwhile: processing carries on, and when you open the editor again it shows the progress. Only one edit of a timelapse runs at a time, so **Save** is unavailable until the running one has ended. If the timelapse is removed or replaced while an edit runs, the edit is dropped rather than saved over it.

### Scan for Timelapse

If an archive has no timelapse, the context menu offers **Scan for Timelapse**, which looks on the printer again. For prints that recorded a baseline at start (see [How Bambuddy Finds Your Timelapse](#how-bambuddy-finds-your-timelapse)), the scan uses that same clock-independent comparison. If more than one video could be the right one, Bambuddy asks you to choose rather than guessing.

For archives created before Bambuddy started recording baselines, the scan falls back to matching by name and timestamp — which can come up empty on a printer whose clock has drifted. In that case use **Upload Timelapse** below, or pull the file off the printer's card yourself.

Either way, a video another archive of the same printer already has is never picked by the scan itself. When the scan asks you to choose, such a video is still listed, in case it went to the wrong archive.

### Manual Timelapse Upload & Remove

If the auto-scan attaches the wrong timelapse or your printer is in LAN-only mode:

1. **Remove** the incorrect timelapse via the context menu → **Remove Timelapse**
2. **Upload** the correct file via the context menu → **Upload Timelapse**

| Action | When Visible | Description |
|--------|--------------|-------------|
| **Upload Timelapse** | No timelapse attached | Upload `.mp4`, `.avi`, or `.mkv` from your device |
| **Remove Timelapse** | Timelapse attached | Delete the timelapse and clear the reference |

!!! tip "AVI Auto-Conversion"
    Uploaded AVI and MKV files are automatically converted to MP4 in the background, just like auto-scanned timelapses.

---

## :material-download: Source 3MF Upload

Upload the original 3MF file for prints started outside Bambuddy:

1. Open an archive
2. Click **Upload 3MF**
3. Select the source file
4. 3MF is stored with the archive

This enables 3D preview and printing even for imported archives.

---

## :material-cube-outline: Fusion 360 Design Files

Attach F3D design files to archives for complete design tracking:

### Uploading F3D Files

1. Right-click an archive (or use the context menu button)
2. Select **Upload F3D**
3. Choose your `.f3d` file
4. File is stored with the archive

### F3D Badge

Archives with attached F3D files show a cyan badge on the card (next to the source 3MF badge if present). Click the badge to download the file.

### Context Menu Options

| Action | When Visible | Description |
|--------|--------------|-------------|
| **Upload F3D** | No F3D attached | Attach a new design file |
| **Replace F3D** | F3D exists | Replace with a different file |
| **Download F3D** | F3D exists | Download the attached file |
| **Remove F3D** | F3D exists | Delete the attachment |

!!! tip "Design Tracking"
    Keep your Fusion 360 source files alongside your prints for complete project documentation.

---

## :material-tag: Tags

Organize archives with custom tags:

### Creating Tags

1. Open any archive
2. Click **Edit Tags**
3. Type a new tag name
4. Press Enter to create

### Using Tags

- Filter archives by tag
- Combine multiple tags
- Color-coded in the interface

### Tag Examples

- `functional` - Useful prints
- `decoration` - Decorative items
- `gift` - Prints for others
- `prototype` - Test iterations
- `failed` - Print failures

### Tag Management

Manage all tags from a centralized location:

1. Navigate to **Archives** page
2. Click the **gear icon** next to the tag filter dropdown
3. View all tags with usage counts

**Available actions:**

| Action | Description |
|--------|-------------|
| :material-magnify: **Search** | Filter tags by name |
| :material-sort: **Sort** | Order by usage count or alphabetically |
| :material-pencil: **Rename** | Change tag name across all archives |
| :material-delete: **Delete** | Remove tag from all archives |

!!! tip "Bulk Rename"
    Renaming a tag updates all archives that use it in one action. Great for fixing typos or consolidating similar tags.

---

## :material-note-text: Notes

Add notes to archives:

- Design changes
- Print settings tweaks
- Quality observations
- Reference links

Notes are searchable via full-text search.

---

## :material-account: Designer Attribution

Credit the model designer:

1. Open an archive
2. Click **Edit Details**
3. Add **Designer** name
4. Optionally add **Designer URL**

Great for tracking models from Printables, Thingiverse, etc.

---

## :material-link: External Links

Link archives to their source on Printables, Thingiverse, or other sites:

### Adding an External Link

1. Open an archive
2. Click **Edit** (pencil icon)
3. Enter the URL in the **External Link** field
4. Click **Save**

### How It Works

| Source | Behavior |
|--------|----------|
| **External Link set** | Globe button opens your custom URL |
| **MakerWorld detected** | Globe button opens auto-detected MakerWorld URL |
| **Neither** | Globe button disabled |

!!! tip "MakerWorld Auto-Detection"
    Files downloaded from MakerWorld include metadata that Bambuddy extracts automatically. The external link field lets you manually add links for files from other sources.

---

## :material-filter: Filtering Archives

Find archives quickly:

### Filter Options

| Filter | Description |
|--------|-------------|
| **Printer** | Archives with any print on that printer, not only the latest; their **N prints** counts are of the prints on it. A user limited to some printers finds nothing under a printer outside them |
| **Tags** | Has specific tags |
| **Material** | Filament type used |
| **Color** | Filter by filament color (AND/OR modes) |
| **File type** | GCODE, SOURCE, or ALL |
| **Favorites** | Show only favorited archives |

The **Failed Prints** collection shows archives any print of which failed or was aborted, not only those whose latest print did (with a printer picked, a print on that printer). **Hide failed** still goes by the latest print.

### Combining Filters

Stack multiple filters to narrow results. For example: "PLA prints from Workshop X1C in the last week."

---

## :material-sort: Sorting

Sort archives by:

- **Date** (newest/oldest)
- **Name** (A-Z/Z-A)
- **Size** (largest/smallest)

---

## :material-broom: Auto-Purge

Your archive can grow forever. For admins who don't want to babysit disk usage, Bambuddy can automatically delete old archives on a daily cadence.

### Enabling Auto-Purge

Navigate to **Settings → General → Archive Settings**. Below the familiar toggles (auto-archive, capture finish photo) there's an **Auto-purge old archives** section.

1. Flip the toggle on.
2. Set the age threshold (minimum 7 days, maximum 10 years, default 365).
3. Changes save immediately with a confirmation toast — no separate Save button.

A background sweeper runs every 15 minutes but throttles actual purge runs to once per 24 hours, so flipping the toggle does not trigger an immediate deletion — the next daily tick picks it up.

### Manual Purge

Need to clean up right now? The Archives page header has a **Purge old** button right next to Upload 3MF. It opens a modal with a live preview: "*N* archives · *size* would be deleted" plus up to five sample filenames. Adjust the age input to see the count update, then confirm.

#### What happens when you click Purge

- Each matching archive is removed from the archive list, and its 3MF, thumbnail, timelapse, source 3MF, F3D design file and photo folder are deleted from disk.
- Its prints stay in the statistics (filament, time, cost, energy), unless **Also remove from statistics** is ticked.
- **There is no trash bin for archives** — deletion is immediate and cannot be undone.
- Printing an archive refreshes its age clock, so archives you still use are safe.

### How "old" Is Measured

The threshold is based on **the most recent time each archive was printed**, not its original creation date. When you reprint an archive Bambuddy reuses the same row and refreshes its completed-at timestamp, so reprinting a two-year-old archive yesterday moves its age clock back to yesterday. In practice: only archives you haven't actually used in a while get purged. Favourite archives are never purged, however old.

### What Gets Deleted

Unlike the File Manager trash bin, there is **no restore**. For every archive past the threshold the sweeper removes:

- The archive from the list (with **Also remove from statistics**, its database row and its prints in the statistics too)
- The 3MF file
- The thumbnail
- The timelapse (if any)
- The source 3MF (if uploaded separately)
- The F3D design file (if uploaded)
- The photo folder

Everything goes through the same safety-checked path as the single-archive delete button, so the existing "refuse to delete outside the archive directory" guards still apply.

### Keeping Archives Safe

If you want to make sure certain prints survive the purge:

- **Favourite them** — favourite archives are never purged, by **Purge archives now** or by auto-purge, in either mode. The purge preview says how many favourites it keeps.
- **Download them** — the 3MF and thumbnail are easy to grab individually.

Auto-purge is off by default on new installs, so nothing disappears until you opt in.

### Permissions

Both the toggle and the manual purge require the `archives:purge` permission (Administrators group by default). Regular users don't see either UI.

## :material-lightbulb: Tips

!!! tip "Batch Operations"
    Enter selection mode and click archives to select them for batch actions (tagging, project assignment, comparison).

!!! tip "Quick Search"
    Press ++slash++ to jump to the search box from anywhere.

!!! tip "Project Organization"
    Use projects to group related prints (like "Voron Build" or "Gift Set").

!!! tip "Tag Consistently"
    Develop a consistent tagging system for easy filtering later.
