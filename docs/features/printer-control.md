---
title: Printer Control
description: Print from printer cards, view printer info, control print speed, chamber, fans, and AI detection settings
---

# Printer Control

Bambuddy provides control over various printer settings and features directly from the web interface.

!!! info "Refreshed printer card in 0.2.4.8"
    The printer card was redesigned in 0.2.4.8 with a tighter layout, popovers for all controls (temperature setpoints, fan speeds, jog), and a bottom-aligned power row. Quick-select values in the popovers are user-customizable under **Settings → Workflow → Printing → Temperature & Fan Presets**.

---

## :material-printer: Print from Printer Card

Start prints from any printer card — no need to navigate to File Manager first.

### Print Button

A green **Print** button appears on each printer card:

1. Click the **Print** button at the bottom of the printer card
2. A file upload modal opens — select a `.gcode` or `.gcode.3mf` file
3. The file is automatically uploaded to your library
4. The **Print Modal** opens with the printer pre-selected
5. Configure filament mapping, print options, and dispatch option, then click **Print**

The printer selector is hidden since the target printer is already known.

Dispatch options control where the new queue item is placed:

| Option | Behavior |
|--------|----------|
| **ASAP** | Adds the item at the top of the printer's queue |
| **Queue** | Adds the item at the end of the printer's queue |
| **Schedule** | Adds the item to the queue, gated until the scheduled time |

### Drag & Drop

Drag a sliced file directly onto any printer card to start printing:

1. Drag a `.gcode` or `.gcode.3mf` file from your computer onto a printer card
2. A green overlay appears — **"Drop to print"** when the printer would start it straight away, **"Drop to queue"** when it would wait
3. Drop the file — it uploads to your library automatically
4. The **Print Modal** opens with the printer pre-selected
5. Configure filament mapping, print options, and dispatch option, then print

!!! tip "Accepted File Types"
    Only sliced files (`.gcode` and `.gcode.3mf`) are accepted for drag-and-drop printing. Other file types will show an error. Use the File Manager to upload non-printable files.

### Busy and Offline Printers

