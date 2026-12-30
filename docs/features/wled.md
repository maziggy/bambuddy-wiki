---
title: WLED
description: Show each printer's status on a WLED light strip and highlight filament spools in the inventory search
---

# WLED

Bambuddy can use a WLED controller for each printer and activate existing WLED presets when the printer state changes. Colours, effects, and segments are configured in WLED itself. Bambuddy only maps printer states to saved presets and activates them.

The same WLED controllers (or other strips on the filament shelves) can also highlight the spools found in the **Filament** inventory search at their storage location. See [Spool search highlighting](#spool-search-highlighting-filament-search) below.

## Before you start

- Make sure the WLED controller is reachable over the network from the environment running Bambuddy.
- Create and save the desired colours and effects as presets in WLED before configuring Bambuddy.
- Use a WLED URL with an IP address or a reachable hostname. A `.local` hostname requires working mDNS resolution in Bambuddy's runtime environment; it may not resolve inside Docker.
- The URL must start with `http://` or `https://` and must not contain a username or password.
- Configure the integration separately for each printer.

## Enable WLED for a printer

1. Open **Settings → WLED**.
2. Select the printer.
3. Turn on **Enable WLED integration**.
4. Enter the **WLED URL**.
5. Click **Test connection** to check that Bambuddy can reach the controller.
6. Click **Load presets** to retrieve the existing presets from WLED.
7. Assign the desired printer states to those presets.
8. Click **Save**.

Not every state needs a preset. Select **Disabled — no preset** to leave a state unmapped. When an unmapped state occurs, Bambuddy uses the next state that applies and has a preset (see the priority order below). For example, without a **Filament problem** preset a filament runout shows the **Paused** preset. If no applicable state has a preset, the strip keeps its current preset.

## Printer state mappings

| State | When it applies |
|-------|-----------------|
| Idle | The printer is connected and reports `IDLE`, with no higher-priority condition. |
| Preparing | The printer reports `PREPARE` or `SLICING`. |
| Printing | The printer reports `RUNNING` or `PRINTING`. |
| Paused | The printer reports `PAUSE` for any reason other than a filament runout, for example a pause by the user. |
| Finished | The printer reports `FINISH`. |
| Failed / Error | The printer reports `FAILED`. |
| Awaiting plate clear | **Require plate-clear confirmation** applies to the printer (**Settings → Workflow → Queue & Dispatch**, or the printer's own value under **Edit**) and the printer waits for the plate to be confirmed clear, while it reports `IDLE`, `FINISH`, or `FAILED`. Where it does not apply, a finished print shows **Finished** and a failed one **Failed / Error**. |
| Filament problem | The printer paused because the filament ran out. |
| HMS error | The printer reports a fault that the printer card shows as an error. Notices such as "the top cover is open" do not count. |
| Offline | The printer is not connected to Bambuddy, was disconnected, or is set inactive. |

Special conditions can override the normal printer state. In priority order, Bambuddy checks Offline, Filament problem, HMS error, and Awaiting plate clear before using the normal state mapping.

## Finished timeout

Set **Finished timeout (seconds)** to automatically activate the configured **Idle** preset after the printer has remained in the effective **Finished** state for that many seconds.

- Set the value to **0** to disable the timeout.
- An **Idle** preset must be configured for the timeout to work.
- If the printer state changes before the timeout expires, the pending timeout is cancelled; it does not force the Idle preset over the new state.

## When WLED is unreachable

A WLED controller that is switched off or not reachable never holds up the printer. Bambuddy retries the current preset every 30 seconds until WLED answers, and a change of printer state is sent at once. The log gets one warning when WLED stops answering and one line when it answers again.

## Shared WLED strips

Several printers can share one WLED controller and LED strip. Enter the same controller URL for each printer, then configure the presets in WLED:

1. Create one segment per printer.
2. Set the desired colour or effect for that printer's segment.
3. Check only that segment and save a preset with **Checked segments only** enabled.
4. Repeat for the desired states, then map each printer to its corresponding presets in Bambuddy.

Bambuddy activates the saved preset. If the preset contains only the intended segment, a status change for one printer does not overwrite the other printers' segments. Keep shared controller settings, such as global brightness, out of these presets if they would affect the other printers. Bambuddy does not create or manage the segments.

## WLED preset limit

WLED supports up to **250 presets** per controller. Bambuddy offers the ten mappable states listed above. If every state has its own unique preset, each printer uses **10 presets**, giving an approximate maximum of **250 / 10 = 25 printers** based on preset slots alone.

Fewer mapped states or shared presets use fewer slots. Other presets on the controller also consume slots, and a shared-strip setup must fit within the controller's supported segment count. Bambuddy does not remove or bypass WLED's preset limit.

## Spool search highlighting (Filament search)

While you search the filament inventory, the storage locations of matching spools light up on their configured WLED strips. Printer status presets stay untouched because the highlight only uses the LED ranges configured on the locations.

### Prepare WLED

- Each storage location can use its own **WLED URL**, **WLED segment**, **first LED** and **number of LEDs**.
- Use one location per shelf cell (for example `Billy-01 R4C1`) if each cell should light up on its own, or one location with a wider LED range for a whole shelf or drybox. Several locations can share a controller and segment as long as their LED ranges do not overlap.
- First LED and number of LEDs are relative to the chosen WLED segment (0-based). Segment features such as grouping, spacing, reverse or mirroring are applied by WLED; Bambuddy assumes a 1:1 mapping.
- Do not use the same range for printer status and a spool location: while a search is active, the spool highlight overwrites that range. Other segments and untouched ranges on the same controller keep running.
- WLED must be reachable from Bambuddy over the network (`http://` or `https://`, IP address or resolvable hostname, no credentials in the URL). `.local` hostnames need working mDNS resolution and may not resolve in Docker.

### Configure locations

1. Open **Filament → Storage** (or **Manage locations** in the Filament toolbar).
2. Create or edit a storage location. Besides name, slot count and parent location, the editor has an optional **WLED** section:
    - **WLED URL** – controller address; leave empty to disable the highlight for this location.
    - **WLED segment** – segment ID in WLED (`0–31`).
    - **First LED** – first LED of the location relative to the segment (`0–1199`).
    - **Number of LEDs** – consecutive LEDs that belong to the location (`1–1200`; first LED + number of LEDs at most 1200).
3. Click **Test connection** to check the URL; WLED reports its name, version and LED count back.
4. Click **Save**.

Locations with WLED settings show a small lightbulb icon in the Storage tab and in the location list. Spools must be assigned to the location in their **Location** field; spools without a location or on a location without WLED settings are not highlighted.

### Global options

Under **Settings → WLED → Spool search highlighting**:

- **Enable spool search highlighting** – master switch.
- **Brightness** – 0–100 %.
- **Highlight colour** – used for every highlighted location by default.
- **Use spool colour** – a location with exactly one matching spool lights up in that spool's filament colour. Black and near-black neutral spool colours fall back to the highlight colour; other very dark spool colours are raised to a minimum brightness while keeping their hue. The configured brightness is applied afterwards. When several matching spools share one location, the location uses the fixed highlight colour.

### During the search

- As soon as text is entered in the **Filament** search box, the spools currently shown (including active filter chips) light their locations' LED ranges.
- When the search changes, ranges that no longer match are cleared again. When the search is emptied, has no matches, or the Filament page is left, the touched segments are released (`frz: false`) and the previously configured effect or printer status preset continues.
- If a WLED controller was off, Bambuddy switches it on for the highlight. It stays switched on after the search ends.
- The highlight clears automatically on the server after **2 minutes** without an update, so a closed tab cannot leave a segment frozen. While the search stays open, the page refreshes the highlight every **60 seconds**; an unchanged refresh only extends the expiry and sends no LED frames.
- An empty search (no search text) highlights nothing, even when filters are set.
- The highlight works in both the built-in inventory and Spoolman mode.
- If WLED is unreachable, Bambuddy retries with exponential backoff (2 s, 4 s, 8 s – capped at 30 s) without blocking the page, and retries a pending clear once WLED answers again.

Limits: WLED segment IDs `0–31`, first LED `0–1199`, LEDs `1–1200`, and first LED + LEDs at most 1200 per location. Ranges with more than 256 LEDs are written in several sequential requests automatically.

## Permissions

Changing the per-printer WLED configuration requires **`printers:update`**. With advanced authentication and printer groups, this permission is scoped to the printer: users can only change WLED settings for printers they are allowed to update.

The spool search section (configuration and connection test) requires **`inventory:update`**; highlighting during the inventory search requires **`inventory:read`**. This also lets API keys with inventory access (e.g. SpoolBuddy) manage the spool search configuration.
