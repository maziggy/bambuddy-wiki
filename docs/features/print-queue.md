---
title: Print Queue
description: Schedule prints with drag-and-drop ordering and automation
---

# Print Queue

Queue and schedule prints with drag-and-drop ordering, timed starts, batch grouping, batch orders with a quantity per plate, a Gantt timeline, and smart plug automation.

![Queue Page](../assets/print-queue.png){ .screenshot }

!!! info "Every print Bambuddy starts now flows through the queue"
    File Manager prints, archive reprints, printer-card upload-and-print, and scheduled queue items all share the same code path. That means every print is visible on this page, attributable to the user that started it, deficit-checked against the filament you've loaded, and cancellable from one place — even when the dispatch is "ASAP" (immediate). No more "stealth prints" that bypassed the queue.

    **For admins:** the immediate-print actions now require the `queue:create` permission alongside the existing `printers:control`. If you've granted `printers:control` via custom groups or API keys without `queue:create`, add it now or those actions will return 403. See [Permissions](authentication.md).

---

## :material-playlist-plus: Queue Overview

The Queue page has **five tabs** along the top:

| Tab | What it shows |
|---|---|
| **Queue** | The live print order — pending, scheduled, printing, and waiting items. Layout toggle switches between a flat list and per-printer section cards (each with aggregate item count, total time, and total filament weight). |
| **Batches** | Batch orders — what each order asked for against what has actually been produced, with per-plate progress, what is still owed, and measured cost. See [Batch Orders](#batch-orders). The tab badge counts active orders. |
| **History** | Past prints in a responsive 1 / 2 / 3-column grid. Two-line rich rows with filament color swatch, weight, type, user attribution, and inline error message on failed / skipped rows. Hover any thumbnail to see it at 256&times;256 next to it. |
| **Timeline** | A Gantt swimlane — one row per printer (plus per target_model and unassigned) with bars positioned by start time and sized by duration. Live NOW marker; rolling window of 2, 6, 12 or 24 hours with step buttons. Committed schedules and forecasts conditional on plate confirmation are rendered (see [Timeline View](#timeline-view) below). |
| **Pipelines** | The Slicer Pipelines dashboard — runs and their jobs. Lives here rather than in its own sidebar entry so the Print Queue page is the single place to look for what is running and what ran. |

The active tab is remembered across reloads.

The Queue tab lets you:

- **Queue prints** from your archive, file manager, library, or virtual printer
- **Group as batch** — multi-plate prints auto-group; any 2+ selected items can be grouped manually
- **Multi-drag** — pick N items, the whole block moves together
- **Schedule** specific start times
- **Automate** with smart plug integration

!!! warning "SD Card Required"
    An SD card must be inserted in your printer for the print queue to work. Files are transferred to the printer's SD card when prints start.

### Where a job came from

The :material-open-in-new: icon next to a job's name opens where the job came from: the archive on the **Archives** page, or the file in the **File Manager** (in its folder, marked and scrolled into view).

### Filament shown on queue cards

Since 1.2.6 ([#3132](https://github.com/maziggy/bambuddy/issues/3132)) each queue row shows a colour swatch and name for every filament the job uses, so you can check the next colours without opening **Edit Queue Item**. The row shows what the job is set to print with, not just the colour stored in the 3MF:

- **Jobs mapped to AMS slots** on a specific printer show the slot, the spool assigned to it in Inventory (or Spoolman) and its colour, read from the printer's current AMS contents, for example `A1 · eSUN PLA Basic · Bone White`. Slots are labelled `A1`–`A4`, `B1`–`B4` and so on, `HT-A` for an AMS-HT, and `External` (or `Ext-L` / `Ext-R` on dual-nozzle printers) for the external spool. The mapping comes from [AMS Filament Mapping](#ams-filament-mapping).
- **Jobs without a slot mapping** show the material and the colour chosen when queueing, or otherwise the selected plate's material and colour from the 3MF, with no slot, for example `PLA · Bone White`. The material tells two jobs in the same colour apart when they need different spools ([#3742](https://github.com/maziggy/bambuddy/issues/3742)). That covers model-based jobs such as **Any P2S**, jobs on a specific printer with no stored mapping, and mapped jobs whose printer isn't currently reporting that slot.
- **Up to two filaments** get a swatch and label each. With more than two, the row shows just the swatches; hover over them to see the full list (touch screens have no hover, so open the job instead).

!!! warning "Emptied slots"
    If a mapped slot has been emptied since the job was queued, the row says so in yellow, for example `A3 · Empty · Caramel`: the job will still be sent to that slot, so load a spool or edit the mapping. It uses the same check as the Printers page, so a slot shown there as `?` (typically a spool without an RFID tag) is not reported as empty. The external spool is never reported as empty, because the printer doesn't say whether one is loaded.

!!! info "Printed in another colour"
    When a job is sent with a spool of a different colour than the file asks for in a slot, its row says so in amber, for example `Slot 1 printed in Black (#000000), the file asks for Silver (#A4AAAC)`. The line stays on the job in **History**. This happens when no spool of that colour was loaded and the job took another spool of the same material, or when the slot was picked by hand. A similar colour doesn't count, and a colour you changed on purpose with a filament override isn't reported. To have the queue wait for a spool of the file's colour instead of using another one, turn on **Force color match**. On a job for a specific printer, the box under a slot asks for the filament of the tray you picked for it: if that tray no longer fits when the job comes up, the queue looks for that filament and waits when none is loaded. A send that goes back to the queue or fails before the print starts carries no note.

### Per-job ETA

Since 1.2.6 ([#2736](https://github.com/maziggy/bambuddy/issues/2736)) a queue row shows an **ETA** beside its print duration — the clock time the job would finish if it started now, in your configured 12/24-hour format. It is a per-job answer, not a forecast of the whole queue.

The ETA only appears on jobs that could actually start now, so it is shown on:

- The **next job up** on an idle printer — following the same order the scheduler uses, including [Shortest Job First](#shortest-job-first-sjf) when that is enabled
- Any **staged** job whose printer is free, since staged jobs wait on you rather than on the queue (the scheduler skips them without claiming the printer, so they neither hold up nor wait for the job behind them)

It is hidden for jobs waiting behind a print on the same printer, jobs scheduled for a later time, jobs blocked with a stated reason, jobs conditional on a previous print succeeding, and jobs with no print duration in their metadata.

!!! note "Not a cumulative forecast"
    The ETA answers "if this started now, when is it done?" — it does not add up everything ahead of it in the queue. That is why it is hidden on jobs that cannot start yet rather than shown with a projected start time.

### Sorting the Queue

The menu in the queued section's header sorts the pending jobs, and the arrow button beside it flips the direction:

| Sort | Order |
|---|---|
| **Sort by Position** | The queue order (the default) |
| **Sort by Name** | Job name |
| **Sort by Printer** | Printer name |
| **Sort by Schedule** | Scheduled start time; jobs to start as soon as possible come first |
| **Sort by Print Time** | How long each job prints, shortest first, or longest first with the arrow button. Jobs without a known print time come last either way ([#3823](https://github.com/maziggy/bambuddy/issues/3823)) |

Sorting changes the view only, not the order the scheduler takes jobs in. With [Shortest Job First](#shortest-job-first-sjf) on, the list always shows the scheduler's order instead.

---

## :material-plus: Adding to Queue

### From Archive

1. Go to **Archives** page
2. Click **Print** on the archive card
3. Choose the target printer, plate, dispatch option, and any filament mapping
4. Optionally configure filament mapping (see below)
5. Print is added to queue
!!! tip "Quick Access"
    The **Print** button appears directly on archive cards for sliced files, opening the same print modal used throughout Bambuddy.

### From File Manager

1. Go to **File Manager** page
2. Select sliced files (`.gcode` or `.gcode.3mf`)
3. Click **Print** in the toolbar or context menu
4. Choose the target printer, plate, dispatch option, and any filament mapping
5. The files are queued; each print makes its archive when it starts

### From a Finished Slice

A slice runs in the background; when it finishes, the **Sliced …** toast has an **Add to queue** button ([#3880](https://github.com/maziggy/bambuddy/issues/3880)).

1. Slice a file (File Manager, Archives or MakerWorld), with one plate or with **all plates**
2. When the toast says **Sliced …**, click **Add to queue** (the toast stays up for ten seconds)
3. The normal print dialog opens for the file the slice produced: choose the printer, plate, dispatch option and filament mapping
4. Submit the print

The button is shown only to users who can queue prints (`queue:create`). Re-slicing an archive opens the dialog on the new archive, and for that the button also needs `archives:reprint_own` or `archives:reprint_all`.

### From Queue Page

1. Go to **Queue** page
2. Click **Print**
3. Browse and select an archive
4. Choose the target printer, plate, dispatch option, and any filament mapping
5. Submit the print

### From Virtual Printer

When a virtual printer is set to **Queue** mode, a file sent from your slicer is stored in the virtual printer's File Manager folder and a queue job is made from it. The archive is made when the job prints. The job goes to the virtual printer's **Target Printer**, or, with **Any available &lt;model&gt;**, to the first free printer of that model.

A file sent with a user's [personal access code](virtual-printer.md#connecting-a-slicer-as-a-user) makes a job owned by that user, and the [review gate](authentication.md#jobs-that-wait-for-review) applies to it like to any job they add. With **Remove from File Manager once it prints**, the file leaves the File Manager when its print starts; the archive keeps a copy.

The virtual printer's **Auto-dispatch** setting controls what happens next:

- **Enabled** (default): Incoming prints start automatically when a printer is available
- **Disabled**: Prints are added to the queue but require manual dispatch

[:material-arrow-right: Virtual Printer setup](virtual-printer.md)

### Duplicating a Job

To print something again without setting it up from scratch, click the **Duplicate** button (:material-content-copy:) on any queued or printing job. A copy goes to the **end of the queue** with the same file, plate, target (a specific printer, or any printer of a model), project, filament mapping overrides and print options. A job with cross-model alternatives (several sliced files for one job) is copied with all its files.

- Works on **Pending** and **Printing** jobs. For finished jobs, use **Re-queue** in History (see [Re-queueing a finished job](#re-queueing-a-finished-job)).
- Requires the `queue:create` permission; users without it see the button disabled. You can duplicate only jobs you can see, on printers you may use.
- A job for a **specific printer** keeps its AMS slot selection; a job for **any printer of a model** gets its printer and slots chosen again when it dispatches.
- The **scheduled time** and **batch** are not copied: the copy waits at the end of the queue on its own and is not one of an order's runs. To print more of an order, raise its plate targets and use **Queue remaining** (see [Queueing what is still owed](#queueing-what-is-still-owed)).
- A job the scheduler put on hold for filament is copied without the hold; the copy is checked again on its own. A **Require manual start** you set yourself is copied.
- If your jobs wait for review, so do your copies.
- No button on prints uploaded from a printer card, whose temporary file is deleted when the original starts.

To copy several jobs at once, select them and click **Duplicate** in the toolbar (see [Bulk Duplicate](#bulk-duplicate)).


### Re-queueing a Finished Job

Click **Re-queue** (:material-refresh:) on a job in **History** (completed, failed, cancelled or skipped) to queue it again with the settings it was queued with: the same file, plate, target, alternatives, filament overrides, mappings and print options. The copy goes to the **end of the queue**, with no dialog. To change something, edit the new pending job.

- The rules of [Duplicate](#duplicating-a-job) apply: no scheduled time, and the printer the scheduler picked for an "any printer of a model" job is chosen again.
- A run of an order that still owes runs for its plate (for example a failed run) comes back as one of that order's runs, so the order's progress stays right. Otherwise the copy is an extra job.
- A printer-card upload whose file was deleted when it dispatched can't be re-queued.

### AMS Filament Mapping

When adding multi-color prints to the queue, you can configure which AMS slot to use for each filament:

1. Expand the **Filament Mapping** section
2. View auto-matched filaments (type + color)
3. Click any dropdown to manually select a different AMS slot
4. Color names shown for easy identification (decoded from Bambu filament codes)
5. Mapping is stored with the queued print

**Dual-Nozzle Printers (H2D/H2D Pro):**

On dual-nozzle printers, filament matching is nozzle-aware. Each filament requirement shows an **L** or **R** badge indicating which nozzle the slicer assigned it to. Auto-match prefers trays on the slicer-assigned nozzle via `ams_extruder_map`. Since 0.2.5 ([#1722](https://github.com/maziggy/bambuddy/issues/1722)) the dropdown also shows trays on the *other* extruder so you can manually pick a cross-extruder slot when you've loaded the required filament there on purpose &mdash; the L/R badge stays as a hint, but it doesn't hide options. Each slot in the dropdown, and the chosen one, has the same **L** / **R** badge for the nozzle that slot feeds ([#4119](https://github.com/maziggy/bambuddy/issues/4119)), so a pick on the other side is easy to spot. External spools have no badge, and with a Filament Track Switch the slots show the [inlet letter](ams.md#inlet-badges) instead. The printer's firmware decides at start-print whether the resulting `ams_mapping` is physically valid.

**Hotend-Rack Printers (H3C, P3C):**

On an H3C or P3C, AMS slot N (and external input N) feeds hotend N of the rack and no other, and the rack can hold hotends of different sizes and flows, for example a 0.2 mm Standard in position 2 and a 0.6 mm High Flow in position 4. Since 1.4.1 ([#3883](https://github.com/maziggy/bambuddy/issues/3883)) auto-match only picks a slot whose hotend has the size and flow (Standard, High Flow, TPU High Flow, TPU 2.85 mm or E3D High Flow) each filament was sliced for, as the file records them. The printer prints each filament from the hotend of the slot it is mapped to, whichever rack position the file placed it on, so any slot whose hotend fits will do.

- A slot whose hotend does not fit is never picked automatically, even when it holds the file's exact colour. Among the slots that fit (and their external inputs), the usual order applies (same filament variant and colour first, then a similar colour, then the same type)
- When no slot that fits holds the filament, the job is held for you to load it, and the queue names the hotend it needs by size and flow, for example `H3C needs PETG #61C680 (0.6mm High Flow hotend)`. It is not sent to another nozzle
- The print dialog marks a slot whose hotend does not fit with a warning, both when you pick one yourself and when the filament is only loaded in such slots, and the header reads **Wrong hotend**. A slot you pick yourself on another hotend is kept: the job is sent as you mapped it and is not checked again when it starts, as with a slot of another filament type. This covers the whole job, so its other slots are not checked again either, and it is not held for a spool that is too short
- Without such a pick, the slots are checked again when the job starts. If a mapped slot's hotend no longer fits (it was swapped since the job was queued), the job is matched again, and held if no slot fits. **Print anyway** sends it as mapped
- A file that names no hotend is matched as before, and so is a slot whose hotend the printer has not reported yet

**Nozzle-Rack Printers (H2C):**

The H2C's Vortek rack holds six hotends, and a multi-colour plate is sliced to use a different one per colour so it can skip the purge between changes. Since 1.2.6 ([#1784](https://github.com/maziggy/bambuddy/issues/1784)) each filament bound for the rack carries a **rack position** dropdown beside its AMS slot dropdown, listing all six positions with the nozzle each one currently holds. Positions are numbered exactly as on the printer and on the [nozzle rack card](monitoring.md) &mdash; 1 to 6.

- A position that is **empty**, or holds the **wrong diameter or flow type** for that filament, is shown greyed out with the reason rather than hidden, so looking for position 4 finds it
- The nozzle currently picked up onto the carriage is offered too. The firmware drops its rack position from its report entirely rather than sending a placeholder, but it is usually the position you want &mdash; it is the one the last print left mounted
- Filaments the slicer put in the **same group** share one hotend, so they share one dropdown; changing either changes both
- Filament on the fixed hotend keeps the plain **L** badge &mdash; there is no choice to make

You do not have to pick anything. Positions are assigned for you, preferring one already loaded with that colour so the print matches what is on the machine without moving any filament.

!!! warning "Positions are re-checked when the print starts"
    The rack can be re-loaded between queueing a print and running it, so the choice is verified again at dispatch. If a position you picked explicitly no longer holds a suitable nozzle, the print is **stopped** with a message naming the position and what it now holds, and the uploaded file is removed from the printer's storage so it cannot be started by hand from the touchscreen either. Edit the queued item to choose another position. A position that was assigned automatically instead falls back to letting the printer choose.

    Stopping is deliberate: printing from a hotend other than the one the plate was levelled with puts the first layer millimetres above the plate.

**Mixed Colours (P3C/H3C):**

Bambu Studio 02.09.02.62 can print *mixed* colours on the P3C and H3C: a project defines extra filaments that the slicer prints by alternating thin layers of physical ones, such as the five spools of a CMYKW kit. Since [#3901](https://github.com/maziggy/bambuddy/issues/3901) Bambuddy prints a file with mixed colours that was sliced in Bambu Studio.

- Only the physical filaments get an AMS slot dropdown. A mixed colour is never loaded, matched, force-colour-matched or charged; filament usage stays per physical filament
- Under the dropdowns, **Mixed filament** lists each mixed colour the plate prints: a swatch, then its recipe in the same colour names as the rows above, such as *Cyan 35% + Magenta 65%*. A gradient shows the colours it runs between and the range of the first one from bottom to top, such as *Cyan → Magenta 90% → 10%*
- The plate pickers, the model viewer and the printer's file manager add **+ N mixed** to a plate's filament count, and the archive lists each plate's mixed colours under its filaments
- The print goes out with one AMS mapping entry per project filament, up to 32 entries, `-1` for each mixed one, exactly as Bambu Studio sends it
- API clients find them as `mixed_filaments` on the plates endpoints (per plate) and the filament-requirements endpoints, apart from `filaments`

Slicing a project with mixed colours in Bambuddy is not supported yet; slice it in Bambu Studio and upload the sliced `.gcode.3mf`.

!!! tip "Stored Mappings"
    AMS mappings are saved when you add a print to the queue. When the print starts, Bambuddy checks the saved mapping against the trays the printer has loaded at that moment. If it still fits, it is used as saved, including any trays you picked by hand. If a slot now points at an empty tray or a tray holding a different material, the mapping is worked out again for that printer. That covers a spool moved after queueing, and a mapping that was made for another printer. A slot you deliberately put on a tray of another material in the mapping panel is kept as you chose it.

    When the same job is queued to several printers at once, each printer gets its own mapping, matched against its own AMS.

    A job queued for a model or a location (**Any P2S**) has no saved mapping. Its trays are matched, by material and colour, on the printer it is given when it starts. Moving a job from a printer to a model or location clears the trays picked for that printer, and any **Print Anyway** given for them.

!!! info "Preset match and colour match are separate judgements"
    The filament preset ID (`tray_info_idx`) names the **variant**, not an individual spool &mdash; `GFA00` is PLA Basic, `GFA01` PLA Matte, `GFA17` PLA Translucent, whatever colour the spool is. So the colour comes first: when your slice asks for black PLA Matte, a black PLA Basic spool is picked over a white PLA Matte one. The right variant only decides between spools of the same colour, or when no spool of that colour (or a similar one) is loaded. In that case the Matte spool is still picked over another PLA, and the slot shows the amber **Color mismatch** status rather than a green tick, so you can print anyway or pick another ([#3733](https://github.com/maziggy/bambuddy/issues/3733)). Since [#2687](https://github.com/maziggy/bambuddy/issues/2687) the auto-matched and manually-picked verdicts for a given tray always agree.

This is the same filament mapping panel used when reprinting from Archives, including the **Mapping** button that reuses a slicer-saved AMS pick — see [Reuse the slicer's saved mapping](archiving.md#reuse-the-slicers-saved-mapping).

**Prefer Lowest Remaining Filament:**

When multiple AMS spools match the same type and color, the auto-matcher normally picks the first one by slot order. Enable **Prefer lowest remaining filament** in Settings → Filament to instead select the spool with the least filament remaining. This helps consume partial spools before starting new ones, avoiding a buildup of nearly-empty rolls.

- Applies to queue scheduling, print modal pre-selection, and multi-printer mapping
- Unknown remain values (e.g. external spools without sensors) are treated as full and sorted last
- The matching priority chain is unchanged (tray_info_idx of the right colour > exact color > similar color > tray_info_idx of another colour > type-only) — sorting only affects which spool wins within the same tier
- Disabled by default to preserve existing behavior

### Plate Selection (Multi-Plate 3MF)

For 3MF files with multiple plates:

1. Click **Edit** on a queued item
2. Scroll to **Plate Selection** section
3. Browse plates with thumbnails and print times
4. Click to select the plate to print
5. Filament requirements update to show selected plate's filaments

!!! tip "Select Multiple Plates"
    When adding a multi-plate 3MF file to the queue, each plate has a **checkbox** for multi-select. Click individual plates to toggle them, or use the **"Select All / Deselect All"** button to quickly select every plate. Each selected plate is added as a separate queue entry (one per plate per selected printer), individually editable after creation. Multi-select is only available in add-to-queue mode — reprint and edit modes remain single-select.

!!! tip "A quantity per plate"
    Since 1.2.6 ([#342](https://github.com/maziggy/bambuddy/issues/342)) each selected plate of a multi-plate file carries its **own quantity**, so "plate 1 once, plate 2 twice, plate 3 three times" is one submission rather than three. The single global **Quantity** field is hidden for multi-plate files — the per-plate steppers replace it — and stays exactly as before for single-plate files. The result is a [batch order](#batch-orders) that records what you asked for, not just what it queued.

!!! tip "Single Plate per Queue Item"
    Each queue item prints one plate. To print multiple plates from the same file, select multiple plates when adding to queue, or add the file multiple times and select different plates each time.

### Cost Center

When [billing](billing.md) is enabled, every queued print must name a cost
center, and its estimated cost is held against that center's budget until the
print runs. The picker appears in the print dialog above the print options; a
job that would exceed the remaining budget is refused when you queue it, not
when it reaches the printer.

The queue and its history show each job's cost center next to the person who
queued it. **Edit** keeps the job on its cost center unless you pick another
one, also when you are not a member of that center.

Moving a job to another center needs the right to print with it. When editing
a job, admins can choose from every active center. The person who queued the
job must also be allowed to print with the new center, since that is checked
when the job starts, so a move to a center they can't use is refused, also for
an admin ([#4026](https://github.com/maziggy/bambuddy/issues/4026)).

### Label

A job can carry a label of your own, up to 100 characters, such as an order number ("Order #7652"). Type it in **Label** in the print dialog; **Edit** changes it, and [bulk edit](#bulk-edit-modal) sets or removes it on every selected job ([#3847](https://github.com/maziggy/bambuddy/issues/3847)).

- The queue card shows the label next to the file name.
- **Filter by label** above the queue shows only the jobs whose label contains what you type, on the Queue and History tabs.
- **Duplicate**, and the runs an order queues later, keep the label.
- When the job prints, the label becomes the note of that print. It shows with the print in the archive's run list, and the **Print Log** view on the Archives page finds the print by it.

### Remove the Sliced File Once It Prints

Printing a sliced file from the File Manager leaves the file there after the print, next to its copy in the archive. For a file you sliced only to print it once, tick **Remove from File Manager once it has started printing (the archive keeps a copy)** in the print dialog ([#3880](https://github.com/maziggy/bambuddy/issues/3880)).

- It is **off by default**, since it deletes a library file.
- The file is removed when the first job using it starts; the print's archive keeps its own copy, so it can be reprinted from **Archives**. Other queued jobs for the same file (a quantity above one, or several printers) print from that archive copy.
- It is offered for a single sliced file, to users who may delete that file (`library:delete_all`, or `library:delete_own` on their own files, the same check as **Delete** in the File Manager). It is not shown for files in an [external folder](file-manager.md#external-folders) (Bambuddy never deletes those), for jobs of several files or alternatives, or in the Printers page's direct print, which already removes its upload when you may delete it.

### Print Options

Configure printer settings for each queued print:

1. Click **Edit** on a queued item
2. Expand **Print Options** section
3. Set options as needed:

| Option | Description | Type | Default |
|--------|-------------|------|:-------:|
| Bed Levelling | Level the bed before print | Off / Auto / On | Auto |
| Flow Calibration | Calibrate flow before print | Off / Auto / On | Auto |
| Vibration Calibration | Reduce vibration artifacts | On / Off | On |
| Layer Inspect | Enable AI first layer inspection | On / Off | Off |
| Timelapse | Record timelapse video | On / Off | Off |
| Use AMS | Use AMS system for filament | On / Off | On |
| Nozzle Offset Calibration | Calibrate offsets between extruders (dual-nozzle printers only) | Off / Auto / On | Auto |

The print dialog also has a **Clears plate automatically** switch next to **Ask for Outcome**. It is not a printer setting but tells the queue that the file clears its own plate; see [Files and Jobs That Clear Their Own Plate](#files-and-jobs-that-clear-their-own-plate).

!!! info "Off / Auto / On"
    Bed levelling, flow calibration, and nozzle offset calibration are three-way
    options that mirror Bambu Studio:

    - **Off** — never run the calibration
    - **On** — force the calibration before every print
    - **Auto** — let the printer decide, skipping the calibration if it was done recently

    The remaining options (vibration, layer inspect, timelapse, use AMS) are simple On/Off toggles.

### Configurable Default Print Options

You can change the default values for print options so that every new print dialog starts with your preferred settings. Individual prints can still be overridden as needed.

1. Go to **Settings → Workflow → Printing**
2. Set the defaults for each option:

| Setting | Description | Type | Factory Default |
|---------|-------------|------|:---------------:|
| Bed Levelling | Level the bed before print | Off / Auto / On | Auto |
| Flow Calibration | Calibrate flow before print | Off / Auto / On | Auto |
| Vibration Calibration | Reduce vibration artifacts | On / Off | On |
| First Layer Inspection | Enable AI first layer inspection | On / Off | Off |
| Timelapse | Record timelapse video | On / Off | Off |
| Nozzle Offset Calibration | Calibrate offsets between extruders (dual-nozzle printers only) | Off / Auto / On | Auto |

These defaults apply to:

- The **Print** dialog, as the starting values of its toggles
- Jobs added without a dialog: File Manager's **Add to queue**, the webhook (`/webhook/queue/add`) and pipeline runs
- Plates sent to a virtual printer in queue mode, for every option the slicer did not send

!!! tip "Per-Print Override"
    Defaults are just starting values. You can still toggle any option on or off for each individual print before submitting.

---

## :material-content-copy: Batch Grouping

Bambuddy groups related queue items into a single **collapsible row** with aggregate stats. Three ways to create a batch:

### Auto-grouping: Multi-plate prints

When you queue multiple plates from one source 3MF in a single submission (multi-plate selection or model-based assignment to a single printer), Bambuddy automatically creates a batch named e.g. `MyModel - 3 plates` and assigns every queued plate to it.

### Auto-grouping: Batch print quantity

1. Open the **Print** dialog
2. Set the **Quantity** field to the number of copies (default: 1). On a multi-plate file this control is per plate instead
3. Submit &mdash; Bambuddy creates one queue item per copy, all in the same batch

Any submission that produces more than one run from a single file becomes a [batch order](#batch-orders) with per-plate targets, so it can tell you what it still owes.

### Batch Behavior

- Every copy is inserted into the queue and handled by the scheduler
- **ASAP** copies are added at the top of the queue
- **Queue** copies are added at the end of the queue
- **Schedule** copies wait in the queue until their scheduled time
- **Manual Start** items stay staged until you release them
- Batch items appear on the queue page with a **batch badge** showing the group
- In **direct print** mode, the first copy prints immediately and the remaining copies are queued under the batch
- In **queue/schedule** mode, all copies are added to the queue together
- Combined with multi-printer selection, quantity applies per printer

### Manual grouping: Group as batch

Pick any unrelated items and stitch them together as a batch:

1. Select **2 or more pending items** that are NOT already in a batch (checkboxes on the left of each row)
2. The selection bar at the top of the queue gains a **Group as batch** action
3. Click it &mdash; an empty batch is created, every selected item is assigned to it, and they collapse into one parent row

### How a batch looks

- The **batch parent row** shows the source file name, aggregate item count, total estimated time, total filament weight, and a chevron to collapse / expand the children
- Children are indented under the parent with a cyan left border
- Inside an expanded batch, children remain individually draggable, but only within the batch (you can't drag a child out without ungrouping first)
- Per-batch collapse state is persisted in `localStorage` so it survives reloads

### Moving a batch in the queue

The batch parent row has its own drag handle (next to the collapse chevron). Grab it to reorder the entire group as one unit &mdash; the drop ghost shows the batch name and copy count, and every child item lands contiguously at the new position. Works while the batch is collapsed or expanded; collapsed batches no longer act as obstacles for adjacent items.

### Ungroup

To break a batch back into individual items:

1. Click the **Ungroup** action on the batch parent row
2. All items the caller owns lose their batch association and become independent queue items again
3. If no members remain, the batch row itself is deleted

You can also cancel an entire batch at once &mdash; **Cancel Remaining** on the [Batches tab](#batch-orders), or the API endpoint (see [API Access](#api-access) below). Either way the batch's pending items are cancelled and the batch is marked cancelled; items that already ran are left alone. The action is offered for any active order, including one with nothing left pending to cancel &mdash; closing an order out is the point, and an order that can no longer produce what it owes is exactly the one that needs it.

### History batches

Sibling history rows from the same batch collapse into one parent with **status-rollup chips** &mdash; e.g. `3 OK / 1 failed` &mdash; and the latest activity timestamp. The chips link straight to the per-archive Print Log for the underlying file.

### Loading older history

History shows the 50 most recent prints first. If you have more, a **Show more** button below the grid loads the next 50 (with a `Showing X of Y` count), and keeps loading in pages until the whole history is on screen. Changing the sort or the location filter resets the view to the first page.

---

## :material-clipboard-list: Batch Orders

Grouping tells you which queue items belong together. An **order** additionally records **how many runs of each plate you wanted** &mdash; and that difference is what lets it tell you a print still needs doing after one burned.

The **Batches** tab on the Print Queue page is where orders live. It is a separate tab because an order outlives the queue that produced it: once its runs finish they leave the active queue entirely, so the Queue tab and the History tab each hold only half the picture.

### Linking to one order

`/queue?batch=<id>` opens the Batches tab with that order highlighted and scrolled into view, whatever its status. Bambuddy Orders uses this for its **In Bambuddy** links.

### What an order tracks

| Column | Meaning |
| --- | --- |
| **Target** | How many runs of this plate you asked for |
| **Done** | Runs that completed |
| **Still owed** | Target minus everything that is queued, printing or done |
| **Failed** | Runs that burned. These do **not** count towards the target |
| **Cost** | Material plus energy plus [printer wear](statistics.md#printer-wear-cost), measured from the runs that actually happened |

A failed, cancelled or skipped run does not satisfy a target. That is deliberate: if two parts are wanted and one fails, the order still owes one, and says so. A cancelled *order* is left alone entirely &mdash; cancelling is you saying you no longer want the work.

### Queueing what is still owed

An order dispatches everything immediately when you create it, so the default flow is unchanged. When runs are outstanding &mdash; because one failed, or because you raised a target later &mdash; the order shows a **Queue N remaining** button, and each plate row has its own **Queue remaining** for a single plate.

New items are copied from the most recent run of that plate in the same order, so they inherit the printer or model target, AMS mapping, filament overrides, print options and cost centre you originally chose. They are appended to the end of the relevant printer's queue, never inserted ahead of work already lined up.

With [billing](billing.md) on, queueing the remaining runs is checked like adding them by hand: it is refused when you may not print with the cost centre, when the copies have none, or when its budget cannot cover every copy. Nothing is queued in that case.

!!! note "One run has to exist first"
    Because settings are copied from an existing run, a plate with no run to copy from has nothing to dispatch &mdash; either because its target was raised from zero and it has never been queued, or because every run it had was removed from the queue. Bambuddy says so rather than offering an action that cannot work: that plate's row reads **Nothing left to copy settings from** in place of its **Queue remaining** link, the order says how many of the runs it owes are in that state, and the **Queue N remaining** button counts only what can actually be queued. Queue that plate once from the file and the rest dispatches from the order as normal.

    One such plate does not block the others. Dispatching the whole order queues every plate that can be copied and skips the ones that cannot. Asking for a stranded plate on its own still fails, and names the plate it means.

### Removing a run from an order

Removing a queued run that belongs to an order **cancels it rather than deleting it**, when it is the last run left for its plate. That row is the only record of the settings the order would copy to produce the rest, so deleting it would leave the order owing a print it could never make. A cancelled run does not satisfy a target, so nothing changes about what the order says it owes &mdash; it simply stays able to produce it.

The run stays visible in history as cancelled, and the queue says what happened rather than reporting a removal that did not occur. **Clear history** leaves those rows in place for the same reason, and reports how many it kept.

This applies only to the last run of a plate in an order that is still active. A run with a surviving sibling is removed outright, so is one belonging to a cancelled order, and so is a run that already **completed** &mdash; rewriting a finished run as cancelled would falsify what the order actually produced.

### Cost

Cost is **measured, not estimated**. Each finished run's material, energy and printer wear cost is attributed to the order through the queue item that produced it, so a reprint of the same file outside the order never lands in its total. Multi-plate orders get each plate's own cost rather than the whole file's.

Until an order has completed at least one run there is no honest number, so the cost reads as unknown rather than as `0.00`. Once runs complete, the remaining-cost estimate is their observed average multiplied by what is still owed.

### Status

An order is **active** until every target is met and nothing is still in flight, at which point it becomes **completed** &mdash; recorded the moment its last run lands, not the next time somebody opens the page. Raising a target on a completed order reopens it. **Cancel Remaining** cancels the order's pending items and marks the order cancelled; a cancelled order is never reopened automatically. It is available for any active order, with or without pending items, because it is the only way to retire an order you no longer want.

A grouping (rather than an order) whose every item was cancelled one at a time is marked **cancelled** too. It is finished, but nothing was produced, so calling it completed would be false. This does **not** apply to orders: an order states its intent independently of its runs, so cancelling every run still leaves it owing the work and still offering to queue it again.

A grouping whose jobs ended with failures and printed nothing (all failed, or failed and cancelled) is marked **failed**. It is finished too, and neither completed nor cancelled describes it. Adding a job to it opens it again. Orders are not marked failed: a failed run leaves them owing it, as above.

### Filtering the list

The Batches tab opens on **Active** and offers **Completed**, **Failed**, **Cancelled** and **All**. Batches with neither queue items nor per-plate targets are never listed &mdash; those are empty shells, left behind when a grouping's items were deleted along with their source archive, and they have nothing to show, track or dispatch. A newly created order *is* listed before its first run is queued, because its targets already say what it owes.

!!! info "Batches created before 1.2.6"
    Existing batches have no per-plate targets and are labelled **Grouping only**. They still show progress and cost, but they have nothing to dispatch &mdash; they only ever knew what was queued, not what was wanted.

!!! warning "The first start after upgrading closes out old batches"
    `completed` did not exist as a batch status before 1.2.6, so **every batch created since batch grouping shipped is still marked active**, however long ago its last print finished. Left alone, the Batches tab would open on months of accumulated history &mdash; on the development install it was 73 of them, going back four months.

    Bambuddy therefore re-evaluates active batches at every start and closes out the ones that are finished: those whose runs all completed become **completed**, groupings whose items were all cancelled become **cancelled**, and groupings that produced nothing but failures become **failed**. Only batches with nothing queued or printing are considered, so work in flight is never touched. The pass is safe to repeat &mdash; it also catches an order whose last run finished while Bambuddy was stopped.

---

## :material-sort-ascending: Shortest Job First (SJF)

Prioritize shorter print jobs so more jobs complete sooner.

### Enabling SJF

1. Go to the **Queue** page
2. Click the **SJF** badge in the pending queue header (next to the sort dropdown)
3. The badge turns green when active

### How It Works

When SJF is enabled, the scheduler picks the shortest pending print for each printer instead of following FIFO order. Jobs pinned to a printer and "Any <model>" jobs that can run on it are compared together:

1. **Jumped items first** — jobs that were previously skipped get top priority (starvation guard)
2. **Shortest duration next** — among remaining items, the shortest print time wins
3. **Position as tiebreaker** — equal-duration items use their original queue position

The queue page automatically reorders to show the scheduler's actual execution order when SJF is active, and the [Timeline](#timeline-view) chains its bars in the same order &mdash; so what you see queued is what will run.

### Starvation Guard

Without protection, a long job could be postponed indefinitely as shorter jobs keep arriving. SJF includes an automatic fairness mechanism:

- When a shorter job jumps ahead of a longer one, the longer job is flagged as "jumped" &mdash; also when one is pinned to the printer and the other is an "Any <model>" job
- A jumped job **cannot be skipped again** — it moves to the front of the queue on the next cycle
- This guarantees every job eventually prints, regardless of duration

### Requirements

- Print duration must be available in the 3MF metadata (the `prediction` field in `slice_info.config`)
- Items without a known print time are sorted last
- A job with [cross-model alternatives](#cross-model-alternatives) is ordered by its **shortest** version that can print until a printer picks one, although its row shows the longest
- SJF applies independently per printer — each printer's queue is sorted separately

!!! tip "When to Use"
    SJF is ideal for print farms with a mix of short and long jobs. If your queue has ten 8-hour prints and someone adds a 20-minute job, SJF moves it to the front instead of waiting 80+ hours.

---

## :material-filter-check: Loaded Filament First

By default a job whose filament is not loaded is held (or staged for a manual start), and a job pinned to that printer keeps the others behind it waiting. **Loaded Filament First** ([#3587](https://github.com/maziggy/bambuddy/issues/3587)) turns this around: the jobs whose filament is loaded run first, and the others wait without blocking anyone.

### The Setting

**Settings → Workflow → Filament Matching → Loaded Filament First**

| Setting | Default | Description |
|---------|:-------:|-------------|
| **Run jobs whose filament is loaded first** | Off | Turns the mode on |
| **Maximum wait (hours)** | 48 | 1 to 8760. After this time a skipped job gets priority. Leave empty for no limit. The field is disabled while the mode is off |

It takes effect on the next scheduler pass, with no restart. With the mode off, the queue works exactly as before.

### How Skipping Works

With the mode on, a job whose filament does not fit is **skipped** instead of staged. That covers:

- a slot with no matching spool on the printer (**No matching material/color**)
- **Force color match** with no tray in that colour. For a job on a specific printer, a colour without Force color match is a preference, as before: the job prints with a similar spool and is not skipped
- a spool with too little filament left

A skipped job:

- stays **pending**, is not staged, and needs no click
- does **not** hold its printer. A later job for that printer starts, if its filament fits
- starts **by itself** once its filament fits, for example after you load the spool
- shows why on its row, for example **Waiting for filament: PLA #7D6556 · priority in 5 h**
- names a spool that is too short by its material and color, its slot, the grams left and the grams the job needs: **Waiting for filament: PLA Sakura Pink in A4 (20 g left, needs 300 g)** for a job on a specific printer. A job for any printer of a model names each printer first: **Waiting for filament: X1C-2: PLA Red in A1 (40 g left, needs 120 g); X1C-3: PLA Red in B2 (15 g left, needs 120 g)**. The color is the name of the spool in that slot in your [inventory](inventory.md) or in [Spoolman](spoolman.md), as you know it ([#4178](https://github.com/maziggy/bambuddy/issues/4178)). If the spool has no color name, it is the one picked for the job, or the color catalog's name for the sliced color; without any of these, only the material is shown. The [To Do List](#to-do-list) and the notification use the same name. When the weight left is not known, it reads **(needs 300 g)**. The grams follow the spool, and you are still notified only once
- keeps saying so while its printer is busy. A spool that is too short is named next to the printer's own reason, for example **Waiting for filament: PLA Sakura Pink in A4 (0 g left, needs 260 g) | Busy: A1 rechts**, and stays on the [To Do List](#to-do-list), since the job would only wait again once the printer is free. For a job on a specific printer, a filament that is not loaded is named the same way, with or without a short spool, also while the printer is kept free for a job with priority ([#4077](https://github.com/maziggy/bambuddy/issues/4077)). The same goes for a printer waiting for its plate to be confirmed, out of plates, or held by a sensor. A printer that is busy, with the job's filament loaded and enough of it, reads only **Busy**

A job skipped only because a spool is too short can still be printed on purpose, for example when you will swap the spool when the printer pauses, or the weight in the inventory is too low. Its row has a **Print Anyway** button ([#3659](https://github.com/maziggy/bambuddy/issues/3659)), with the same permission as Start. It asks the same **Insufficient filament** question as Start on a staged job: the slot, the grams left and the grams needed, and for a job queued for any printer of a model, each printer of the model that has the filament loaded but too little of it. Once you confirm, the job no longer waits for the spool: a job on a specific printer starts there once the printer is free, and an "any model" job goes to the first free printer that has its filament loaded. A job whose filament is not loaded at all has no Print Anyway: load the spool, and it starts by itself. The same goes for a job on a specific printer that waits for a short spool and also for a filament that is not loaded: its row names both, for example **Waiting for filament: PETG #2850E0, PLA Red in A1 (196 g left, needs 505 g)**, and Print Anyway appears once only short spools are left ([#3966](https://github.com/maziggy/bambuddy/issues/3966)). A job with versions for several printer models names the short printers of each model.

The queue order is never changed. A skipped job keeps its position, and the scheduler simply takes the next job that can run.

### Maximum Wait and Priority

The wait is counted from the time the job was queued, or from its scheduled start if that is later. When the maximum wait is over, the row reads **· has priority** and the job gets priority:

- Its printer is **kept free** for it. Jobs behind it no longer take that printer, so the printer is ready when you load the spool
- You get one [Job Waiting](notifications.md#print-queue-events) notification
- The job still starts by itself as soon as its filament fits

**Kept-free printer.** A job pinned to a printer keeps that printer free. A job for a printer model ("Any &lt;model&gt;") keeps free the **first idle printer in the configured order** ([Choosing the Pick Order](#choosing-the-pick-order)), which is the printer it would get if its filament were loaded. Later queue items for that printer read **Busy: \<printer\> (kept free for a job waiting for filament)**.

With **Maximum wait** empty there is no limit: a skipped job never gets priority and never keeps a printer free. You are notified once, when the job starts waiting.

### Notifications

The **Job Waiting** notification is sent **once** for a skipped job, not on every pass:

- with a maximum wait: when the job gets priority
- with no limit: when the job starts waiting

During the wait before priority nothing is sent. The row already shows the countdown.

### Working With Other Features

| Feature | What happens |
|---------|--------------|
| [Shortest Job First](#shortest-job-first-sjf) | Unchanged. SJF decides the order, and a skipped job is passed over like any job that cannot run |
| **Print Anyway** | Unchanged. A job set to print anyway is not skipped for filament |
| Staged jobs | Unchanged. A job already staged (**Start** by hand) stays staged. The mode does not stage anything new for filament |
| Plate-clear confirmation, [Require previous success](#queue-status) | Unchanged. A printer that waits for its plate to be confirmed is not the one kept free; the [per-printer setting](#a-different-setting-per-printer) is respected |
| Filament rules of a group | A job that is held because its creator's group may not print with a filament is **not** a job waiting for filament. It gets no countdown, no priority and no kept-free printer, and reads as with the mode off |
| [Smart plugs](#smart-plug-automation) | A pinned job whose printer is off behind an **Auto Power On** plug does not switch the printer on while the trays the printer last reported lack a filament type it needs or a colour set to **Force color match**. A preferred colour does not keep it off, because the printer would print it with a similar spool. Without a tray reading the printer is switched on as before |

### Example

Printer **P1** has black PLA loaded. The queue holds three jobs, all pinned to P1, with a maximum wait of 4 hours:

1. **Job A**, white PLA with **Force color match**
2. **Job B**, black PLA
3. **Job C**, black PLA

1. A is skipped: **Waiting for filament: PLA #FFFFFF · priority in 4 h**. P1 stays free.
2. B starts on P1. C waits behind it as usual.
3. B and C finish. A is still waiting, and nobody loads white PLA. After 4 hours A reads **· has priority** and you get one notification. P1 is now kept free: a new black job D shows **Busy: P1 (kept free for a job waiting for filament)**.
4. You load white PLA on P1. A starts by itself. D starts after it.

If you had loaded the white spool during step 1, A would have started right away.

!!! warning "Good to know"
    - **A fully busy fleet keeps nothing free.** A job with priority reserves a printer only when it is idle. The first printer that becomes idle is kept free on the next pass, and the priority job wins it
    - **One printer is kept free for one job at a time.** If a second priority job needs the same printer, it shows **Busy** until the first one has started
    - **Turning the mode on with an old backlog** gives jobs that have been queued longer than the maximum wait priority at once
    - **No spool, no print.** The mode does not load filament for you. A job without a fitting spool waits, with or without priority

---

## :material-nfc-variant: Read New AMS Spools Before a Job

The AMS notices a spool you put in while it prints, but it does not read the spool's RFID tag: it cannot move filament during a print, and it does not catch up afterwards. The slot stays unidentified until someone presses **Re-read RFID**, and the next queued job is matched against a slot the printer cannot name. With this setting ([#3131](https://github.com/maziggy/bambuddy/issues/3131)) the queue has those spools read before the job starts.

### The Setting

**Settings → Workflow → Filament Matching → Read New AMS Spools Before a Job**

| Setting | Default | Description |
|---------|:-------:|-------------|
| **Read spools loaded during a print before the next job** | Off | Turns the read on |

It takes effect on the next scheduler pass, with no restart. With it off, nothing changes.

### What Happens

Before the queue uses an idle printer, it looks at the printer's AMS units, if a waiting job could go to that printer: one pinned to it, or one for any printer of its model. A slot is read when the AMS reports it as **holding a spool it has not read**. That is exactly a spool loaded during a print. Then:

1. The slots are read one at a time, as **Re-read RFID** does it, and each read slot gets its K-profile again
2. The printer is held meanwhile. Jobs pinned to it read **Busy: \<printer\> (reading AMS spools)**. A job for any printer of the model can go to another printer that fits, or waits
3. When the read is over, the next queue pass starts right away and matches the jobs to the spools as they are now

This happens before jobs are matched to printers, so a job for any printer of a model whose filament is the spool just loaded finds it there.

A job staged for a manual start or scheduled for later does not start a read. Its printer is read when it is about to go out.

### It Never Holds a Job

- **Filament loaded:** the AMS cannot read with filament in the path, so nothing is tried and the queue goes on
- **Limits:** about two minutes in all, 25 seconds per slot and eight slots. A slot that is not read in time is left as it is, and the jobs go on
- **Tried once:** a slot that did not read is not tried before every job. It is tried again once the printer has printed, or when the spool is taken out
- **A print starting** on the printer, or the printer disconnecting, ends the read
- **Drying:** an AMS that is drying is not read; it is read once the cycle ends. A scheduled drying that is due during a read starts after it
- **A spool without a tag** that the AMS has already tried to read counts as read. It is not read again, so the AMS never moves for a spool it cannot identify

!!! tip "Seeing what it did"
    Each time the queue has a printer's AMS read, it writes one line to the log with the AMS bitmasks and the slots it found, and one when the read is over with how many slots were read. No such line means there was nothing unread on an idle printer a job could use.

---

## :material-code-tags: Auto-Print G-code Injection

Inject custom G-code at the start and/or end of prints for third-party bed-clearing systems like Farmloop, SwapMod, AutoClear, and Printflow 3D.

### Configuring Snippets

1. Go to **Settings → Workflow → Printing**
2. Find the **G-code Injection** card
3. For each printer model you use, enter:
    - **Start G-code** — injected at the end of the printer's startup block, immediately before the first print move (matches where a slicer-side custom-start-gcode would land)
    - **End G-code** — appended after the last line of the print's G-code
4. Changes save automatically when you click out of the text field

Only printer models that you have connected appear in the list.

### Placeholders

Snippets can reference values from the print's 3MF header using `{name}` placeholders. These are resolved per print, so a snippet that drops the head to the top of the model works regardless of how tall the model is:

| Placeholder | Resolves to | Example |
|---|---|---|
| `{max_layer_z}` | Top-layer Z height of the print, in mm | `G1 Z{max_layer_z} F600` → `G1 Z16.00 F600` |
| `{max_print_height}` | Alias for `{max_layer_z}` | same |
| `{total_layer_number}` | Total number of layers | `; layers={total_layer_number}` → `; layers=80` |
| `{total_layers}` | Alias for `{total_layer_number}` | same |
| `{total_filament_weight}` | Total filament weight in grams | `; weight={total_filament_weight}g` → `; weight=36.55g` |
| `{total_filament_length}` | Total filament length in mm | |

Beyond the named placeholders above:

- **Any header key works** — any key from the 3MF's `; HEADER_BLOCK_START` block is addressable directly (lowercased, spaces → underscores, `[units]` suffixes stripped)
- **Typos stay verbatim** — unknown placeholders are left in the snippet as-is and a warning is logged; a typo never silently expands to an empty string

!!! warning "Always use `{max_layer_z}` for Z moves"
    Hard-coding `G1 Z1` (or worse, leaving `Z` parameter empty) at end-of-print can damage prints, the print head, or push the AMS up off the printer when the model is taller than expected. Always use `{max_layer_z}` for end-of-print park moves.

### Enabling Per Queue Item

1. Open the **Print** dialog or edit an existing queue item
2. Check **Inject auto-print G-code**
3. Submit — the queue item shows a green **G-code** badge

When the scheduler dispatches the print:

1. Looks up the G-code snippets for the target printer's model
2. Resolves any `{placeholder}` values from the 3MF header
3. Creates a **temporary copy** of the 3MF with the snippets injected at the anchors below
4. Uploads the modified copy via FTP
5. Cleans up the temporary file after upload

**Where the snippets land:**

| Snippet | Inserted at | Why there |
|---------|-------------|-----------|
| **Start** | Just before `; MACHINE_START_GCODE_END` | Runs after the printer's own startup block — the same spot a slicer-side custom-start-gcode would land |
| **End** | Just before `; EXECUTABLE_BLOCK_END` | Keeps the snippet *inside* the executed block, so the printer doesn't ignore G-code placed after this marker |

!!! info "Original Files Unchanged"
    Injection never touches your archive or library files — all of this happens on a throwaway temporary copy that exists only for the upload. On that copy, the plate's `.gcode.md5` sidecar is recomputed to match the new bytes, so firmware that validates the checksum still accepts the file.

### Enabling Per Virtual Printer

For [Virtual Printer](virtual-printer.md) queue-mode setups you don't tick each queue item by hand — opt the whole VP in instead:

1. Open the **virtual printer card** (queue mode)
2. Turn on **G-code injection** (off by default)

From then on:

- Every Bambu Studio **Send** / VP upload to that VP is queued with injection enabled — the per-model start/end snippets fire without any per-item edits
- It's a no-op when no snippets are configured for the target printer's model

### Quantity

When reprinting with quantity > 1, what happens depends on the **Inject auto-print G-code** checkbox:

- **Unticked** — the first copy prints immediately and the remaining copies are queued.
- **Ticked** — *all* copies are queued instead, so every one is injected by the scheduler. This matters for auto-eject: a directly-dispatched first copy would skip injection and stay stuck on the plate, blocking the copies queued behind it.

!!! warning "Re-tick injection when you repeat a print"
    The injection setting is **not** carried over when you reprint a finished print — the **Inject auto-print G-code** checkbox starts **unchecked** every time. (Editing a still-pending queue item, **Duplicate** and **Re-queue** keep its setting.) So if you repeat a print straight from the queue and want injection again, remember to tick the box once more in the dialog.

---

## :material-drag: Drag and Drop Ordering

Reorder prints in the queue:

1. Hover over a queued print
2. Grab the drag handle :material-drag:
3. Drag to new position
4. Release to reorder

Prints execute in order from top to bottom.

This is one order for the whole queue, whatever each job is queued for. A job pinned to a printer and an "Any P2S" job compete for the same printer, and whichever is **higher in the list** gets it. A job that can't start yet, for example because its printer is busy, does not hold up the jobs below it on other printers.

!!! note "Since 1.2.6b1 ([#3200](https://github.com/maziggy/bambuddy/issues/3200))"
    Earlier versions sorted by target first: on SQLite an "Any <model>" job always won a printer over a job pinned to it, and on PostgreSQL the pinned job always won, wherever you had dragged them. New jobs now go to the end of the whole list, not the end of their printer's part of it.

### Multi-drag

Move several items as a contiguous block:

1. Tick the checkboxes on **2 or more pending items**
2. Grab the drag handle on **any one** of the selected items
3. A **+N ghost** follows the cursor showing how many items are moving
4. Release at the target position &mdash; the whole selection lands as a contiguous block in selection order

Multi-drag works across batches and unrelated items; the batch parent stays with its children (a batched child can only be moved within its batch, see [Batch Grouping](#batch-grouping)).

---

## :material-clock-outline: Scheduling

### Immediate Prints

Add to queue without a schedule - prints start when:

- Printer is idle
- Previous prints complete
- No scheduled prints are pending

### Scheduled Prints

Set a specific start time:

1. Click **Schedule** on queued print
2. Choose date and time
3. Print starts at scheduled time

### Schedule Priority

Scheduled prints take priority:

1. Check for scheduled prints at scheduled time
2. If none, check immediate queue
3. Start next print

### Queue (Staged Prints)

Stage prints without automatic scheduling:

1. In the **Print** dialog, select **Queue**
2. Print shows with purple **Staged** badge
3. Print won't start automatically
4. Click :material-play: **Play** button to release to queue

Use Queue Only to:

- Prepare print batches before activating
- Stage prints across multiple printers
- Review and approve before printing starts
- Build a queue without immediate execution

!!! tip "Batch Workflow"
    Add multiple prints with Manual Start, review the order, then release them one by one or all at once.

!!! info "Scheduled and staged"
    **Require manual start** is offered under **Schedule** as well as **Queue**. A scheduled job with it ticked waits until its time and then for your **Play**, instead of starting on its own. Opening **Edit** on a staged job shows the box ticked under either option, so switching a staged job (one from a virtual printer, say) to **Schedule** keeps it staged until you untick it.

!!! note "Jobs that wait for review"
    For users without **Print Without Review**, every job waits like this, shown as **Waiting for review**, and only someone who can manage all queue jobs can start it. See [Jobs That Wait for Review](authentication.md#jobs-that-wait-for-review).

---

## :material-fire: Preheat & Heat Soak

Heat the bed (and the chamber, on supported printers) and hold at temperature before each queued print starts. Useful for engineering filaments — PA, ABS, PC, PETG-CF — where adhesion and warp depend on a warm chamber.

Bambuddy waits between the FTP upload and the `start_print` command, so the heat-soak runs while the printer is otherwise idle rather than burning print time. M191 (wait-for-chamber-temp) is silently ignored by Bambu firmware, so slicer-side "wait for chamber" lines in start G-code do not work — orchestrating this from the queue side is the only place it works.

### Global defaults

Settings → **Workflow** → **Printing** → **Preheat & Heat Soak** card.

| Setting | Default | Range | Purpose |
|---------|--------:|-------|---------|
| Enable preheat & soak | Off | — | Default for new queue items. Per-print override flips the decision per item — see below. |
| Per-filament chamber target (°C) | per-type defaults | 0–65 each | Map of filament type → chamber temperature. Bambuddy picks the **max across the slots this print uses**, so a plate printing PA and PLA together chooses PA's 50, not PLA's 0. A print whose slots all derive 0 — PLA, PETG, TPU, PVA — skips preheat entirely and dispatches immediately, with the feature left on. See [Which slots count](#which-slots-count). |
| Max wait (seconds) | 900 | 60–3600 | Hard cap on the chamber warm-up phase before falling through to the soak phase. Stops a cold room from stalling the queue indefinitely. |
| Soak (seconds) | 300 | 0–1800 | Hold time at temperature after the chamber reaches the target (or max-wait elapses). 0 = no soak. |
| Keep bed warm between prints | Off | — | Hold the bed hot between consecutive chamber-heated prints so the chamber does not cool while you clear the plate — see [Keep bed warm between prints](#keep-bed-warm-between-prints). |
| Keep-warm bed temperature (°C) | 90 | 40–110 | Bed temperature used whenever the bed's job is heating the chamber rather than a print. A higher bed temperature from the print file always wins. |
| Stop keeping warm after (minutes) | 120 | 5–480 | Safety cap on the keep-warm hold. If the plate is not cleared within this time the heaters are switched off. |

#### Which slots count

Only the AMS slots the print actually loads. Bambuddy reads the AMS mapping it sends to the printer with the job, so a plate that prints from the PLA in slot 2 derives its chamber target from that slot alone — an ASA spool parked in slot 3 for a later job has no effect on it.

Two cases fall back to reading **every** loaded slot, because there is no per-slot statement to go on:

- The print feeds from the external spool with no mapping at all.
- The mapping has not been resolved yet — usually a print queued before the printer reported its AMS contents.

An external spool *is* read when the mapping names it, so an ABS print fed from the back of the printer gets its chamber preheat like any other.

!!! note "Prints sent through a Virtual Printer"
    A mapping captured from BambuStudio or OrcaSlicer records the external spool the way the slicer does — the same value it uses for a slot the plate does not print. Those two cannot be told apart, so a print that draws from **both** the AMS and the external spool derives its chamber target from the AMS half only. Set a **Chamber target override** on the print if the external spool is the one that needs the heat.

#### When preheat does nothing at all

A chamber target of 0 derived from the filament map means the materials this print loads want no chamber conditioning, so there is nothing to soak for — and the whole stage is skipped. The print dispatches immediately even with the feature enabled, which is what you want on a farm that runs mostly PLA with the occasional ABS job: leave the toggle on and only the prints that need the heat pay for it.

The one thing the skip still does is put the airduct flap back to **cooling** on the models that have one, so a PLA print following an ABS print does not inherit the closed flap.

This applies to the map's 0, not to an explicit one. A **Chamber target override** of 0 on a print, or a per-print Preheat override of **On**, still heats the bed and runs the soak — see [Per-print override](#per-print-override).

The bed target is normally read from the print file's `bed_temperature` metadata — no manual override. If the file has no parseable bed temperature, the behaviour depends on the chamber:

- **The print needs chamber heat** — the bed is heated to the **Keep-warm bed temperature** above, because on most printers the bed *is* how the chamber gets warm. Preheat's bed target only applies while the file uploads; the print's own G-code sets the real bed temperature the moment it starts.
- **The print needs no chamber heat** — the preheat stage is skipped and the print starts immediately. No bed temperature is invented for the print itself.

#### Bundled per-filament defaults

| Filament | Chamber °C | Notes |
|----------|-----------:|-------|
| PLA, PETG, TPU, PVA | 0 | No chamber preheat needed; warm chamber can hurt PLA. |
| PETG-CF | 40 | Modest warm-up improves layer adhesion. |
| ABS, ASA | 45 | Warm-up reduces warping on enclosed printers. |
| PA, PC, PC-FR | 50 | Engineering filaments — chamber warmth is load-bearing. |
| PA-CF | 55 | Carbon-filled nylon prefers a hotter chamber than plain PA. |
| Other / unmapped | 0 | Default fallback for filament types not in the map. |

Edit any row to retune for your local conditions; the Reset button reverts to these bundled values.

### Per-print override

The `Print Options` panel in any print / queue-edit dialog has a **Preheat & Heat Soak** sub-section:

| Override | When to use |
|----------|-------------|
| **Inherit** (default) | Use the global master toggle. The most common case. |
| **On** | Force preheat for this print even when the global is off — useful for a one-off ABS print on an otherwise PLA-only farm. |
| **Off** | Force preheat off for this print even when the global is on — useful for a quick PLA test or a print where you've already pre-warmed the printer manually. |

The **Chamber target override** field (shown when override ≠ Off) accepts an explicit °C target (0–65) that bypasses the per-filament map. Leave blank to use the per-filament derivation. Setting it to **0** explicitly disables the chamber phase for this print while keeping the bed phase + soak timer active — this is how you ask for a bed-only preheat, and it is the difference between a 0 you typed and a 0 the filament map derived, which skips the stage outright.

The 65 °C ceiling is the highest any Bambu chamber heater reaches — the H2 series (H2C / H2D / H2D Pro / H2S), the H3C and X2D. X1E tops out at 60 °C and its firmware clamps anything above that, so the ceiling is shared rather than per model (the per-filament map is global, not per printer).

### Per-printer behaviour

Bambu printers have three distinct hardware tiers for chamber heat, and the preheat stage branches on the connected printer's model:

| Printer | Chamber sensor | Chamber heater | What happens |
|---------|:---:|:---:|--------------|
| H2C, H2D, H2D Pro, H2S, H3C, X2D | yes | yes (with cooling/heating airduct) | The airduct flap is flipped to match the resolved chamber target (heating for engineering filaments, cooling for PLA-style prints) **before** `M141` is dispatched. The H3C only heats with the flap on heating, which a chamber target always sets. Then `M141` fires, the stage waits for the chamber sensor to reach the target (within 2 °C) or for max-wait to elapse, then soaks. |
| X1E | yes | yes (no airduct flap) | `M141` is dispatched directly — X1E has the chamber heater but no flap toggle, the warm-air recirculation is fixed. Same wait + soak logic as the H-series. |
| X1C | yes | **no** | No `M141` (it has no effect — these printers cannot actively heat the chamber). The bed is the only heat source; the stage polls the chamber sensor and considers the phase satisfied when the sensor reaches the target via bed radiation. Radiant warm-up on a cold X1C to ABS-friendly temps is 20–30 min — the max-wait cap is a hard ceiling, the stage falls through to soak when it elapses. |
| P2S, P3C | yes | **no** (but has cooling/heating airduct) | Same as X1C — bed radiation only, no `M141`. The airduct flap is still flipped to match the chamber target so the right airflow is in place during the radiant warm-up + soak. |
| P1S, P1P, A1, A1 Mini | **no** | **no** | No chamber sensor exists on these models — the `chamber_temper` MQTT field they report is meaningless and is ignored. The stage heats the bed and runs the soak timer; the soak duration is the only control that matters for these printers. |

Every row above describes a print that has a chamber target to work toward. A print whose filaments derive 0 skips the stage on all of them — including the P1S tier, where the bed and the soak timer would otherwise run with no chamber requirement behind them.

#### Airduct flap (H2C / H2D / H2D Pro / H2S / H3C / X2D / P2S / P3C)

These printers have a motorised airduct flap with two positions: **cooling** (open exhaust, vents heat — right for PLA / PETG / TPU) and **heating** (closed exhaust, recirculates warm air — right for ABS / ASA / PC / PA / PETG-CF). Bambu's firmware does NOT auto-switch the flap when `M141` fires; whatever mode you (or the printer's own start-G-code from a previous print) left it in, it stays.

The preheat stage flips the flap **before** dispatching `M141`, based on the resolved chamber target:

| Chamber target | Flap moves to | Why |
|----------------|---------------|-----|
| > 0 (any engineering filament) | heating | Otherwise the open exhaust actively vents the heat M141 is trying to produce; the chamber crawls toward target and often never converges. |
| 0 (PLA-only print, or per-item override disables chamber) | cooling | Otherwise a previously-warm flap stuck in heating mode recirculates ABS-leftover heat through a PLA print, causing under-extrusion and pillow defects. |

The flap is only moved when its current state differs from the desired state — no MQTT chatter or unnecessary flap-motor cycling when it's already where it needs to be. After the print finishes, Bambuddy leaves the flap where the preheat set it (the print itself wants the same airflow); the next preheat decision flips it for the next print.

### What you'll see in the queue

While the preheat stage is running:

- The queue item shows as **In Progress** (the dispatch is committed; this is the printer's pre-print phase, not a queue stall).
- The printer card's bed (and chamber, if active) temperatures rise toward target.
- The print itself starts the moment the soak timer elapses — no second click needed.
- Cancelling or deleting the item stops the preheat within seconds; the bed and chamber are switched off and the printer is free for the next job rather than finishing a heat-up for a print that is no longer happening.

If the printer drops MQTT during the wait, the stage exits gracefully and the normal upload + start path still fires (best-effort: a printer that goes offline mid-soak should not turn a queue item into a failed print). If the dispatch fails for any other reason before the print starts — a failed upload, for instance — anything preheat switched on is switched back off. The one exception is a bed whose target has changed since: if the printer reports something other than the temperature preheat set, that target belongs to whoever set it and Bambuddy leaves it alone rather than switching the bed off underneath them.

### Keep bed warm between prints

When running back-to-back prints that require chamber heating, the chamber can cool during the bed-clearing window between jobs — triggering a full re-soak on the next print even though the chamber was still hot.

Enable **Keep bed warm between prints** (Settings → **Workflow** → **Printing** → **Preheat & Heat Soak** card) to prevent this. While a printer sits in FINISH state awaiting plate-clear confirmation, Bambuddy holds the bed hot so the chamber stays warm.

The hold works on any printer. On one that reports a chamber temperature it also pays off directly, because [smart soak reduction](#smart-soak-reduction-via-chamber-history) can then credit the time the chamber spent warm against the next print's soak. Without a chamber sensor there is nothing to measure, so the next print still runs its full configured soak — the hold keeps the chamber warmer than it would otherwise be, but you have to shorten the soak yourself to benefit.

During the hold the bed is a heater for the chamber, not a print surface: nothing is printing, and the next print's own G-code sets its real bed temperature as soon as it starts. So the hold runs at the **Keep-warm bed temperature** (default 90 °C) rather than at the next print's bed temperature — raised to the print's own value whenever that is higher, so the bed is never held cooler than the job needs.

!!! tip "Aftermarket chamber heaters"
    The 90 °C default is also chosen to suit third-party chamber heaters that only switch on above a bed threshold (commonly 80 °C). If yours triggers at a different point, set the value to match.

**Requirements:**

- **Preheat & soak** must be enabled (the toggle above this one in the card).
- **Require plate-clear confirmation** must apply to the printer, from the setting or the [printer's own value](#a-different-setting-per-printer) — the keep-warm window only exists during the bed-clearing pause.
- The next queued item must require chamber heating. This is resolved exactly like preheat's own chamber target — the per-print override wins if set, otherwise the maximum across [the slots that item uses](#which-slots-count). Prints that resolve to a 0 °C chamber target (PLA, PETG etc.) are skipped automatically.

All three are re-checked on every scheduler pass, so switching any of them off stops the hold immediately rather than at the next print.

**When the hold ends.** The bed is switched off as soon as any of these happens:

| Trigger | Behaviour |
|---------|-----------|
| You confirm plate-clear | The next print dispatches and takes over the bed |
| The queued item is deleted, or the queue empties | Bed off within one scheduler pass |
| Any of the three settings above is switched off | Bed off within one scheduler pass |
| **Stop keeping warm after** elapses | Bed off, and the hold does not re-arm for that printer until it next becomes eligible |

!!! warning "Set the timeout to suit how you work"
    The hold keeps a bed at ~90 °C while it waits. The default cap is 120 minutes; if you are not usually at the printer when a job finishes, set **Stop keeping warm after** to something short — 15 minutes, say. The only cost of it being too short is that the next print soaks from cold.

If you change the bed temperature yourself while a hold is running, Bambuddy leaves it alone — it only ever switches the bed off if the printer still reports the exact target keep-warm set.

**Not covered in this version:**

- Queue items not yet assigned to a specific printer (model-based items). Library-file items **are** covered: whether the chamber needs heat comes from the loaded AMS filament rather than the item, and the item's own bed temperature is only consulted to raise the hold above the configured temperature.
- The hold drives the **bed only**. It does not command the chamber heater or the air-duct flap during the wait, so on printers with an active chamber heater the chamber coasts on bed radiation plus whatever it was already doing.

### Smart soak reduction via chamber history

!!! info "Needs a chamber sensor"
    This applies only to printers that report a chamber temperature — the **chamber sensor only** tier (X1C / P2S / P3C) and the **active chamber heater** tier (H2 series, H3C, X2D, X1E). On a printer with no chamber sensor (P1S etc.) there is nothing to sample, so every print runs the full configured soak no matter how warm the chamber actually is. Keep-warm still works there; only the reduction does not.

Bambuddy continuously samples each printer's chamber temperature (every scheduler tick, typically every 3–30 s) into a 2-hour rolling history. Before running the heat-soak wait, it checks how long the chamber has been above the configured target and credits that time against the soak duration.

"Above target" allows a 2 °C tolerance throughout, so a chamber sitting at 49 °C against a 50 °C target still counts as at temperature.

| Scenario | Result |
|----------|--------|
| Chamber has been above target for ≥ soak duration, **and** the bed and chamber are both at temperature right now | The whole preheat stage is skipped — no warm-up wait, no soak, straight to the upload |
| Chamber has been above target for ≥ soak duration, but the bed has cooled | The warm-up wait still runs; the soak is skipped once it completes |
| Chamber has been above target for less than soak duration | Only the remaining time is waited |
| Chamber is below target right now | Full soak |
| Chamber cooled below target earlier, then recovered | Credit restarts from the moment it came back up |
| Chamber dipped below target only briefly | Ignored — see below |
| Printer was disconnected part-way through the window | Only the unbroken run of readings since it reconnected is credited |
| No readings, or none recent | Full soak (conservative fallback) |

This works alongside keep-warm: if the chamber stayed at temperature the whole time you were clearing the bed, the next print either soaks for a reduced time or skips the soak completely.

**Why brief dips are ignored.** An enclosed chamber has enough thermal mass that it cannot lose and regain several degrees quickly — measured on an X1C, falling from 55 °C to below 48 °C takes 23–73 minutes. A reading that drops below target and recovers within six minutes is therefore a door being opened or a sensor glitch, not the chamber actually cooling, so it does not discard soak credit you have genuinely earned. Opening the door to lift the plate off — exactly what you do during the keep-warm window — produces one of these. A longer excursion is treated as real cooling and does restart the credit.

!!! note
    Chamber history is in-memory and resets when the container restarts. The first print after a restart always runs the full configured soak as a conservative baseline. Readings also have to be current: if a printer stopped reporting, the time since its last reading is never credited, because the chamber may have cooled unobserved.

### Following a preheat

While a job heats its printer, Bambuddy shows it instead of the print before it:

- **Printer card:** **Preheating** with the job, the bed and chamber temperature against their targets, then **Heat soak** with the time left. The bar follows the temperature it waits for (the chamber where the printer has a sensor, else the bed), then the soak. The small card shows the stage and the time left.
- **Queue:** the job's badge reads **Preheating** or **Heat soak**, the row says **Preheating on \<printer\>** or **Heat soak on \<printer\> · 3:12 left**, and its ETA counts the rest of the wait (the soak left, or the whole soak while it still heats).
- **Cam Wall:** the tile's chip reads **Preheating** or **Heat soak**, with the time left in the full overlay. A kiosk wall shows the stage too, without the job's name.

**Start now** (on the card and the queue row) ends the wait and sends the job at once, at whatever temperature the printer has reached. It needs the same right as starting the job.

**Stop** on the printer card works during the wait as well: after asking, it cancels the job, as **Cancel** on the Queue page does. The preheat ends and the heaters are switched off. It needs the right to cancel that job; Pause stays unavailable, since the printer has nothing to pause yet.

When the **Max wait** ends the warm-up before the targets are reached, the card says so during the heat soak that follows (*Chamber reached 41 of 45 °C, starting anyway*, or the bed when that is what fell short), and once the job is sent it keeps a note in the queue and its history: *Preheat stopped waiting after 15 min: chamber 41 of 45 °C, sent anyway*.

### Tips

- Keep the soak short for printers in the **chamber sensor only** tier (X1C / P2S / P3C): the bed warms the chamber slowly, so most of your "real" soak time is already happening during the max-wait phase. 300 s on top is usually plenty.
- For printers with an **active chamber heater** (H2 series, H3C, X2D, X1E), the chamber reaches target in a few minutes; treat the soak as the actual heat-soak interval. ABS prefers 10–15 min (600–900 s) of soak after target.
- For printers with **no chamber sensor** (P1S etc.), there's no way to verify chamber temp, so soak is your only lever. Try 600 s for ABS, less for PETG.
- Enable **Keep bed warm** for all-day print runs with engineering filaments — it eliminates the 30-minute re-soak penalty between consecutive jobs.

---

## :material-power: Smart Plug Automation

Combine with smart plugs for full automation:

### Auto Power On

When a queued print is ready:

1. Bambuddy checks if printer is on
2. If off and smart plug configured, powers on
3. Waits for printer to boot
4. Starts the print

### Auto Power Off

After print completes:

1. Print completes
2. Cooldown period (configurable)
3. Check if more prints queued
4. If no more prints, power off

### Configuration

1. Go to **Settings** > **Smart Plugs**
2. Configure plug for printer
3. Enable **Auto Power On** and **Auto Power Off**
4. Choose the **Turn Off Delay Mode** (**Time**, or **Temp** for the nozzle or the bed)

[:material-arrow-right: Smart Plugs setup](smart-plugs.md)

---

## :material-format-list-checks: Queue Status

### Print States

| State | Icon | Description |
|-------|:----:|-------------|
| Queued | :material-clock-outline: | Waiting in queue |
| Scheduled | :material-calendar-clock: | Waiting for scheduled time |
| Starting | :material-play-circle-outline: | Sending to printer |
| Printing | :material-printer-3d: | Currently printing |
| Completed | :material-check-circle:{ style="color: #4caf50" } | Successfully finished |
| Failed | :material-close-circle:{ style="color: #f44336" } | Print failed |
| Cancelled | :material-cancel: | Manually removed |

### Queue Card

Each queued print shows:

- Thumbnail (shows the selected plate's thumbnail for multi-plate files)
- Print name
- Target printer
- Estimated duration
- Scheduled time (if set)
- Status
- Added by (username who queued the print, when authentication is enabled)

---

## :material-timeline: Timeline View

The **Timeline** tab renders the upcoming and active fleet as a true Gantt swimlane — one horizontal row per printer (plus per target_model and unassigned) with jobs as colored bars positioned by start time and sized by duration. It's a forecast view: if a lane is empty, that printer / model has no committed schedule or conditional plate-clearance forecast to render.

### Layout

- **One swimlane per active printer**, plus extra lanes for each active `target_model` (e.g. "Any X1C") and an "unassigned" lane
- **Time axis** at the top, with a tick every 2 hours in the 24h window and every 15 minutes in the 2h window
- **NOW marker** &mdash; a vertical red line at the current time
- **Rolling window** starting now: **2h / 6h / 12h / 24h** buttons zoom in and out (24h by default, the choice is remembered in the browser), and the arrow buttons step forward or back by half the window
- **Short jobs** &mdash; a bar is at least wide enough to click, so a job of a few minutes is drawn wider than its time. A bar that would cover the one before it goes on a row of its own below it, and the lane grows taller; zoom in to see such jobs at their real length
- **Bar colors**: blue for currently printing, cyan for queued-within-batch, green for queued
- **Idle stretches** show diagonal stripes so it's clear when a printer is free

### What renders

The Timeline shows **committed schedules** and **conditional plate-clearance forecasts** so it reads as a real forecast:

| Status | Renders? | Why |
|---|---|---|
| Currently printing | Yes | Real start time, real progress |
| Pending with `scheduled_time` | Yes | Explicit start commitment |
| Pending ASAP, behind an active print | Yes | Chained ETA from current print's end time |
| Pending, waiting for plate confirmation on a specific printer | Yes, when a forecast is possible | Estimated schedule conditional on clearing the plate |
| Pending ASAP, on an idle printer without a scheduled or plate-clearance forecast | **No** | No commitment to render &mdash; would be misleading |
| Staged ("Queue Only" / `manual_start`) | **No** | Awaiting manual release |
| Waiting for other reasons (e.g. missing filament or an offline printer) | **No** | Still blocked |

Jobs assigned to a specific printer stay eligible for the Timeline when their only waiting reasons are that the printer is busy or waiting for plate confirmation. When a connected printer has jobs waiting for its plate but no running queue item, **Waiting for plate confirmation** appears below the printer name if a forecast can be made. The bars chain from NOW if the printer is idle, or from the estimated end of a print started outside the queue if its remaining time is known. Ready jobs can run before jobs scheduled for later. Offline printers and printers without the live status needed for a forecast do not get a conditional forecast. The estimate assumes the plate is confirmed when the printer becomes available; it does not start the print or change the scheduler's decisions. Jobs assigned to a printer model (e.g. **Any P2S**) and unassigned jobs keep their existing behaviour.

Printer lanes remain visible even when they have no jobs to render. If there are no committed or conditional forecasts for the fleet, the tab shows an empty-state notice.

Within a lane, bars chain in the order the scheduler will dispatch them &mdash; queue position normally, or [Shortest Job First](#shortest-job-first-sjf) order when SJF is enabled. A job scheduled for later doesn't hold up a ready job behind it, as in the scheduler: the ready job is drawn first, and the scheduled one at its time. This applies to every lane, including a printer that is still printing ([#4173](https://github.com/maziggy/bambuddy/issues/4173)).

### Per-bar tooltip

Hover any bar to see:

- Source file name
- Start &mdash; scheduled or estimated
- End &mdash; computed from print duration
- Progress percentage (for actively printing items)
- Batch name (for batched items)

### Interactions

- Click a queued bar to edit the item
- Click an active bar to open the printer card

!!! tip "ETA chaining"
    Pending ASAP items behind an active print chain after it: if Printer 1 finishes at 14:00 and has two queued items of 1h each, the second renders at 14:00&ndash;15:00 and the third at 15:00&ndash;16:00. Scheduled items respect their fixed time and may leave gaps in the lane.

---

## :material-cancel: Managing Queue

### Remove from Queue

1. Click the **X** on any queued print
2. Confirm removal
3. Print is removed (not deleted from archive)

!!! tip "Deleting the archive removes its queue items too"
    The reverse path also cleans up: deleting an archive in the Archives page removes every queue item linked to that archive (with a confirmation showing how many will go). Deletion is blocked when any of those items is currently `printing`. See [Linked queue items are removed with the archive](archiving.md#linked-queue-items-are-removed-with-the-archive) in the Archives docs.

### Cancel Running Print

1. Find the currently printing item
2. Click **Cancel**
3. Print stops on printer
4. Marked as cancelled in queue

### Clear Plate Confirmation

When a print finishes or fails and more items are queued for the same printer, the next print does **not** start automatically. Instead, the printer card shows a **"Clear Plate & Start Next"** button.

1. Remove the finished print from the build plate
2. Click **Clear Plate & Start Next** on the printer card
3. The scheduler starts the next queued print within 30 seconds

This prevents prints from starting on a dirty plate. The button appears whenever the printer is awaiting a plate-clear acknowledgment — which is set when a print finishes or fails and cleared only when you tap the button or the scheduler dispatches the next job.

!!! info "Survives restarts and Auto Off power cycles"
    The pending confirmation is persisted to the database, so it survives Bambuddy restarts and printer power cycles. A printer switched off by Auto Off or by hand boots back into **Idle** with no memory of the previous finish, but the confirmation prompt still shows and the queue stays gated until you acknowledge. You can confirm the plate while the printer is off.

#### Printers That Are Switched Off

A printer that is off and waits for its plate to be confirmed is not switched on by its [Auto Power On](smart-plugs.md#auto-power-on) plug for a job queued on it. Auto Off and a manual off stay in effect, and the job shows **Waiting for plate confirmation: &lt;printer&gt;**. Once you confirm the plate, the queue switches the printer on and starts the job.

To have such a printer switched on anyway, for example to check the plate on its camera or to skip the boot wait after you confirm, turn on **Switch on a printer waiting for plate confirmation** under **Settings → Workflow → Queue & Dispatch**. It is off by default. A job for any printer of a model never switches on a printer waiting for its plate, whatever this setting says; it takes another printer instead.

#### Disabling Plate-Clear Confirmation

If you want the scheduler to start the next queued print automatically without waiting for manual plate-clear confirmation:

1. Go to **Settings → Workflow → Queue & Dispatch**
2. Disable **Require plate-clear confirmation**
3. The scheduler will now start queued prints automatically on printers with finished or failed jobs

This is useful for print farms or workflows where you trust the plate is cleared between prints (e.g., with auto-eject or flexible build plates). The setting is off on a new install; turn it on to require the confirmation.

!!! warning "Use With Caution"
    Disabling plate-clear confirmation means prints may start on a plate with a previous print still attached. Only disable this if you have a workflow that ensures the plate is cleared between prints.

!!! tip "Permission Required"
    The Clear Plate button requires the **Clear Plate** permission (`printers:clear_plate`) when authentication is enabled.

#### A Different Setting per Printer

The setting above applies to every printer. A printer can override it, for example in a fleet where one printer clears its own plate (SwapMod, AutoClear or another plate changer driven by [G-code injection](#auto-print-g-code-injection)) and another is cleared by hand.

1. Open the printer's **⋮** menu and choose **Edit**
2. Set **Require plate-clear confirmation**:
    - **Use the setting** (the default) follows the setting under **Settings → Workflow → Queue & Dispatch**; the option shows its current value
    - **On** always waits for the confirmation on this printer
    - **Off** never waits on this printer
3. Click **Save Changes**

The printer's value decides everything the confirmation affects on that printer: whether its queue waits, whether its card offers to clear the plate, whether it is powered on for a queued job while its plate is not confirmed, [keep bed warm](#keep-bed-warm-between-prints), the [WLED](wled.md) **Awaiting plate clear** preset and the **Plate Clear Required** notification. Through the API it is `require_plate_clear` on the printer: `true`, `false`, or `null` to follow the setting.

Bambuddy still records that a print ended on a printer set to **Off**, so the `awaiting_plate_clear` flag and its MQTT topic work there as on any other printer; the queue just does not wait for it.

#### Files and Jobs That Clear Their Own Plate

A file that ends with its own plate change or push-off does not need anyone to confirm the plate. Mark it as **Clears plate automatically** and the queue starts the next job right after a successful print, with the global **Require plate-clear confirmation** still on for everything else.

**What the flag means.** The file leaves the plate empty by itself, for example a plate changer or a push-off sequence at the end. Bambuddy does not look at the G-code: you say it, per file and per job.

**Where to set it**

| Where | How |
|-------|-----|
| Upload (also for a ZIP) | Tick **Files clear the plate automatically** in the upload dialog. It applies to every file of that upload |
| File details | Switch **Clears the plate automatically** in [File Manager](file-manager.md) → file details, then **Save** |
| Print dialog (per job) | Switch **Clears plate automatically** next to **Ask for Outcome**. It starts with the file's or the archive's value and you can change it for this job |
| Queue bulk edit | **Clears plate automatically**: Unchanged / Off / On |

Queued jobs with the flag show a **Clears plate** badge.

**When the queue skips the confirmation.** All of these must be true:

1. The print finished **successfully**
2. The job has the flag, and Bambuddy can positively tell that this finish is that queue job
3. The printer's own **Require plate-clear confirmation** is *Use the setting*
4. **Require plate-clear confirmation** is on

| Printer's own setting | App setting | Job flag | After a successful print |
|-------------------------------|:--------------:|:--------:|--------------------------|
| Use the setting | On | On | **Next job starts, no confirmation** |
| Use the setting | On | Off | Waits for **Clear Plate & Start Next** |
| Use the setting | Off | any | Next job starts (the setting is off) |
| On | any | any | Waits for **Clear Plate & Start Next** |
| Off | any | any | Next job starts, no confirmation |

A **failed or cancelled** print always keeps the confirmation, whatever the flag says, and **Require previous success** works as before. With the flag off everywhere, nothing changes.

**Reprints.** The flag is copied to the archive when the job starts, so a reprint from the archive, and a reprint through the webhook, starts with the same value. In the print dialog it shows the archive's value and you can change it.

**Which value a new job gets.** If the dialog or API call gives no value, the job takes the file's. For a job that may run on any printer of a model, each alternative keeps its own file's value, and the one that prints decides; the queue shows the job as clearing its plate only if every alternative does. A value set for the whole job, in the dialog or in bulk edit, applies to every alternative. Without a file it takes the archive's, otherwise it is off. A dialog with several files leaves the choice to each file. The flag is copied when the job is created, so changing the file later does not change jobs already queued.

!!! warning "Printers without a plate changer"
    Switching the flag on, on a job or a file, needs the **Clear Plate** permission (`printers:clear_plate`), as confirming a cleared plate does; without it the switch is locked. A job that takes the flag from its file or archive needs nothing. A printer without a plate changer must not start on an occupied plate, so set its **Require plate-clear confirmation** to **On** in the printer's **Edit** dialog. That setting wins over the flag. Jobs created from a pipeline or a virtual printer do not have the flag and still wait.

!!! note "Prints started outside Bambuddy"
    A print started on the printer or from a slicer has no queue job to carry the flag, so it behaves as before.

#### External Spool Only

Some prints must not feed through the AMS: TPU, or a job that has to run without an AMS feeding error. Mark the file or the job as **External spool only** and it prints from the printer's external spool, never from the AMS. It is off by default.

This is not the same as **Use AMS**, which is a print option sent to the printer. **External spool only** decides which spools Bambuddy may choose.

**Where to set it**

| Where | How |
|-------|-----|
| Upload (also for a ZIP) | Tick **External spool only** in the upload dialog. It applies to every file of that upload |
| File details | Switch **External spool only** in [File Manager](file-manager.md) → file details, then **Save** |
| Print dialog (per job) | Switch **External spool only**. It starts with the file's or the archive's value and you can change it for this job |
| Queue bulk edit | **External spool only**: Unchanged / Off / On |

Queued jobs with the flag show an **External spool** badge. A job with versions where only some of them print from the external spool shows **External spool (some printers)** instead, and its tooltip names those models.

**What it does**

- The print dialog offers and matches the external spools only. AMS slots do not count, even with the same filament in the right colour.
- The queue matches the job the same way. A stored mapping onto an AMS slot is dropped and the job is matched again.
- **Any &lt;model&gt;** only picks a printer that has the filament on its external spool.
- Without a match the job waits, and the waiting reason names the filament and adds **on the external spool**. The "To do" list says so too. The job starts by itself once the spool is loaded and set on the printer.
- **Print anyway** takes the external spool with whatever filament is on it. It still does not use the AMS.

**How many filaments**

| Printer | Filaments per plate |
|---------|---------------------|
| One nozzle | 1 |
| Two nozzles (H2D and similar) | 1 per nozzle: **Ext-L** feeds the left nozzle, **Ext-R** the right one |
| Hotend rack (H3C, P3C) | Not available yet |

A file that needs more is refused when you queue it, with the reason. In bulk edit, jobs that could not print this way are left unchanged and the message says so.

**Which value a new job gets.** As with [Clears plate automatically](#files-and-jobs-that-clear-their-own-plate): without a value from the dialog or the API the job takes the file's, or the archive's for a reprint. For a job with versions for several printers, each version keeps its own file's value. The flag is copied when the job is created, so changing the file later does not change jobs already queued. Jobs from a pipeline or a virtual printer do not have the flag.

Through the API the field is `external_spool_only`.

#### Plate Changer Capacity

For printers that clear their own plate, set a **Plate changer capacity** in **Edit Printer**. The queue then counts one plate for each successful print that needed no confirmation, and for each successful job that [clears its own plate](#files-and-jobs-that-clear-their-own-plate), and at 0 it sends the printer nothing:

- A job pinned to the printer waits with **Plate changer empty: &lt;printer&gt;**
- A job for a printer model goes to another printer of that model

Press **Refilled / Emptied** on the printer card to continue. See [Plate Changer Capacity](printer-control.md#plate-changer-capacity) for what counts and the known limits.

#### Releasing the Confirmation With the Door

On a farm the confirmation is the one step of the cycle that still needs a person at a screen: the parts come off at the machine, and the release happens somewhere else. Printers with a door sensor can do it themselves.

1. Go to **Settings → Workflow → Queue & Dispatch**
2. Set **Release the confirmation by** to **The button, or closing the door**

A printer that is waiting for its plate then releases itself when its door is opened and closed again — taking the parts off is the confirmation. The button keeps working exactly as before; the setting adds a way to release the gate, it never removes one.

The release is deliberately narrow, so it happens when someone has actually cleared a plate and at no other time:

- It needs the door to go **open, then closed**. A closed door is the resting state of every printer, so a printer that simply has its door shut is never released.
- The reading must hold for two consecutive status updates. Door sensors chatter, and a false release would hand the queue a plate nobody cleared.
- The printer must already be waiting for its plate, and report **Finished**, **Failed** or **Idle**. A door opened mid-print does nothing.

!!! info "Printers without a door are unaffected"
    Some models have no door, and at least one reports its door as permanently closed. Neither ever produces an open-then-closed transition, so the setting is simply inert on them — there is no model list to keep up to date, and nothing to switch off.

!!! tip "One printer out of the farm"
    A printer whose door gets opened for other reasons can be excluded on its own: open the printer's **Edit** dialog and uncheck **Closing the door confirms the plate**. That printer then waits for the button as before, while the rest of the fleet keeps releasing itself. The checkbox only appears while the door trigger is the configured one.

#### Watching the Gate From Outside Bambuddy

The pending confirmation is not something only the Web UI can see:

- **MQTT** — the per-printer status topic carries an `awaiting_plate_clear` field, and every transition is published on a retained `bambuddy/printers/{serial}/plate_clear` topic. Subscribe to `bambuddy/printers/+/plate_clear` and your automation knows the state of every printer the moment it connects. See [MQTT Publishing](mqtt.md).
- **Notifications** — enable **Plate Clear Required** on a notification provider to get a push when a printer starts waiting. It goes out only for a printer whose queue waits for the confirmation. Off by default, because it fires after every print at the same moment as the print-complete notification. See [Notifications](notifications.md).
- **REST** — `GET /api/v1/printers/{id}/status` returns `awaiting_plate_clear`, and `POST /api/v1/printers/{id}/clear-plate` acknowledges it, so a custom dashboard can do both halves without the Bambuddy UI. See the [API reference](../reference/api.md).

### Clear Queue

Remove all queued prints:

1. Click **Clear Queue** button
2. Confirm action
3. All pending prints removed

!!! note "Running Print Not Affected"
    Clear Queue only removes pending prints, not the currently active print.

---

## :material-pencil-box-multiple: Bulk Editing

Edit multiple queued items at once:

### Selecting Items

1. Look for checkboxes on pending queue items
2. Click checkbox to select/deselect individual items
3. Use **Select All** / **Deselect All** in the toolbar

### Bulk Edit Modal

When items are selected, click **Edit Selected** to open the bulk edit modal:

| Setting | Description |
|---------|-------------|
| **Printer** | Reassign all selected items to a different printer |
| **Label** | Set one [label](#label) on all selected jobs, or remove it |
| **Staged** | Toggle manual start (Queue Only) mode |
| **Auto power off** | Toggle auto power off after print |
| **Require previous success** | Toggle conditional execution: the job runs only if the last print on its printer succeeded. A job for any printer of a model passes over a printer whose last print failed and takes another. Such a printer is named in the waiting reason as **Last print failed: &lt;printer&gt;**, next to what the job waits for on the others (for example a filament to load there), also while it waits for its plate to be confirmed, is held by a sensor or dries, and is not switched on by [Auto Power On](smart-plugs.md#auto-power-on) for the job. A failed printer that is printing again reads **Busy**, since that print becomes its last. If the last print failed on every free one, the job waits with "The last print failed on every free matching printer". Either way the queue shows **Resume after failure** for the model whose printer failed. A job the queue placed on a printer itself, for example held there for a short spool and then started, goes back to its model when that printer's last print failed; a job you put on a printer is skipped. Either happens before the printer is switched on or its plate confirmation is waited for. The job is on the [To do list](#to-do-list) as **Last print failed on &lt;printer&gt;** |
| **Clears plate automatically** | Toggle whether the jobs clear their own plate, so the queue does not wait for a plate confirmation after a successful print. See [Files and Jobs That Clear Their Own Plate](#files-and-jobs-that-clear-their-own-plate) |
| **External spool only** | Toggle whether the jobs print from an external spool only. See [External Spool Only](#external-spool-only) |
| **Inject G-code** | Toggle auto-print G-code injection (only shown when a snippet is configured) |
| **Bed levelling** | Set bed levelling (Off / Auto / On) |
| **Flow calibration** | Set flow calibration (Off / Auto / On) |
| **Vibration calibration** | Toggle vibration calibration |
| **First layer inspection** | Toggle AI inspection |
| **Timelapse** | Toggle timelapse recording |
| **Use AMS** | Toggle AMS usage |
| **Nozzle offset calibration** | Set nozzle offset calibration (Off / Auto / On, dual-nozzle only) |

### Bulk-Edit States

Each setting starts as **Unchanged (—)** so it isn't modified unless you pick a value:

| Setting kind | Available states |
|--------------|------------------|
| On/Off toggles (vibration, layer inspection, timelapse, use AMS, staged, etc.) | Unchanged (—) · Off · On |
| Calibration options (bed levelling, flow calibration, nozzle offset) | Unchanged (—) · Off · Auto · On |

Only settings you explicitly change are applied - other settings remain as they were.

### Bulk Cancel

Click **Cancel Selected** to cancel all selected pending items at once.

### Bulk Duplicate

Click **Duplicate** to add one copy of every selected item to the end of the queue, for example to print a whole set twice. Each copy keeps its original's file, plate, target and print options.

Selecting jobs does not stop you duplicating a single row: its button copies only that job and keeps your selection. Selected jobs that can't be duplicated (see above) are skipped, and the message says how many. If none of the selection can be duplicated, the button is disabled.

!!! tip "Quick Reassignment"
    Use bulk edit to quickly reassign multiple prints to a different printer when one becomes unavailable.

---

## :material-printer: Multi-Printer Queue

Queue prints across multiple printers:

### Per-Printer Queues

Each printer has its own queue:

- Filter by printer to see specific queue
- Prints wait for their assigned printer
- Different printers can print simultaneously

### Multi-Printer Selection

Send the same print to multiple printers at once:

1. Open the **Print** modal
2. Select multiple printers using checkboxes
3. Use **Select all** / **Clear** buttons for quick selection
4. Configure filament mapping (default applies to all printers, or use per-printer mapping)
5. Click submit to send to all printers

!!! tip "Print Farms"
    Multi-printer selection is ideal for print farms. Use the default mapping for printers with identical filament configurations, or enable per-printer mapping for mixed setups.

### Concurrent Uploads

Printers receive files slowly. The bottleneck is the printer's own SD-card write, not your network — a Bambu printer sustains roughly **150 KB/s**, so a 40 MB `.3mf` takes about **four minutes** to transfer. That is per printer, and printers are independent machines, so there is no reason for them to wait for each other.

**Settings → Workflow → Queue & Dispatch → Concurrent Uploads** controls how many printers the queue may send files to at the same time.

| Setting | Description | Default |
|---------|-------------|---------|
| **Printers uploaded to at once** | How many printers the queue may transfer files to simultaneously (1–16) | 4 |

Raise it on a bigger fleet. With uploads running one at a time, the last printer in a batch waits out every transfer before it: at four minutes each, ten printers means the tenth starts roughly 40 minutes after you pressed Print. The delay grows linearly with the number of printers, which is why it is only noticeable on farms.

Lower it (or set it to **1**, which uploads to one printer at a time) if your network or the machine running Bambuddy struggles with parallel transfers.

!!! note "This does not change the order"
    Concurrency only affects the transfers. Which item goes to which printer, and in what order, is decided exactly as before — busy printers, plate-clear confirmation, filament checks, Shortest Job First and staggered start all behave identically.

!!! tip "Not the same as Staggered Start"
    Staggered Start deliberately *delays* printers to spread out power draw. Concurrent Uploads governs how quickly the files get there. They are independent: a staggered group still starts when its schedule says so, and this setting decides how many of that group's files can be in flight at once.

### Staggered Batch Start

When sending a print to multiple printers, you can stagger the starts to avoid power spikes from simultaneous bed heating — especially useful for larger farms (10+ printers).

Staggering is available in the **Print** dialog whenever multiple printers are selected.

1. Select multiple printers in the **Print** dialog
2. A **Stagger printer starts** checkbox appears automatically when multiple printers are selected
3. Enable the checkbox, then set the **Group size** (how many printers start at once) and **Interval** (minutes between groups)
4. A preview shows the schedule: e.g., "6 printers → 3 groups of 2, starting every 5 min (total: 10 min)"
5. Submit — the first group starts immediately (ASAP) or at the scheduled time, subsequent groups start at computed intervals

| Setting | Description | Default |
|---------|-------------|---------|
| **Group size** | Number of printers to start simultaneously | 2 |
| **Interval** | Minutes between each group starting | 5 min |

Default values can be configured in **Settings → Workflow → Queue & Dispatch → Staggered Start** and overridden per batch in the Print dialog.

!!! note "How It Works"
    Staggering is implemented using the `scheduled_time` field on queue items. The first group starts ASAP or at the selected scheduled time, while subsequent groups get computed future timestamps. The scheduler skips items whose scheduled time has not arrived yet.

!!! tip "Power Management"
    Combine staggered starts with smart plug auto-off for full power management: stagger prevents peak draw at start, auto-off cuts idle power at finish.

### Per-Printer AMS Mapping

When multiple printers are selected, you can configure filament slot mapping individually for each printer:

1. Select multiple printers
2. Under each printer, check **Custom mapping** to enable per-printer configuration
3. The mapping section expands showing:
   - Required filaments with color indicators
   - Dropdown to select AMS slot for each requirement
   - Match status: :material-check:{ style="color: #00ae42" } exact, :material-alert:{ style="color: #facc15" } type-only, :material-alert:{ style="color: #f97316" } missing
4. Click **Auto** to auto-configure using RFID data
5. Click **Re-read** to refresh the printer's loaded filaments

| Control | Description |
|---------|-------------|
| **Custom mapping** checkbox | Enable per-printer slot configuration |
| **Auto** button | Auto-match filaments using RFID data |
| **Re-read** button | Refresh loaded filaments from printer |
| Match indicator | Shows (X/Y matched) status |

!!! tip "Default Expanded"
    Go to **Settings → Filament** and enable **Expand custom mapping by default** to automatically expand per-printer mapping for all printers when multi-selecting.

!!! note "Auto-Configure"
    The Auto button reads RFID data from loaded spools and matches them to required filaments by type and color. It prioritizes exact matches, then similar colors, then type-only matches.

### Choosing a Printer

When adding to queue:

1. Select one or more target printers
2. Prints join each printer's queue
3. Different archives can go to different printers

### Load Balancing

Manually distribute prints:

- Add long prints to less-used printers
- Queue time-sensitive prints on fastest printer
- Keep specific materials on specific printers
- Use multi-printer selection for batch production

---

## :material-printer-3d-nozzle: Model-Based Queue Assignment

Queue prints to "any printer of matching model" for automatic load balancing across identical printers.

### How It Works

1. When you add a print to the queue, select **Any [Model]** instead of a specific printer
2. Optionally select a **Location** to further filter available printers (e.g., "Any X1C in Workshop")
3. Bambuddy extracts the printer model from the sliced 3MF file (e.g., "X1C", "P1S")
4. The scheduler automatically assigns the print to an idle printer of that model (and location, if specified)
5. If filament validation is enabled, it only assigns to printers with the required filaments loaded
6. Among the printers that can take the job, the first in the [pick order](#choosing-the-pick-order) gets it: by default the one with the **fewest print hours**

### Which Printer Gets the Job

When several printers can take a model-based job, Bambuddy by default picks the one with the fewest print hours, so the work, and the wear, spreads across the farm instead of landing on the same machine every time. Four idle black-loaded X1Cs share black jobs by their hours rather than the first one taking them all. Other orders: see [Choosing the Pick Order](#choosing-the-pick-order).

- **Print hours** are the same counter as in [Maintenance](maintenance.md): the printer's tracked printing time plus any baseline hours you entered there. Prints count wherever they were started (Bambuddy, the slicer or the printer itself), as long as Bambuddy was connected.
- **New or second-hand printers:** a printer added with zero hours takes the jobs it can until it catches up with the others. If it has been used before, enter its real hours in Maintenance first.
- **Preferred colours** still come first: a printer matching more of the job's preferred colours wins over one with fewer hours. Fewer hours decides between printers that match equally well.
- **Ties** (printers that are all still at zero) go to the printer added first.
- **Powering on:** when no printer of the model is on and the queue switches one on with an Auto Power On plug, it switches one on in the same order.
- **Nozzle size:** only printers whose nozzle fits the file take part at all — see [Nozzle Size](#nozzle-size).

### Choosing the Pick Order

**Settings → Workflow → Queue & Dispatch → Printer Order for Any-Model Jobs** ([#2915](https://github.com/maziggy/bambuddy/issues/2915)) chooses which of the printers that can take a model-based job gets it:

| Option | Picks | Good for |
|--------|-------|----------|
| **With the fewest print hours** (default) | The least worn printer | Spreading the wear over the farm |
| **With the most print hours** | The most worn printer | Using up the machines near replacement first |
| **Idle the longest** | The printer whose last finished print is the oldest. One that has never printed goes first | Spreading the load, whatever each machine's age |
| **By the priority set on each printer** | The lowest **Priority for any-model jobs** | Your own order, for example the printer with the better camera first |

- **Priority** is set per printer in **Edit Printer**: the lowest number is picked first, `0` is a valid (first) place, and a printer without one comes after all that have one. Printers with the same number go to the one added first.
- The order only ranks the printers that can take the job. A printer that is busy, offline, short of filament, waiting for its plate to be cleared or has a nozzle that doesn't fit the file is passed over whatever the order, and the job goes to the next in line.
- **Preferred colours** still come first, as above. The order decides between printers that match equally well.
- Powering on a printer with an Auto Power On plug follows the same order.
- The setting applies to every model-based job. It takes effect on the next scheduler pass, with no restart.

### Inventory Colours

**Settings → Workflow → Filament Matching → Inventory Colours in the Filament Override** ([#3590](https://github.com/maziggy/bambuddy/issues/3590)) has one switch, **Show inventory colours**. It is off by default.

- **On:** the [filament override](#filament-override) also offers the colors in your [inventory](inventory.md) that no printer has loaded, with their stock and warnings. A job that waits for such a color says when none is left, and the **Filament Out of Stock** [notification](notifications.md) can be sent.
- **Off:** the override lists only the loaded filaments, and none of the above happens.
- It is the same switch as the **Show inventory colours** checkbox in the print dialog. Change it in either place.
- It applies to the whole install and takes effect on the next scheduler pass, with no restart. It needs the `settings:update` permission.
- With [Spoolman](spoolman.md) it works the same, with your Spoolman spools as the inventory ([#4170](https://github.com/maziggy/bambuddy/issues/4170)).

### Adding Model-Based Queue Items

1. Open the **Print** modal
2. In the printer selection, choose **Any X1C**, **Any P1S**, etc.
3. Optionally select a **Location** from the dropdown to filter by printer location
4. Configure other options as usual
5. Submit - the print joins the queue without a specific printer

### Location Filtering

When you have multiple printers of the same model in different locations:

1. Choose **Any [Model]** for the printer
2. Select a **Location** from the dropdown (shows all locations from your printers)
3. The scheduler only considers printers at that location
4. Queue items show the target location (e.g., "Any X1C - Workshop")

!!! tip "Filtering Queue by Location"
    On the Queue page, use the **Location** dropdown filter to view only jobs for a specific location.

### Several Models of One G-code Family

Some models run each other's G-code: a file sliced for an X1C also prints on an X1, X1E, P1P or P1S. A job can wait for any printer of several of those models at once ([#2590](https://github.com/maziggy/bambuddy/issues/2590)):

1. Choose **Any X1C** (the model the file was sliced for)
2. Under **Also print on**, tick the other models it may go to, for example **P1S**
3. The scheduler gives the job to the first free printer of any ticked model, in the [pick order](#choosing-the-pick-order)

- Only the models of the file's G-code family that you have printers of are offered. Models of another family, such as an H2D for an X1C file, are not, and the queue refuses them, also through the API.
- The queue shows the job as **Any X1C / P1S**, and each of those printers lists it in its queue. While it waits, the reason names each model.
- Choosing another target model clears the ticked models, as does moving the job to a specific printer. A **Location** applies to every ticked model.
- A copy of the job, and the further runs of a [batch order](#batch-orders), keep the ticked models.

### Long Printer Lists

With **Specific Printer**, the list shows the printers that can run the file: those of the model it was sliced for and of the models of its G-code family, marked **runs X1C G-code**. How many other printers are hidden is shown above the list, with **show all**.

- From six printers on, a search box filters the list by printer name, model or IP address.
- When the printers are in more than one location, a **Location** dropdown filters the list too.
- **Select all** selects only the printers the list shows. A printer you already selected stays listed, so you can always unselect it.

### Filament Validation

When a model-based queue item has required filaments:

1. Scheduler checks each printer of the matching model
2. Only printers with all required filament types loaded (in AMS or external spool; for an [External spool only](#external-spool-only) job, on the external spool) are considered
3. Jobs wait until a compatible printer becomes available
4. The **Waiting** status (purple badge) shows why a job is waiting

### Enough Filament

Before a model-based job is given a printer, Bambuddy also checks that the spools it would use there hold enough filament for the print. The check uses the same spool weights as the **Print Anyway** warning, so it needs spools assigned in Inventory or Spoolman.

- If an idle printer of the model would run short, the job goes to another idle printer of that model that has enough.
- If every idle printer would run short, the job waits on the first of them for a manual start, with **Print Anyway** available as before.
- While it waits, Bambuddy looks every two minutes for another idle printer of the model that has enough, and moves the job there. It only moves a job to a printer where every spool the print uses is assigned in Inventory or Spoolman with a known weight, because the job then starts without anyone being asked. To print on the printer it waits on after loading a fuller spool there, press **Start**.
- A job with alternative files for other printer models stays on its printer until you start it.

### Nozzle Size

A model-based job only goes to a printer whose nozzle fits the size the file was sliced for. A file sliced for 0.6 mm, queued for **Any A1**, goes to the A1 with the 0.6 mm nozzle and is never handed to one with 0.4 mm.

- **Which nozzles count:** the nozzles the printer reports as mounted, and on a printer with a nozzle rack (H2C) the nozzles in the rack too, because the printer fetches one when the print starts. On a dual-nozzle printer (H2D, X2D) the nozzle on each side the file prints from has to fit: a file that prints on the left with a 0.4 mm nozzle does not go to an H2D with 0.2 mm on the left, even when its right nozzle is 0.4 mm ([#3814](https://github.com/maziggy/bambuddy/issues/3814)). A file that does not say which side each filament prints from is checked as before, one fitting nozzle being enough.
- **Which size the file needs:** the nozzle diameter the slicer wrote into the 3MF. A file with several diameters is checked against the first one.
- **Matching:** sizes within 0.05 mm of each other count as the same, so 0.2, 0.4, 0.6 and 0.8 mm never match each other.
- **When something is unknown:** a file without a nozzle diameter, or a printer that hasn't reported its nozzles yet, counts as fitting. The job is then checked again right before the upload, as before.
- **Printers that are off:** Bambuddy uses the nozzle the printer reported last. A printer whose last reported nozzle does not fit is not switched on with its Auto Power On plug. If you swapped the nozzle while it was off, switch it on once so it reports the new one.
- **No printer fits:** the job waits with the reason `No A1 has a 0.6mm nozzle`, followed by each printer and its nozzle. For a dual-nozzle file it reads `No H2D has the nozzles the file prints with (left 0.4mm)`, followed by each printer and the side that does not fit. It does not fail. Fit the matching nozzle on one of the printers and the job starts by itself on the next queue check, or edit the job and pick another printer or model, or cancel it.
- **Nozzle flow:** the nozzle's flow has to fit too: Standard, High Flow or E3D High Flow, as the slicer wrote it into the file ([#4152](https://github.com/maziggy/bambuddy/issues/4152)). A 0.4 mm High Flow file does not go to a printer with a 0.4 mm Standard nozzle, and the other way round. H2-series printers and the P2S report their nozzle's flow. An X1 or P1 does not, so its flow is not checked. On a dual-nozzle printer the flow is checked per side, like the size. On an H2C, a nozzle of the file's size and flow on the carriage or in the rack is enough. When a printer of the right size is held back for its nozzle's flow and no printer fits, the reason names size and flow: `No P2S has the nozzle the file is sliced for (0.4mm High Flow)`, followed by each printer and its nozzle's flow. For a dual-nozzle file it names the side: `(left 0.4mm High Flow)`.
- A job queued for one specific printer is checked as before: if the nozzle doesn't fit, it fails with a message naming both sizes, or both flows.

### Filament Override

When using model-based assignment, you can override the filament colors and types from the original 3MF file:

1. Select **Any [Model]** for the printer
2. The **Filament Override** section appears showing each filament slot from the sliced file
3. For each slot, a dropdown shows the compatible filaments, in two groups (see [Two Groups](#two-groups))
4. Select an override to change the color or type for that slot
5. Click the reset button to revert to the original 3MF value

A loaded filament goes by the color name of the spool [assigned to its tray](inventory.md) in your inventory, and the job is saved with that name. Without an assigned spool, and with [Spoolman](spoolman.md), it is named after the closest known color, so a third-party Charcoal Black can read **Dark Gray** ([#4093](https://github.com/maziggy/bambuddy/issues/4093)).

The scheduler uses the overridden values when matching filaments:

- **Color preference**: Printers with exact color matches for your overrides are preferred
- **Type filtering**: Only filaments of the same type are shown in the dropdown (e.g., PLA slots only show PLA)
- **Nozzle-aware (auto-match)**: On dual-nozzle printers (H2D), the scheduler prefers filaments on the slicer-assigned extruder when matching. The manual override dropdown shows slots on either extruder so you can pick cross-extruder when intentional &mdash; the firmware validates the final mapping at start-print.
- **Hotend-aware (auto-match)**: On an H3C or P3C, the scheduler only matches slots whose rack hotend has the size and flow each filament was sliced for, and holds the job when none holds the filament. See [Hotend-Rack Printers](#ams-filament-mapping).

!!! tip "Use Case"
    You sliced a model in black PLA but want to print it in white PLA instead. Rather than re-slicing, override the filament color in the queue and the scheduler will find a printer with white PLA loaded.

#### Show Inventory Colours

The inventory group is **off by default**. Switch it on with the **Show inventory colours** checkbox at the top of the **Filament Override** section, or with the card **Inventory Colours in the Filament Override** under **Settings → Workflow → Filament Matching** (see [Inventory Colours](#inventory-colours)). The setting is saved, and it is the same for every user.

- **Off:** the dropdown lists only the filaments loaded in a printer, as before. There is no inventory request, no stock hint and no warning. The waiting reason has no stock text, and **Filament Out of Stock** is never sent.
- **On:** everything described below.
- Users who may not change settings see the checkbox, but cannot switch it.
- The inventory group needs the permission to read the inventory (`inventory:read`). Without it the dropdown lists the loaded filaments only, and the checkbox is not shown.
- With [Spoolman](spoolman.md) the checkbox shows too, and the inventory is your Spoolman spools.
- A job saved with an inventory color keeps it. While the setting is off, the color is still listed under **Saved with this job**, and the job waits for it like for any forced color, only without the stock text.

!!! note
    If no printer of the model has a filament loaded and the setting is off, the section is hidden. Use the Settings card to switch it on.

#### Two Groups

With the setting on, the dropdown of each slot has two groups (since [#3590](https://github.com/maziggy/bambuddy/issues/3590)):

| Group | What it lists |
|-------|---------------|
| **Loaded now** | The filaments loaded in the printers of the selected model, as before |
| **In inventory, not loaded** | The types and colors in your [inventory](inventory.md) that no printer has loaded. Only filaments of the slot's type are shown |

When you edit a job, a color saved with it that is in neither group is listed under **Saved with this job**.

The inventory group works with the built-in inventory and with [Spoolman](spoolman.md) ([#4170](https://github.com/maziggy/bambuddy/issues/4170)). With Spoolman it lists your Spoolman spools that are not archived. If Spoolman can't be reached, the dropdown shows only **Loaded now**.

#### Stock Hint

Each inventory entry shows what you have of it:

| Hint | Meaning |
|------|---------|
| `2 spools · 1.4 kg` | Two spools of this color are in stock, with 1.4 kg left in total |
| `1 spool · 350 g` | One spool |
| `none left in inventory` | The color is in your inventory, but every spool is used up or archived |

Only active spools count. A spool without a label weight counts as a spool, with 0 g added to the total.

#### Automatic Force Color Match

The job is saved under the **spool's own color name**, the one the list shows, so the queue names the color as your inventory and your spool label do. Picking an inventory filament turns on **Force color match** for that slot. The color is not loaded in any printer, so without it the job could start with another color. With it the job waits until a spool of that color is loaded. You can turn it off again.

#### Warnings

Under the slot the dialog warns you when:

- the inventory holds **less filament than the job needs**. Copies, plates and slots that picked the same filament are added up: `This job needs 420 g of this filament; the inventory has 310 g.`
- **none is left**: `None of this filament is left in the inventory. The job will wait until it is loaded.`

The warnings do not stop you. You can still queue the job.

#### Force Color Match

With **Force color match** on, the job only goes to a printer that has a tray of that type and color loaded. It matches on the type and the color, ignoring transparency. Colors no eye can tell apart count as the same color, so a spool of `#55B688` satisfies a job sliced for `#55B687`, which catalog and slicer colors often differ by; any visible difference still does not match ([#3763](https://github.com/maziggy/bambuddy/issues/3763)). A variant (for example PLA Matte against PLA Basic) is only compared when you have two variants of one color in stock; otherwise the type and the color decide. A generic preset such as Generic PLA names no variant: a job sliced with it takes a spool of that type and color from any brand, and a spool without a preset of its own fits any variant ([#4036](https://github.com/maziggy/bambuddy/issues/4036)). **Print anyway** on a job still waiting for a forced color prints its slot on the nearest spool of the type. If no printer has it, the job waits. In the print dialog, for a job on a specific printer, the mapping may show a spool of another color on a forced slot: the nearest one of the type, or the tray a reopened job was saved with, now holding another spool. The slot then says **Waits for** the color, and the job keeps asking for it. Pick a slot in the list to print with its spool instead; the job then asks for that spool's color ([#3711](https://github.com/maziggy/bambuddy/issues/3711)). The tick stays when you change the plate or the target model afterwards; only a tick set by an inventory pick goes when that pick is cleared.

If the setting is on, the inventory knows the color and has no spool of it left, the waiting reason says so, for example `PLA (Earth Brown) – none left in inventory`. Add a spool to the inventory and load it, and the job starts by itself.

!!! note "Unknown is not empty"
    The text appears only while **Show inventory colours** is on, the inventory knew the color and has none left. A color that was never in the inventory, an empty inventory, and a Spoolman that can't be reached give no text, because Bambuddy cannot tell.

### Waiting Status

Model-based queue items show detailed status:

The [To Do List](#to-do-list) shows these reasons that need you, grouped by printer.

| Status | Description |
|--------|-------------|
| **Pending** | Ready to start, waiting for idle printer |
| **Waiting** | Blocked - shows reason (e.g., "Waiting for filament: Printer1 (needs PLA)") |
| **Printing** | Assigned to printer and running |

The waiting reason tells you exactly what's needed:

- **Waiting for filament**: Which printers are missing which filament types, and with [Loaded Filament First](#loaded-filament-first) which spools are too short, with their slot and grams
  With [Loaded Filament First](#loaded-filament-first), a job on a specific printer reads this too, with **· priority in N h** or **· has priority** at the end.
  For a job with a forced color, and with **Show inventory colours** on, the reason ends with **– none left in inventory** when the [inventory](inventory.md) has no spool of that color left. See [Force Color Match](#force-color-match).
- **Busy**: Which printers are currently printing
- **Offline**: Which printers are disconnected. If one of them has an enabled
  [Auto Power On](smart-plugs.md#auto-power-on) plug, Bambuddy switches it on
  by itself and the job starts once it has booted.
- **Offline, no Auto On smart plug**: The printer is off and Bambuddy has no
  way to bring it back — switch it on yourself, or enable **Auto Power On** on
  its plug.
- **No … has a …mm nozzle** (e.g. "No A1 has a 0.6mm nozzle: A1-1
  (0.4mm), A1-2 (0.4mm)"): none of the printers has a nozzle that fits the file.
  A dual-nozzle file reads "No H2D has the nozzles the file prints with (left
  0.4mm): H2D-1 (left 0.2mm)".
  Fit the matching nozzle, or edit the job — see [Nozzle Size](#nozzle-size).
  This reason only appears when no other printer could take the job; if a
  fitting printer is just busy, the job waits as **Busy**.
- **Waiting on \<sensor\>**: A [Home Assistant sensor](sensors.md#hold-prints-while-alerting)
  set to hold prints is alerting — an enclosure door left open, say. The job
  starts by itself once the sensor clears; nothing is cancelled.
- **\<printer\> needs \<filament\>** (e.g. "A1 Left needs PLA Earth Brown"): the
  printer the job was about to go to has no tray loaded with a filament the
  plate prints. The reason names that printer, and the color by its name where
  the job knows it, otherwise by its code ("PETG #2850E0"). A model-based job
  that gave its printer back reads **Needs \<filament\>**, with no printer. Rather
  than let the printer pick a substitute, the job is held for a manual start.
  This applies to jobs on a specific printer too, not only model-based ones.
  Load the spool and press **Start**: Bambuddy finds it and the job prints.
  If the filament is still missing, **Start** names it and offers **Print
  Anyway**, which sends the job the way it went out before. A model-based job gives its
  printer back when it is held, so **Start** lets the queue choose among all
  printers of that model again.

### Printer Model Compatibility

A sliced file holds G-code for the printer model it was sliced for, and a printer runs whatever G-code it is sent: an A1's filament changes drive a P1S's toolhead into its frame. So a file only goes to a printer that can run it, whether the job names one printer or **Any \<model\>**:

- **Same model, or the X1/P1 family:** an X1C, X1E, X1, P1S or P1P file runs on any of those. A specific printer of another model in that family shows a warning, such as "File was sliced for X1C, but printing on P1S", and prints.
- **Any other model:** refused. In the printer picker such printers are marked **incompatible with \<model\> G-code** and can't be picked; **Select all** leaves them out. A printer already picked (or the one the dialog was opened for) shows the reason in red, and **Print** stays off. Re-slice the file for that printer to print it there.
- **A file that doesn't say which printer it was sliced for** is never blocked.

The API refuses the same jobs with a 400 (`POST /queue/`, editing a job, the queue webhook). Moving several jobs at once leaves the ones the new printer can't run where they are and counts them as skipped; **Add to Queue** from the File Manager lists them as not added. A job that already names such a printer, from before this check or from a virtual printer or pipeline, waits with **File was sliced for \<model\>, which is not compatible with \<printer model\>**: move it to a compatible printer and it starts.

!!! tip "Print Farm Load Balancing"
    Model-based assignment is ideal for print farms with multiple identical printers. Queue prints to "Any X1C" and let Bambuddy distribute work automatically.

---

## :material-printer-3d: Cross-Model Alternatives

Model-based assignment spreads one job across identical printers. Cross-model alternatives spread it across **different** models — for a job you don't care which machine runs, when each machine needs its own slice.

### How It Works

1. Slice the same job once per printer model (an H2S slice and an H2C slice, for example)
2. In the **File Manager**, select both sliced files and press **Print (2 files)**
3. Keep **Alternatives** selected at the top of the print modal. The modal replaces the printer picker with the candidate list, in priority order
4. One queue item is created, carrying both files

The scheduler walks the candidates in your order and dispatches the first whose model has an idle printer. The moment one is chosen, its file, plate and nozzle mapping are written onto the queue item — from that point it is an ordinary single-file job, and history, reprint and archiving behave exactly as they do for any other print.

### Priority Order

Use the arrow buttons to order the candidates. Order only matters when more than one printer is free at the same moment: the topmost candidate wins, so the outcome is reproducible rather than depending on which printer the scheduler checked first.

If a printer accepts the file but never starts, that candidate drops behind the others for the next attempt, so the alternative gets a turn instead of the job spending its whole retry budget on the machine that is stuck.

### Multi-Plate Files

When the files hold several plates, which plate runs depends on whether the versions match:

- **Every version has the same plates** (the same plate numbers, with the same names): the modal shows the plate grid of a single file, and it works as it does for one file. Tick one plate, several, or **Select All**, and give each plate its own quantity. Each ticked plate becomes **its own** alternatives job, carrying that plate of every version (plate 3 of the H2S slice and plate 3 of the H2C slice), and the plates are grouped in one batch with a target per plate ([#3812](https://github.com/maziggy/bambuddy/issues/3812)).
- **The versions differ**: each candidate in the list has its own plate dropdown, and one job is queued with the plate picked for each file.

With several plates ticked, each plate has its own filament override panel, and its overrides go with that plate's job. The panels describe the plates of the version listed first when the dialog opened (reordering the list does not change that), and an override applies to that plate of every version. The check for filaments your group may not print covers every ticked plate, so **Print** stays disabled while any of them uses one.

If the queue refuses a plate, the other plates are still queued and the message names the refused plate, or says how many went in. The dialog stays open: the plates that were queued leave the grid and are never sent again, so pressing **Print** again queues only the rest, into the same batch. The batch only lists the plates actually queued, so a plate you give up on is not left owing. Trimming the batch needs the `queue:update_own` permission; without it, the batch keeps the plates it was created with.

### Rules

| Rule | Why |
|------|-----|
| One file per printer model | Two slices for the same machine aren't alternatives — there would be no basis to prefer one. Queue them as [separate jobs](file-manager.md#separate-jobs) instead |
| Each file must match the model it is offered as | Same cross-model safety gate that applies to any model-based item |
| At least one model must have an active printer | Slicing ahead for a printer you don't own yet is fine; a job nothing can run is not |
| No specific printer | Naming one printer defeats the purpose |

A cross-model item holds no file of its own — the files live on the candidates. Deleting one alternative leaves the job and its remaining candidates intact. If every candidate is deleted or trashed, the item is held with an explanation rather than failing during upload.

### Filament Overrides

The filament override list offers everything loaded across **all** the candidate models, not just the first. A spool loaded on only one of them is still offered — the job can land there, and choosing it simply narrows which candidates can match.

As everywhere else, the dropdown only offers filaments of the **same material** as the slot: overriding PLA with PETG isn't a colour swap. The list is empty (and the section hidden) when Bambuddy can't see any loaded filament, for instance when the printers are switched off.

There is no AMS slot mapping on a cross-model job, exactly as there is none on an ordinary "Any [model]" job — no printer has been chosen yet, so there are no trays to map to. The scheduler derives the mapping against the printer it actually picks.

### In the Queue

A pending cross-model item shows **Any H2D / X1C**, naming every model it is waiting on, and is grouped under the same heading rather than filed under one of them. Its name comes from the first candidate, as `x1c.gcode.3mf +1 more`. When the versions of a multi-plate file print the same plate, the name is followed by that plate, as `x1c.gcode.3mf +1 more • Plate 3`; when they print different plates, each model's line names its own.

The card shows the plate and the filament colours the job will print, including the overrides you chose. When the alternatives differ, it shows them per model, as `H2D · Plate 2: PLA · Red` and `X1C: PETG · Blue` ([#3846](https://github.com/maziggy/bambuddy/issues/3846)).

Its print time is the **longest** of its versions that can print (file not in the trash, with a known time) until a printer picks one, the worst case, shown as **up to 9h 5m** when the versions take different times ([#3823](https://github.com/maziggy/bambuddy/issues/3823)). Hover it to see each model's time. That time counts in the queue's total, in its order's total on the order card, in **Sort by Print Time** and in its [ETA](#per-job-eta). Once a printer picks a version, the job shows that version's time.

If it can't start, the waiting reason is given per model — for example `H2D: Busy: H2D-1; X1C: No matching material/color`. When every model is merely busy, that reads as a plain busy message and raises no notification, since nothing needs your attention.

### Editing a Queued Job

Opening **Edit** on a cross-model item shows its alternatives read-only, each with its plate and filament colours. You can still change the schedule, quantity and print options; you cannot assign a specific printer or narrow it to one model, and the API refuses both.

That's deliberate: a queue item that had both alternatives *and* an assigned printer would dispatch down the fixed-printer path, which has no file to send. To change the candidate set, cancel the item and queue it again.

### Grouping Files Permanently

Selecting files each time is fine for a one-off. To make it stick, select the sliced files and choose **Group as versions**. After that, printing **any** member offers the whole group automatically — useful when you sliced the second version weeks after queueing the first.

In the File Manager a group is **one** card, row or column entry with a **N versions** badge, which opens to list the versions. The count includes members in other folders and counts only the versions you may read. See [Version Groups in the File Manager](file-manager.md#version-groups-in-the-file-manager).

Printing the group from its card, or ticking it together with other files and pressing **Print**, queues **one** job with the versions as printer alternatives, the same as selecting the files yourself ([#3462](https://github.com/maziggy/bambuddy/issues/3462)).

!!! note "Changing a group"
    Changing a group (ungroup, rename, reorder, add or remove a version) changes what its files do in the queue, so it needs permission to change **all** of its files. See [Who may change a group](file-manager.md#version-groups-in-the-file-manager).

Files sliced through Bambuddy's own **Slice** button are grouped automatically on upgrade, where the same source produced two or more slices for different printers.

---

## :material-format-list-checks: To Do List

A queued job can wait for many things: a plate to clear, a filament to load, a click on **Start**. The **To do** list shows all of them in one place, grouped by printer, so you do not have to check every printer card and every queue row ([#3615](https://github.com/maziggy/bambuddy/issues/3615)).

### Where to Find It

- **A badge** with the number of open entries, in the navigation next to the other header icons. Click it to open the list in a panel. On a phone the panel is a sheet from the bottom of the screen. The badge is hidden when there is nothing to do.
- **The To do tab** on the Queue page, between **Queue** and **Batches**, with the same count. `/queue?tab=todo` opens it directly. When nothing waits, it says so.

The list updates by itself when the queue or a printer changes. There is no refresh button.

### Groups and Entries

Each group is a printer. Under it, each **entry** is one thing to do, with the jobs that wait for it. With more than two jobs the entry shows the number of jobs instead of their names.

A job queued for a printer model ("Any P2S") is listed in an **Any &lt;model&gt;** group, because it has no printer yet.

### What Each Entry Means

The entries of a printer come in this order: what keeps the printer from taking any job first, then the filament, then the jobs that only wait for a start.

| Entry | What it means | What to do |
|-------|---------------|------------|
| **Confirm the plate is clear** | The printer waits for you to confirm that the plate is clear, and a job could go to it | Clear the plate, then click **Plate is clear**. Works while the printer is switched off |
| **Plate changer empty** | The printer's [plate changer](printer-control.md#plate-changer-capacity) has no plate left, so the queue sends it nothing | Refill the plate changer and empty its bin, then click **Refilled / Emptied** and confirm. The count goes back to the capacity |
| **Insert an SD card or USB drive** | The printer reports that it has no SD card or USB drive to store files on, so every upload to it would be refused. Jobs pinned to it wait with **No SD card or USB drive: &lt;printer&gt;**, and "Any &lt;model&gt;" jobs go to another printer. The A1 and A1 mini print from internal storage and are never held | Insert the card or the USB drive, or check that the printer detects it. The job goes out on the next queue check once the printer reports the card |
| **Blocked by a sensor** | A [sensor](sensors.md#hold-prints-while-alerting) holds the printer, for example the enclosure door. The entry names the sensor | Fix what the sensor reports, for example shut the door. The job starts by itself |
| **Printer did not power on** | The [Auto Power On](smart-plugs.md#auto-power-on) plug did not switch the printer on | Check the plug and the printer, or switch the printer on by hand |
| **Last print failed on &lt;printer&gt;** | Only in an **Any &lt;model&gt;** group. A job set to [Require previous success](#bulk-edit-modal) waits because the last print failed on the printers of its model that are free. The entry names those printers ([#4021](https://github.com/maziggy/bambuddy/issues/4021)) | Check the printers, then click **Resume after failure** and confirm. This clears the failure on every printer of the model you can use, as the Resume banner on the Queue page does. It needs the `queue:update_all` permission |
| **Restore the file from the trash** | The job's library file is in the [trash](file-manager.md#restoring-or-permanently-removing-trashed-files), so the job cannot start. The entry names the file. The job waits with the reason "'&lt;file&gt;' is in the library trash — restore it to print this job" and asks for nothing else: no filament, no plate. A job with [versions for several models](#cross-model-alternatives) waits only when none of its versions is left to print: a version in the trash is skipped, and the job prints on another model's printer. When every version is in the trash, there is one entry per file, and restoring any one is enough. A [staged](#queue-staged-prints) job keeps what it waits for after the trash text ("…; Needs PLA Red"), so that comes back once the file is restored | Click **Open trash** and restore the file. The job then goes on like any other |
| **Load filament** | A job needs a filament that no tray holds. The entry shows the colour and the type, and the nozzle for a dual-nozzle job. A filament with a [forced colour](#force-color-match) that no spool in the inventory has left is marked **none left in inventory**: it has to be bought, not loaded | Load the filament. Click **Open printer** to go to the printer card. The job starts by itself |
| **Replace spool** | The filament is loaded, but its spool holds less than the job needs ([Enough Filament](#enough-filament)). The entry names the slot, what the spool has left and what the job needs, for example "Not enough PLA Red: A2 has 20 g, the job needs 300 g" | Load a fuller spool. A job that waits for a manual start still needs **Start**, and **Print anyway** starts it with the spool it has |
| **Start the staged job** | A job is [staged](#queue-staged-prints) or waits for review | Click **Start**. If the filament is short or a tray is missing, you are asked to confirm **Print anyway** first. When both, one question names the missing filament and the short spools, since Print anyway skips both checks. The question is about the trays the job will print from: if the spools were moved since the job was queued, its trays are matched again, and the job prints from those. When the printer reports no trays (switched off, or not heard from since Bambuddy restarted), **Start** asks nothing and releases the job: the trays are checked once the printer is on, and if anything is short or missing the job waits again and asks you then |

A printer entry (plate, plate changer, sensor, power on) appears only while a job waits for that printer. A printer that waits for a plate, but has no job for it, is not listed. A job [scheduled for later](#scheduled-prints) is not on the list before its time, and a job whose file is in the trash counts only for its **Restore** entry.

A **Load filament** or **Replace spool** entry of a staged job follows what it was read from: it goes when you load the filament or assign a fuller spool, and it is read again when you edit the job's colours or move it to another printer. While the printer is switched off the entry stays as it was. An entry without a printer has an **Open queue** button instead, which switches to the Queue tab.

#### Filament for a Printer Model

A **Load filament** entry in an **Any &lt;model&gt;** group lists the printers where loading the filament lets the job start, for example "Load filament on P2S-1 or P2S-2". These are the printers that miss the fewest filaments. Load it on any one of them. A **Replace spool** entry for several printers lists them without a slot, since the slot differs from printer to printer.

Jobs that need the same filament on the same printer share one entry. A short spool and the same filament missing, short spools in two different slots, and a filament to load and one with none left in inventory are separate entries. When several jobs wait for the same short spool, the entry names the most any of them needs.

### Actions and Permissions

- **Plate is clear** and **Refilled / Emptied** need the same permission as the buttons on the printer card.
- **Start** works as on the queue row. You can start your own jobs, or any job with the permission to manage all queue jobs. A job that waits for review can be started only by someone who may start unreviewed jobs. A button you may not use is disabled and says why.
- You see only the jobs you may see in the queue, and only printers in your printer scope.
- After **Plate is clear** or **Refilled / Emptied** the queue looks for the next job at once. When an action is refused, for example because another user already did it, the list is read again.
- In the panel, **Escape** closes a question asked from the list first, then the panel.

### Using It on a Phone

Open the badge and the panel fills the width of the screen. The buttons are sized for touch. Typical use: you walk to the printer, clear the plate, tap **Plate is clear**, and the next job goes on.

### After a Restart

Plate, plate changer, interlock, staged and power-on entries come back at once. A **Load filament** entry for a job that is not staged comes back on the next scheduler pass, a few seconds after the start. A **Load filament** entry of a staged job comes back once its printer has reported its trays.

!!! info "What it does not show"
    The list is about what the **queue** waits on. It does not show printer errors (HMS), and it sends no notification. Use [notifications](notifications.md) for alerts.

---

## :material-bell-ring: Queue Notifications

Get notified about queue events. Configure these in **Settings → Notifications** under "Print Queue":

| Event | Default | Description |
|-------|:-------:|-------------|
| **Job Added** | Off | Job added to queue, from any source (print dialog, File Manager, webhook, virtual printer, pipeline run, order dispatch). Several jobs added at once are one message per printer |
| **Job Assigned** | Off | Model-based job assigned to a printer |
| **Job Started** | Off | Queue job started printing |
| **Job Waiting** | On | Job waiting for filament (actionable). With [Loaded Filament First](#loaded-filament-first), sent once per job |
| **Filament Out of Stock** | Off | A job waits for a forced color with none left in the inventory. Only sent while **Show inventory colours** is on |
| **Job Skipped** | On | Job skipped due to previous print failure |
| **Job Failed** | On | Job failed to start (upload error, etc.) |
| **Queue Complete** | Off | All queued jobs finished |

!!! tip "Actionable Notifications"
    The most important notifications (Waiting, Skipped, Failed) are enabled by default because they require user action. Enable others based on your monitoring needs.

[:material-arrow-right: Set up notifications](notifications.md)

---

## :material-history: Queue History

The **History** tab shows completed, failed, cancelled, and skipped prints in a responsive **1 / 2 / 3-column grid** that adapts to viewport width, so a long history uses available horizontal space instead of one row per line.

### What each history row shows

- Status icon and colored left border (green for completed, red for failed, orange for skipped, grey for cancelled)
- Source file name and small thumbnail
- Relative time (e.g. "2h ago"), with the absolute timestamp on hover
- **Filament color swatch + weight + type** when known
- **User attribution** &mdash; who started the print (when authentication is enabled)
- **Print duration**
- **Inline error message** on failed / skipped rows, so you don't need to expand the row to see why it failed
- **Re-queue** and **Remove** actions

### Thumbnail hover preview

Hover any small thumbnail, on a history row or on a card in the **Queue** tab, to pop out a **256&times;256 preview** next to it. It opens to the left when there is no room on the right, and closes when you move away or scroll. Desktop only; touch devices skip this affordance.

### Batch parents in history

Sibling rows from the same batch collapse into one parent row with **status-rollup chips** (e.g. `3 OK / 1 failed`) and the latest activity timestamp. Click the parent to expand and see each child individually.

### Clear History

**Clear History** (History tab, needs permission to delete queue items) removes the finished runs the History tab shows under the current **printer**, **status** and **location** filters, so you can clear one printer's or one location's history and keep the rest. The confirmation names how many that is. Runs a batch order still needs are kept as cancelled, and the result says how many were kept.

History helps you:

- Track throughput
- Identify patterns
- Debug issues

---

## :material-api: API Access

Manage queue programmatically:

```bash
# Add to queue (accepts an optional batch_id to attach to an existing batch)
POST /api/v1/queue

# Get queue status. `status` takes several statuses comma-separated,
# e.g. ?status=pending,printing
GET /api/v1/queue

# Remove from queue. Responds with `deleted`: false when the item was cancelled
# instead, because it is the last run its order could re-queue that plate from
DELETE /api/v1/queue/{id}

# List all batches
GET /api/v1/queue/batches

# Get a batch
GET /api/v1/queue/batches/{batch_id}

# Create a batch — empty, with existing pending item_ids to group manually,
# or with `plates` to make it an order carrying per-plate targets
POST /api/v1/queue/batches

# Edit an order: name, notes, due date, project link, or the per-plate targets
PATCH /api/v1/queue/batches/{batch_id}

# Queue the runs an order still owes — all of them, one plate, or capped by `limit`
POST /api/v1/queue/batches/{batch_id}/dispatch

# Ungroup a batch — clear batch_id from every owned member; delete the batch row when empty
POST /api/v1/queue/batches/{batch_id}/ungroup

# Cancel a batch
DELETE /api/v1/queue/batches/{batch_id}
```

See [API Reference](../reference/api.md) for details.

---

## :material-upload: Background Print Dispatch

When the scheduler starts a queued print, the FTP upload and print-start command run in the background. The UI responds immediately and you can continue browsing while the file transfers.

### Progress Tracking

A persistent toast notification shows real-time dispatch progress:

- **Upload progress bar** for each active job
- **Status badges**: Dispatched → Processing → Completed / Failed / Cancelled
- **Cancel button** to abort an in-progress upload (cleans up partial files on the printer)
- **Batch progress** (e.g., "2/3 complete") when dispatching to multiple printers

### How It Works

1. You click **Print** and Bambuddy creates queue item(s) through `POST /api/v1/queue/`
2. When a queue item is ready, the scheduler creates a dispatch job
3. The background dispatcher picks up the job and starts the FTP upload
4. Progress updates stream to all connected clients via WebSocket
5. After upload completes, the dispatcher sends the print-start command to the printer
6. If you cancel mid-upload, the partial file is deleted from the printer's SD card

!!! info "Per-Printer Queuing"
    Each printer can only have one active dispatch at a time. If you send a second print to the same printer, it waits until the first completes. Different printers upload concurrently, up to the limit set by [Concurrent Uploads](#concurrent-uploads).

!!! warning "If a printer takes the file but never starts"
    Bambuddy waits for the printer to actually begin printing after it accepts the file. If it never does, the job is put back in the queue and dispatched again — but only up to **three** times. After that the item is marked failed rather than re-uploading the same file indefinitely, because at that point the fault is on the printer: check its screen for a prompt or an error, and check that its SD card is inserted and readable.

    A printer that answers the print command with a failure, for example HMS 0502-4014 *"The slice file is incomplete"*, is not retried: the job fails at once with the printer's error code and text, because the same file would be refused again. A failure still showing from the printer's previous print does not count.

!!! info "If the file never reaches the printer"
    When the printer's file service refuses the upload, does not answer, or drops the connection, the job stays in the queue instead of failing, and Bambuddy sends that printer no new jobs for five minutes. That includes a printer whose SD card or USB drive is missing, full or unusable, and a printer that rejects the access code: failing the job would only hand the printer the next one, which would fail the same way. A job for any printer of that model goes back to the pool, so another printer of the model can take it; while none can, it shows the reason below for the refusing printer. A job assigned to that printer waits there, shows why, and is sent again when the wait is over:

    - *"&lt;printer&gt; refused to store the file — check its SD card or USB drive. Bambuddy will retry automatically"*
    - *"&lt;printer&gt; refused the file transfer — check its access code on the Printers page. Bambuddy will retry automatically"*
    - *"&lt;printer&gt; has no file-transfer sessions left (421 too many connections) — if this does not clear within a few minutes, restart the printer. Bambuddy will retry automatically"* when the printer answers that it has too many connections open. Printers have been seen to stay in that state until they are restarted.
    - *"&lt;printer&gt; is not accepting files — Bambuddy will retry automatically"* for everything else

    If the printer refuses again, the wait doubles each time, up to an hour, and the first upload that gets through resets it. After you fix the card or the access code, the job goes out at the next retry. A printer that reconnects, for example after a restart, is tried again right away; if it still refuses, the next wait is the longer one. You get one **Job Waiting** notification per outage, on the first refusal, not one per retry, and another only if the outage turns into something to fix (a refused card after a dropped connection). **Keep bed warm between prints** does not heat a printer while it waits. A file whose name no card can hold (a character such as `:` or `?`), an upload rejected for its path (550), an unrecognised failure, or an upload too slow to finish still fails the job.

---

## :material-lightbulb: Tips

!!! tip "Overnight Prints"
    Schedule longer prints to start overnight - wake up to finished prints!

!!! tip "Smart Plug Combo"
    Combine scheduling with auto power-off for hands-free operation.

!!! tip "Queue Batch Jobs"
    Queue multiple small prints for efficient batch production.

!!! tip "Priority Management"
    Move urgent prints to the top of the queue with drag-and-drop.

!!! tip "Estimated Times"
    Check estimated durations when scheduling to avoid printer conflicts.

!!! tip "Auto-Drying Between Prints"
    Enable [queue auto-drying](ams.md#queue-auto-drying) to automatically dry filament during idle gaps between scheduled prints. For printers without scheduled prints, [ambient drying](ams.md#ambient-drying) keeps filament dry on any idle printer automatically. Multi-material setups can configure a [per-filament humidity threshold](ams.md#per-filament-humidity-threshold) so Nylon, PLA, and ASA each trigger drying at their own level.