Both routes work whatever the printer is doing. Since 1.2.6 ([#2849](https://github.com/maziggy/bambuddy/issues/2849)) a printer that is mid-print, paused, drying or offline still takes a dropped file and still shows its **Print** button — it simply queues the job instead of starting it.

This was always what happened underneath: every print Bambuddy sends becomes a queue item, and dropping onto an idle printer just means the scheduler dispatches it immediately. Refusing the drop only sent you to the File Manager to do the same thing by hand.

The overlay says which one you are getting. **"Drop to queue"** appears whenever the job would wait — a print in progress, a paused job, an AMS partway through a drying cycle, a plate still waiting to be cleared, or a printer that is offline. An offline printer's job dispatches when it reconnects, so you can queue work for a machine that is powered down.

### Printer Compatibility Check

Both flows automatically check if the file was sliced for a compatible printer model. If the file's `sliced_for_model` metadata doesn't match the target printer, you'll see an error and the file is removed from the library.

!!! note "Permissions Required"
    Both routes upload a file and then queue it, so both need **Library Upload** (`library:upload`) and **Queue Create** (`queue:create`). Printer Control (`printers:control`) is not involved. Before 1.2.6 the drop zone checked `printers:control` instead, so a user holding that but neither of the other two had the file uploaded and then rejected, leaving it stranded in the library.

---

## :material-information: Printer Information

View detailed printer information from the three-dot menu on any printer card.

Click **Printer Information** to see:

| Field | Description |
|-------|-------------|
| Model | Printer model name |
| Status | Connection status (online/offline) |
| State | Current state (idle, printing, paused, etc.) |
| IP Address | Network address (copyable) |
| Serial Number | Hardware serial (copyable) |
| WiFi Signal | Signal strength with quality indicator |
| Firmware | Current firmware version |
| Developer Mode | Whether LAN developer mode is enabled |
| Nozzle Count | Number of nozzles |
| SD Card | Whether an SD card is inserted |
| Auto-Archive | Whether auto-archiving is enabled |
| Print Hours | Total accumulated print hours |
| Location | Configured printer location |
| Added | Date the printer was added |

---

## :material-harddisk: Browse Printer Storage

Click :material-harddisk: **Browse printer files** in an expanded printer card's action bar to browse the printer's SD-card storage over FTP. FTP file access is independent of the live MQTT status, so an offline status badge does not by itself disable this button.

The file browser supports downloading individual files or combining multiple selected files into one ZIP archive. Preparation runs as a cancellable background job under Bambuddy's persistent data directory, shows completed-file progress, and hands the result to the browser as a normal download instead of holding it in memory. Video entries are stored without recompression; G-code, 3MF, and other entries are deflated. Selections are limited to 10 GiB and 30 minutes, Bambuddy checks free data-volume space before and during transfer, and a warning reports if only part of a selection could be retrieved. Closing the browser dialog cancels preparation and removes partial staging.

### Selecting Multiple Files

- Click a file row or its checkbox to select or deselect it.
- Click **Select All** to select every visible file.
- Click one file, then hold **Shift** and click another to select the visible range between them.
- Search filters and the current sort order determine which files are inside a Shift-selected range. Folders are not included.
- Navigating or changing the search filter discards selections that are no longer visible, so a hidden file cannot be downloaded or deleted accidentally.

!!! note "Permission Required"
    Requires the **Printer Files** permission (`printers:files`).

---

## :material-stop: Print Job Controls

Control active print jobs directly from the printer card:

### Stop Print

Cancel the current print job:

1. Locate the **Stop** button (:material-stop:) on the printer card during printing
2. Click to stop the print
3. Confirm in the modal dialog
4. Print is cancelled and printer returns to idle

!!! warning "Permanent Action"
    Stopping a print cannot be undone. The print must be restarted from the beginning.

### Pause / Resume

Temporarily pause and resume printing:

| Button | State | Action |
|--------|-------|--------|
| :material-pause: Pause | Printing | Pauses the print, filament retracts |
| :material-play: Resume | Paused | Resumes printing from where it stopped |

**To pause/resume:**

1. Click the **Pause** button during an active print
2. Confirm in the modal dialog
3. Printer pauses and displays "Paused" status
4. Click **Resume** to continue printing

!!! tip "When to Pause"
    Use pause to inspect the print, remove debris, or insert objects for encapsulation.

### HMS Error Actions (Resume / Stop / Continue / Check Assistant / …)

Each error in the HMS modal shows the same action buttons BambuStudio and Bambu Handy display — Resume Printing, Stop Printing, Continue, Retry, Filament Extruded, Check Assistant, Don't Remind Me, and so on. Click any button and Bambuddy sends the matching MQTT command back to the printer, so you can clear a paused-print dialog from your phone instead of walking to the device.

1. Click the **HMS indicator** on the printer card to open the error modal
2. Review the listed errors and their action buttons
3. Click the action you want — Bambuddy sends the matching command and the modal closes

Which buttons appear depends on your printer model and the specific error code, mapped against Bambu's published HMS catalog. Action labels are translated in all 13 supported locales.

For the full details on which commands each action sends (resume / idle_ignore type=0 vs type=1 / ams_control / etc.), see [HMS Error Monitoring → Error Actions](monitoring.md#error-actions-resume-stop-check-assistant).

### Clear HMS Errors

The HMS modal also includes a **Clear Errors** button at the bottom for codes that don't have specific actions or for dismissing stale errors after a print cancellation:

1. Click the **HMS indicator** on the printer card to open the error modal
2. Review the listed errors
3. Click **Clear Errors** to dismiss them

The clear command sends `clean_print_error` via MQTT and immediately removes errors from the UI. This is useful after print cancellation or transient events that leave `print_error` values behind.

!!! note "Permission Required"
    Both per-error actions and Clear Errors require the **Printer Control** permission (`printers:control`).

### Clear Plate

When a print finishes or fails and there are queued prints waiting, a "Clear Plate & Start Next" button appears on the printer card. Clicking it confirms that the build plate has been cleared, allowing the queue scheduler to start the next print.

The button also appears while the printer is powered down — with [Auto Power Off](smart-plugs.md) that is where most plates are cleared. The gate is Bambuddy's own state, so confirming it never touches the printer; the queue can then wake the machine for the next job instead of holding it back.

!!! note "Permission Required"
    Requires the **Clear Plate** permission (`printers:clear_plate`). This is a separate, more granular permission than `printers:control`, allowing admins to grant plate-clearing ability without full printer control access.

### Plate Changer Capacity

A printer that clears its own plate (a plate changer or a push-off) can run the queue unattended, but a print started on an empty magazine or into a full bin can damage it. Give the printer a **capacity** and Bambuddy counts the plates for you.

**Setting it up**

1. Open **Edit Printer**
2. Enter **Plate changer capacity** (1-999), for example the number of plates in the magazine
3. Save. The changer is counted as full

Leave the field empty or enter 0 to turn counting off. Nothing is counted, blocked or notified then.

**On the printer card**

The card header shows the count as a chip, for example **8/10**: green with plates to spare, amber at the last one, red at 0. Click the chip and confirm **Refilled / Emptied** to reset the count to the capacity. When the plate changer is empty, the expanded card also shows a red **Refilled / Emptied** button. Both work while the printer is offline or powered down.

To keep the card tidy, turn off **Show the plate count on the printer card** in **Edit Printer**. The count is still kept, and an empty plate changer is shown anyway.

**What uses a plate**

A print that finishes **successfully** and needs **no plate-clear confirmation** uses one plate. That means the printer's own **Require plate-clear confirmation** is *Off*, or it uses the setting and the setting is off.

A queue job that [clears its own plate](print-queue.md#files-and-jobs-that-clear-their-own-plate) swaps the plate itself, so its successful finish always uses one plate. That's true even on a printer whose own setting is *On* and still waits for the confirmation. A finish Bambuddy can't match to that job counts by the rule above.

- Failed and cancelled prints do not count
- The printer's own calibration runs do not count
- Prints started on the printer itself or from a slicer **are** counted

**At 0**

The queue sends the printer nothing:

- A job pinned to this printer waits with **Plate changer empty: &lt;printer&gt;**
- A job for a printer model goes to another printer of that model
- Bambuddy does not wake the printer through its smart plug and does not keep its bed warm
- The check runs before the dispatch and again after the upload, right before the print starts

Press **Refilled / Emptied** after you have refilled the changer and emptied its bin, and the queue carries on. Drying is not affected.

!!! warning "Printers without a plate changer"
    For printers that have no plate changer, set **Require plate-clear confirmation** to **On** in the printer's **Edit** dialog. Then they always wait for you to confirm the plate, whatever the global setting or a file says. Counting is only for printers that clear the plate themselves.

!!! warning "Known limits"
    - **Direct prints are not blocked.** A print started on the printer or from a slicer is counted but not stopped, the same as the plate-clear confirmation.
    - **A missed completion is not counted.** If Bambuddy is down when a print finishes, that plate is not counted. Press **Refilled / Emptied** when you refill the changer to resync.
    - **The plate-clear setting is read when the print finishes.** Changing it while a print runs applies to that print's count.
    - **A count that cannot be saved fails closed.** The printer is treated as empty until you reset it.

!!! note "Permissions"
    Setting the capacity needs permission to edit printers (`printers:update`). **Refilled / Emptied** needs the **Clear Plate** permission (`printers:clear_plate`).

### Confirmation Modals

All print control actions require confirmation to prevent accidental clicks:

- **Stop**: "Are you sure you want to stop this print?"
- **Pause**: "Are you sure you want to pause this print?"
- **Resume**: "Are you sure you want to resume this print?"

Toast notifications provide feedback after each action.

---

## :material-checkbox-multiple-marked: Bulk Actions

Select multiple printer cards and apply actions to all of them at once — ideal for print farms and multi-printer setups.

### Entering Selection Mode

1. Click the **Select** button (:material-checkbox-marked:) in the printer page header toolbar
2. Printer cards now show checkboxes — click cards to select/deselect
3. A floating toolbar appears at the bottom of the screen

### Selection Shortcuts

The floating toolbar provides quick ways to select printers:

| Button | Description |
|--------|-------------|
| **Select All** | Select all visible printers |
| **Select by State** | Dropdown to select all printers in a specific state (Printing, Paused, Finished, Idle, Error, Offline) |
| **Select by Location** | Dropdown to select all printers at a specific location (only visible when printers have locations assigned) |

When viewing printers grouped by location, each location header also shows a "Select All" link to select that group.

### Available Bulk Actions

| Action | Description | Confirmation |
|--------|-------------|:------------:|
| **Stop** | Cancel active prints on selected printers | :material-check: |
| **Pause** | Pause active prints on selected printers | :material-check: |
| **Resume** | Resume paused prints on selected printers | — |
| **Clear Notifications** | Clear HMS errors on selected printers | — |
| **Clear Bed** | Clear print bed on selected printers (may trigger queued jobs) | :material-check: |

Each action button is **smart-enabled** — it only activates when at least one selected printer is in the appropriate state. For example, "Stop" is only clickable when a selected printer is printing or paused.

### Permissions

- Stop, Pause, Resume, Clear Notifications require the **Printer Control** permission (`printers:control`)
- Clear Bed requires the **Clear Plate** permission (`printers:clear_plate`)

### Exiting Selection Mode

- Press **Escape** on your keyboard
- Click the **X** button on the floating toolbar

---

## :material-map-marker-multiple: Printer Locations

A location groups printers by where they stand: a room, a rack, a shelf. Queue jobs can target "any printer of this model in this location", and the Printers page can select every printer at a location at once.

Open the **Printer Locations** page with the button next to the sort control at the top of the Printers page. It lists every location with how many printers it holds; click one to see its printers and whether each is idle, printing, paused or offline. Printers without a location are listed at the bottom.

| Action | How |
|--------|-----|
| **Create a location** | **New Location**. A location can be empty, so you can set up a rack or room before its printers move in. |
| **Icon and colour** | Pick them when creating or editing a location. The colour shows as a stripe next to the icon. |
| **Rename** | The pencil button. Every printer in the location and every queued job that targets it move to the new name together. |
| **Move one printer** | The move button on the printer's row, then pick a location or **No location**. |
| **Move several printers** | Tick them (or **Select all** for printers without a location), then **Move** in the bar at the bottom. |
| **Remove a printer from a location** | The remove button on its row. The printer stays, without a location. |
| **Delete locations** | The bin button on one location, or **Select** to tick several and **Delete selected**. Their printers are kept, without a location. |

Search, sorting (by name or by number of printers) and **Hide empty** help find a location on a large farm; Bambuddy remembers the sorting and the hide setting in your browser.

!!! info "Shared by every user"
    Locations, their icons and colours are stored by Bambuddy, not in the browser, so every user and device sees the same ones. Each change is saved in one step: a failure never leaves a location half renamed.

!!! note "Names"
    A location name can be up to 100 characters. Two locations that differ only in upper and lower case ("Workshop" and "workshop") are not allowed, because jobs match a location by its exact name.

!!! tip "Queued jobs"
    Renaming a location updates the queued jobs that target it, and the batches that will queue more runs for it. Deleting one does not: a job aimed at that location keeps waiting rather than starting on a printer somewhere else, so edit or cancel such jobs yourself.

Viewing the page needs permission to see printers; changing locations needs permission to edit printers. You can still type a location into a printer's settings; it shows up on the page like any other.

## :material-skip-forward: Skip Objects

Skip individual objects during a print without stopping the entire job.

### How It Works

When a print starts, Bambuddy extracts object information from the 3MF file. You can then skip any object that's failing or that you no longer need.

The list is held in memory, so a Bambuddy restart in the middle of a print drops
it. Bambuddy rebuilds it from the print's archive when it comes back up, and the
Skip modal rebuilds it on demand as well — from the archived 3MF where there is
one, and from the printer only when there is not. Opening the modal is enough;
there is nothing to reload by hand.

### Using Skip Objects

1. Click the **Skip** button (top-right of printer card) during printing
2. A modal appears showing:
   - A **top-down build plate** matching the slicer's object layout
   - A checklist of the objects on the active plate
   - Any objects that were already skipped
3. Click objects directly on the build plate or check them in the list
4. Review the selected objects, then click **Skip Selected**
5. Confirm the action. The selected objects will be marked as skipped and won't be printed

If the printer refuses the skip, the objects are no longer shown as skipped and the log says why. If the printer has not listed them as skipped within a minute, the log records that too.

### Skip Objects Modal

| Element | Description |
|---------|-------------|
| Build plate | Clickable top-down view using the slicer's exact object-ID mask |
| Object list | Names, object IDs, and checkboxes for the active plate |
| Selection overlay | Highlights selected and previously skipped objects on the plate |
| Select All | Selects or clears every object that has not already been skipped |
| Skipped count | Shows how many objects were already skipped |

### Object Display

| Status | Appearance |
|--------|------------|
| Active | Available in both the plate view and checklist |
| Selected | Green highlighted overlay and checked list item |
| Skipped | Muted red overlay and strikethrough list item |

### Layer Requirement

!!! warning "Wait for Layer 2"
    Skip is only available after the first layer is printed. This is a printer limitation - the printer needs to establish object positions before allowing skips.

    A warning message appears in the modal when on layer 0 or 1.

### Requirements

For skip objects to work properly:

1. Enable **Exclude Objects** in your slicer (Bambu Studio / OrcaSlicer)
   - Go to **Other** → **Exclude objects**
   - This ensures each object gets a unique ID
2. Objects must be properly separated in the slicer
3. Clone/array objects may share IDs unless exclude is enabled
4. Print must have 2 or more objects

!!! tip "Select from the plate"
    The clickable plate uses the slicer's `pick_N.png` object-ID mask, so a click selects the same object ID that the printer firmware understands. If the mask is unavailable, use the object checklist instead.

!!! tip "When to Skip"
    Use skip objects when:

    - An object is failing but others are printing fine
    - You want to cancel part of a multi-object print
    - A support structure or test piece is no longer needed

!!! warning "Cannot Undo"
    Skipping an object is permanent for the current print. The object cannot be un-skipped once marked.

    Selecting every remaining object will stop the print job. Bambuddy shows an additional warning before sending that command.

---

## :material-thermometer: Chamber Control

For enclosed printers (X1 series, H2 series, H3C, P3C), control the chamber environment:

### Chamber Temperature

- View current chamber temperature
- Set target temperature on models with an active chamber heater (H2C, H2D, H2D Pro, H2S, X1E, X2D) — see [Temperature Setpoints](#temperature-setpoints) below
- Monitor heating/cooling status

### Chamber Light

Toggle the internal chamber LED directly from the printer card.

**Location:** Light button next to the camera button at the bottom of the printer card.

| State | Appearance |
|:-----:|------------|
| On | Yellow background, filled bulb icon with rays |
| Off | Gray background, outline bulb icon |

**To toggle:**

1. Click the light button at the bottom of the printer card
2. Light state changes immediately (optimistic update)
3. Toast notification confirms the change

!!! info "H2D Dual Lights"
    On H2D printers with dual chamber lights, both lights are controlled together.

---

## :material-volume-high: Printer Sounds

Turn the printer's own prompt sounds on or off from the printer card ([#3483](https://github.com/maziggy/bambuddy/issues/3483)): the music at the start and end of a print and the alert sounds. This is the same "prompt sound" setting as in Bambu Studio and on the printer's screen, so a quiet night does not need a walk to the printer.

**Location:** Speaker button in the Controls row of the printer card, next to the chamber light button.

| State | Appearance |
|:-----:|------------|
| On | Green background, speaker with sound waves |
| Off | Gray background, crossed-out speaker |

**To toggle:**

1. Click the speaker button on the printer card
2. The state changes immediately and a toast confirms it
3. The printer applies it at once; the card follows the printer's own report from then on

- The button appears only on a printer that reports the option. A printer that does not has no button.
- It needs the **Control** permission for printers, like the chamber light.
- The setting lives on the printer, so a change made at the printer's screen or in Bambu Studio shows on the card within a moment.
- There is no schedule yet (for example sounds off overnight); the button is manual.

---

## :material-thermometer-plus: Temperature Setpoints

Click any temperature card on the printer card (Nozzle / Bed / Chamber) to open a popover with quick-select buttons plus a custom-value input. Sending the setpoint is optimistic — the popover closes immediately and the toast confirms the printer accepted the command.

### Nozzle Temperature

| Item | Value |
|------|-------|
| Bounds | `0–320 °C` (0 turns the heater off) |
| Default presets | Off, 120 °C, 220 °C, 260 °C |
| Endpoint | `POST /printers/{id}/temperature/nozzle?target=N&nozzle=I` |
| G-code | `M104 T{nozzle} S{target}` |

On dual-nozzle printers (H2D), the temperature card opens a wider popover with separate **Left Temp** and **Right Temp** panels — set each nozzle independently. The L/R selector for switching the **active** extruder remains on the nozzle card next to it (`POST /printers/{id}/select-extruder`).

### Bed Temperature

| Item | Value |
|------|-------|
| Bounds | `0–140 °C` (0 turns the heater off) |
| Default presets | Off, 55 °C, 75 °C, 90 °C |
| Endpoint | `POST /printers/{id}/temperature/bed?target=N` |
| G-code | `M140 S{target}` |

### Chamber Temperature (heated-chamber models only)

Setting a chamber target via `M141` is only supported on printers with an **active chamber heater**: H2C, H2D, H2D Pro, H2S, H3C, X1E (up to 60 °C), X2D. Sensor-only models (X1C, P2S, P3C) still show the chamber reading but the temperature card is read-only there — the route 400s before sending the G-code to avoid a silent no-op at the firmware level.

| Item | Value |
|------|-------|
| Bounds | `0–65 °C` (0 turns the heater off) |
| Default presets | Off, 35 °C, 45 °C, 60 °C |
| Endpoint | `POST /printers/{id}/temperature/chamber?target=N` |
| G-code | `M141 S{target}` |
| Capability flag | `supports_chamber_heater` in `GET /printers/{id}/status` |

!!! info "H3C"
    The H3C's chamber heater only runs with the airduct in **Heating** mode; in Cooling mode the printer accepts the target and leaves the heater off. Bambuddy therefore switches the airduct to Heating before it sends a chamber target to an H3C.

### Customizable Presets

The three quick-select values per temperature category (and per fan category — see [Fan Speed Control](#fan-speed-control) below) are user-configurable under **Settings → Workflow → Printing → Temperature & Fan Presets**. The fixed "Off" button is always shown and is not part of the configurable triple. Empty stored value falls back to the built-in defaults shown above.

!!! note "Permission Required"
    Requires the **Printer Control** permission (`printers:control`).

---

## :material-speedometer: Print Speed Control

Change print speed presets on-the-fly during active prints without leaving the printer card.

### Speed Badge

A compact badge with a :material-gauge: gauge icon appears in the controls row, next to the fan status badges. It displays the current speed percentage at a glance.

| State | Appearance |
|:-----:|------------|
| **Active print** | Colored badge showing current speed % — click to open speed menu |
| **No active print** | Dimmed/disabled badge — visible but not interactive |

### Speed Presets

Click the speed badge to open a dropdown menu with four presets:

| Preset | Speed | Mode | Description |
|--------|:-----:|:----:|-------------|
| :material-tortoise: **Silent** | 50% | 1 | Quieter operation, reduced vibration |
| :material-printer-3d: **Standard** | 100% | 2 | Default slicer speed |
| :material-run-fast: **Sport** | 124% | 3 | Faster printing with good quality |
| :material-lightning-bolt: **Ludicrous** | 166% | 4 | Maximum speed |

### How to Change Speed

1. Locate the **speed badge** (:material-gauge: with percentage) in the controls row during an active print
2. Click the badge to open the speed dropdown
3. Select a preset — the command is sent immediately via MQTT
4. The badge updates to reflect the new speed

!!! tip "When to Adjust Speed"
    - Use **Silent** for night prints or noise-sensitive environments
    - Use **Sport** or **Ludicrous** for simple geometry where quality impact is minimal
    - Drop to **Standard** for detailed sections or overhangs

!!! note "Permission Required"
    Requires the **Printer Control** permission (`printers:control`).

---

## :material-snowflake: Airduct Mode (P2S / X2D / H2* / H3C / P3C)

Switch the chamber airduct between **Cooling** and **Heating** modes from the printer card. Available only on P2S, X2D, H2D, H2C, H2S, H3C and P3C — printers without an active airduct don't show the badge.

### Airduct Badge

A compact badge appears in the controls row, immediately to the left of the print speed badge.

| Mode | Icon | Color | When to Use |
|------|:----:|:-----:|-------------|
| **Cooling** | :material-snowflake: | sky blue | PLA / PETG / TPU — filters and cools chamber air |
| **Heating** | :material-fire: | orange | ABS / ASA / PC / PA — circulates and heats chamber air, closes top exhaust flap |

Click the badge to open a dropdown and pick the mode. The command is sent via MQTT (`set_airduct`) and the badge updates immediately on confirmation.

---

## :material-arrow-all: Jog Controls

Move the build plate, toolhead, or extruder directly from the printer card — useful for inspecting the plate through the camera after a print finishes, manually positioning the toolhead before loading filament, or purging the nozzle.

The jog popover groups all three axes: **Z** (the build plate on most models, the toolhead on a bed-slinger), **XY** (toolhead), and **E** (extruder). The popover is disabled entirely while a print is running.

### Z-Jog

A compact **move** badge (crossed arrows) appears in the controls row, between the print-speed badge and the Stop / Pause buttons. Click it to open a small popover containing:

- **↑ / ↓** buttons that move the Z axis by the selected step
- A **step selector** — `1 / 10 / 50 mm`

The badge is automatically disabled while a print is running.

#### Which way is up

The arrows describe what you will see move, so what they do depends on the printer:

| Printer | What the Z axis carries | ↑ does | ↓ does |
|---------|------------------------|---------|---------|
| X1 / P1 / H2 / P2S / X2D | the build plate | plate rises toward the nozzle | plate drops away |
| A1 / A1 Mini / A2L | the toolhead — the plate only moves in Y | toolhead lifts off the plate | toolhead descends toward it |

On a bed-slinger the buttons are labelled *toolhead* rather than *plate*, because its plate cannot move in Z at all.

The **API is the other way round: it does not care which printer it is talking to.** `distance` is a signed nozzle-bed gap in millimetres — positive opens the gap, negative closes it — and it goes onto the wire as the G-code Z value unchanged. `Z` is the nozzle-to-bed distance on every Bambu model, whether the bed drops away from a fixed nozzle or the nozzle rises off a fixed bed, so one call means one physical outcome everywhere.

!!! tip "Scripting the jog"
    **Positive `distance` is always the safe direction, on every model.** If you are moving the nozzle out of the way before doing something else, send a positive number and you cannot be surprised by a printer you did not test against.

!!! warning "Travel limits are not enforced on any manual move"
    Bambu's firmware does not apply its soft endstops to G-code it receives over MQTT, which is how every remote control sends a jog. This was measured for #2579 by logging the exact bytes: an H2D already at its Z limit was sent a clean `G91 / G1 Z-1.00 F600 / G90` with no `M211`, and ran straight past it — while the printer's own touchscreen refuses the identical move, because the touchscreen goes through the motion planner and injected G-code does not. Push-status reports no axis position either, so Bambuddy cannot clamp the move on its side from where the axis actually is.

    Nothing Bambuddy sends can be stopped by the firmware, so **a jog is on you.** Keep the step small as you approach the plate, and use auto-home first if the printer has not been homed since its last print. The jog popover carries the same warning.

### XY-Jog (Toolhead)

Move the toolhead by a signed relative X/Y distance per click. No direction table needed here: X and Y describe where the nozzle goes relative to the print on every model. The firmware enforces the print volume, and Bambuddy clamps the request server-side as a first guard.

| Item | Value |
|------|-------|
| Bounds | `±200 mm per axis` (non-zero on at least one axis) |
| Endpoint | `POST /printers/{id}/xy-jog?x=N&y=N` |
| G-code | `G91 / G1 XN YN F6000 / G90` |

Omitted axes are dropped from the G-code — passing only `x` jogs X-only, etc.

### Extruder Jog

Manually extrude or retract filament. Positive distance extrudes, negative retracts. Use this to purge before a colour change or test that filament is loaded into the hotend.

| Item | Value |
|------|-------|
| Bounds | `±100 mm` (non-zero) |
| Endpoint | `POST /printers/{id}/extruder-jog?distance=N` |
| G-code | `M83 / G1 EN F300 / M82` |

!!! info "Cold extrusion is firmware-blocked"
    Bambuddy doesn't enforce a minimum nozzle temperature client-side — Bambu's firmware refuses extrusion below its configured min-extrude temperature and the route returns a 500 on rejection. Setting a nozzle target via the [Temperature Setpoints](#temperature-setpoints) popover first is the recommended flow.

### Permissions

All jog and home actions require `printers:control`. With authentication enabled, anonymous and read-only users see the buttons greyed out.

### Under the Hood

| Endpoint | G-code Sent |
|----------|-------------|
| `POST /printers/{id}/bed-jog?distance=N` | `G91 / G1 ZN F600 / G90` |
| `POST /printers/{id}/xy-jog?x=N&y=N` | `G91 / G1 XN YN F6000 / G90` |
| `POST /printers/{id}/extruder-jog?distance=N` | `M83 / G1 EN F300 / M82` |
| `POST /printers/{id}/home-axes?axes=z ❘ xy ❘ all` | `G28` |

The `distance` parameter is validated server-side: Z and XY are bounded to ±200 mm, extruder to ±100 mm. All three reject `0`.

Two parameters that older versions of this page documented are gone, both because the clever behaviour they selected ended with the nozzle and the plate touching:

- **`&force=true` on the jog** wrapped the move in `M211 S0` / `M211 S1`. `M211 S0` turns the soft travel limits off *globally* — including on the printer's own touchscreen, until the next power cycle — and the UI sent it on every single jog. Bambuddy no longer touches `M211` at all. If a printer still runs past its limits from its own screen, an older build left them disabled at the firmware level: power-cycle it once to restore them.
- **`axes=z` and `axes=xy`** used to home only that axis. Homing Z alone can drive the bed into a toolhead that was never parked, so the endpoint always runs the printer's full auto-home sequence. The parameter is still accepted and still ignored.

---

## :material-door: SD Card &amp; Door Status Badges

The top status row of every printer card now shows two compact icon-only badges so you can see drive and enclosure state at a glance.

| Badge | Green | Red / Yellow | Notes |
|-------|:-----:|:------------:|-------|
| :material-sd: **SD Card** | inserted | red when missing | All printers |
| :material-door-closed: **Door** | closed | yellow when open | X1 / P1S / P2S / X2D / H2 series / H3C / P3C only |

Door state is detected from the right MQTT field per printer family (X1: `home_flag` bit 23, others: `stat` bit 23) and pushed live via WebSocket — no waiting for the next status poll.

---

## :material-refresh: Force Refresh

The printer card kebab menu has a **Force Refresh** entry that triggers an MQTT `pushall` request, asking the printer to re-broadcast its full status. Useful when a value looks stale and you don't want to fully reconnect (which would tear down the existing MQTT/FTP session).

---

## :material-wrench: Maintenance Mode

Take a printer out of service without removing it. Toggling Maintenance Mode tells Bambuddy to disconnect MQTT for that printer and stop including it in queue dispatch, the scheduler, model-based filament lookups, metrics, scheduled backups, and notification events. The printer card stays visible on the dashboard with an amber wrench banner and an **Exit** button, so the printer never disappears from your mental map — and you can flip it back in one click when the work is done.

### When to use it

- **Parallel Bambuddy installs sharing the same hardware.** A Bambu printer only accepts one MQTT client at a time; if you run a dev install and a prod install pointing at the same printer, the second connection flickers online/offline burning CPU and bandwidth. Put the printer in Maintenance Mode on the install that isn't actively driving it.
- **Under repair or awaiting parts.** Keep the card on the dashboard so the printer isn't forgotten, but make sure it can't pick up queued jobs while it's mid-disassembly.
- **Temporary suspension** while you do hardware work, network changes, or anything else that would make scheduled prints fail.

### How to toggle it

Three entry points, all wired to the same backend flag:

1. **Printer card three-dot menu → Enter / Exit maintenance mode** (wrench icon). One click, no dialog when the printer is idle.
2. **Exit button in the in-card amber banner** — visible whenever the printer is in Maintenance Mode.
3. **Edit Printer dialog → Maintenance mode** checkbox.

If you try to enter Maintenance Mode while a print is in progress (`RUNNING` / `PAUSE`), Bambuddy shows a confirmation dialog before flipping the switch — disconnecting MQTT mid-print stops progress tracking and completion notifications for that job, which is almost never what you actually want. Idle / `FINISH` / `FAILED` states skip the dialog and toggle directly.

### What happens behind the scenes

| Surface | Behaviour while in Maintenance Mode |
|---------|--------------------------------------|
| MQTT client | Disconnected immediately on toggle, reconnected on exit |
| Print queue dispatch | Printer is excluded from queue eligibility |
| Scheduler / shortest-job-first | Printer is skipped |
| Model-based filament lookup | Printer's filaments are not offered as overrides |
| Maintenance dashboard (scheduled tasks) | Printer is excluded from due/warning counts |
| Metrics + scheduled GitHub backup | Excluded |
| Print picker (Print Modal / Add to Queue / Reprint) | Hidden by default; "Show inactive" toggle reveals greyed-out cards with an "(inactive)" label |
| PrinterSelector + Edit Printer dialog | Both honour the flag, so an explicit pick is still possible from the modal |
| HMS / queue / firmware status pills on the card | Hidden — the printer isn't connected to report them |
| "Run Diagnostic" CTA | Suppressed — this is a deliberate state, not a connectivity bug |

### Maintenance Mode vs. the Maintenance dashboard

These two share a name but solve different problems:

- **Maintenance Mode** (this section) — a per-printer **on/off state** for "is this printer currently in service?" Flip when you start a repair, flip back when it's done.
- **Maintenance** dashboard (`/maintenance`) — interval-tracked **scheduled tasks** like *clean carbon rods every 50 hours*, *lubricate linear rails monthly*, *replace nozzle every 1000 hours*. See [Maintenance Tracking](maintenance.md) for the dashboard.

In practice they pair well: when you start a real maintenance task from the dashboard, flipping Maintenance Mode on the same printer keeps the queue from sending it work while you have the cover open.

---

## :material-fan: Fan Speed Control

Monitor **and control** cooling fan speeds in real time directly from the printer card.

### Real-Time Fan Status

The Controls section displays compact fan badges showing real-time speeds:

| Fan | Icon | Color | Description |
|-----|:----:|:-----:|-------------|
| **Part Cooling** | :material-fan: | Cyan | Cools printed layers (0-100%) |
| **Auxiliary** | :material-weather-windy: | Blue | Chamber airflow (0-100%). **Left Auxiliary** on the X2D |
| **Left Auxiliary** | :material-weather-windy: | Indigo | Second part cooling fan on the P2S (0-100%). **Right Auxiliary** on the X2D |
| **Chamber** / **Exhaust** | :material-air-filter: | Green | Exhausts hot air from enclosure (0-100%) |

!!! info "P2S / X2D accessory fans"
    The second auxiliary fan and the **Exhaust** fan are separate hardware on these models — optional add-on kits on the P2S, fitted from the factory on the X2D. Their badges appear **only when the printer reports the fan**, so a base P2S without the kits simply doesn't show them.

    The two models number their auxiliary fans the other way round. On the P2S the second fan is the left one, so the card shows **Left Auxiliary** then **Auxiliary**. On the X2D it is the right one, so the card shows **Left Auxiliary** then **Right Auxiliary**. Either way the badges read left to right.

    The enclosure fan badge is labelled **Exhaust** on the P2S, X2D, H2 series, H3C and P3C, matching Bambu Studio. The X1 series and P1S keep the **Chamber** label. Except on the P2S and X2D, the fan is built in and the badge is always shown.

Badges are always visible with dynamic coloring:

- **Active** (colored icon + text): Fan is running, shows current speed %
- **Inactive** (gray icon + text): Fan is off, shows 0%

### Setting Fan Speeds

Click any fan badge to open a popover with quick-select buttons (Off + three user-configurable presets) plus a custom value input.

| Item | Value |
|------|-------|
| Bounds | `0–100 %` (0 turns the fan off) |
| Default presets | Off, 50 %, 75 %, 100 % |
| Endpoint | `POST /printers/{id}/fan-speed?fan=part\|aux\|aux2\|chamber&speed=N` (`aux2` = the second auxiliary fan: left on the P2S, right on the X2D) |
| Encoding | Percentage is converted server-side to a 0–255 PWM value before being sent to the printer |

The optimistic UI update applies the new speed to the badge immediately; an error toast plus revert fires if the printer rejects the command.

Customizable presets per fan category live under **Settings → Workflow → Printing → Temperature & Fan Presets**.

!!! note "Permission Required"
    Requires the **Printer Control** permission (`printers:control`).

---

## :material-nozzle: Dual Nozzle Support

For dual-nozzle printers (H2D, etc.):

### Nozzle Status

View both nozzles:

- Current temperature
- Target temperature
- Heating status

### Nozzle Selection

See which nozzle is active during printing.

---

## :material-power: Power Controls

Control printer power state:

### Power Switch

If a smart plug is configured:

- **Power On** - Turn printer on
- **Power Off** - Turn printer off
- **Status** - View current power state

[:material-arrow-right: Smart plug setup](smart-plugs.md)

### Auto Power Off

Turn on **Auto Off** in the plug's **Automation Settings** and choose a **Turn Off Delay Mode**: **Time** (minutes after the print) or **Temp** (once the nozzle or the bed has cooled below its threshold).

[:material-arrow-right: Auto Power Off](smart-plugs.md#auto-power-off)

---

## :material-printer-settings: Print Settings Override

During an active print, you can adjust:

| Setting | Adjustable? |
|---------|:-----------:|
| Print speed preset | :material-check: |
| Part cooling fan | :material-check: |
| Chamber light | :material-check: |
| Pause/Resume | :material-check: |
| Cancel | :material-check: |

!!! warning "Limited Changes"
    Not all settings can be changed mid-print. Temperature and layer settings are locked.

---

## :material-lightbulb: Tips

!!! tip "Chamber Management"
    For ABS/ASA, keep the chamber warm. Open doors for PLA to prevent heat creep.

!!! tip "AI Detection Value"
    AI detection has saved countless prints. The small time cost is worth the protection.

!!! tip "Regular Calibration"
    Run bed leveling from the printer's touchscreen after major moves or every few weeks for best first layers.
