---
title: AMS, Humidity & Drying
description: Monitor AMS and AMS-HT filament systems, manual and automatic remote drying, ambient drying, scheduled drying, configurable presets
---

# AMS & Humidity Monitoring

Bambuddy provides comprehensive monitoring for your AMS (Automatic Material System) and AMS-HT (High Temperature) units, and for the H3C's AMS 3H and the P3C's AMS 3P.

---

## :material-tray-full: AMS Slot Status

Each AMS slot displays:

| Information | Description |
|-------------|-------------|
| **Filament color** | Visual color swatch |
| **Material type** | PLA, PETG, ABS, ASA, etc. |
| **Remaining** | Estimated filament left |
| **Active** | Currently feeding indicator |
| **K** | Pressure advance value for the slot's calibration profile, when one is bound |

!!! note "When a slot shows no K value"
    Most printers do not report a K value per slot. They report the index of a
    calibration profile, and Bambuddy resolves the number from the printer's own
    [K-profile](k-profiles.md) table. A slot shows no K value when it has no
    profile bound, when the printer has not been asked for that nozzle's table
    yet, or when the index cannot be tied to one nozzle with certainty --
    Bambuddy shows nothing rather than the other nozzle's number.

    On a dual-nozzle printer the profile is matched to the slot's own hotend
    first. Some printers file one profile per filament rather than one per
    hotend, so both nozzles' slots point at the same entries; where that is
    what the printer sent, the calibration index is used on its own.

### Slot hover card

Hovering a slot opens a card headed by the filament's colour, with the profile, K factor, fill level and — when a spool from [Inventory](inventory.md) is bound to the slot — the spool's own name.

On a phone or tablet, tap the slot anywhere, including its material text, to open the card; tap it again, or anywhere else, to close it. With a keyboard, **Enter** or **Space** on a slot opens the card and moves into it, and **Escape** closes it. Only one slot card is open at a time.

**The header shows the spool's colour, not the printer's.** A printer reports one hex per tray and nothing else, so a multi-colour roll would otherwise read as a single flat band. When the bound spool carries **Extra colours** or an **Effect**, the header paints that spool's full swatch — the same gradient, colour wheel or effect overlay the Inventory page draws — and the colour *name* is the one you gave the spool rather than whatever Bambu calls that hex. A plain single-colour spool, and any slot with no spool bound, is unchanged.

!!! note "Spoolman mode renders the gradient but not the effect"
    Spoolman stores a filament's extra stops in `multi_color_hexes`, which Bambuddy reads, so gradient and multi-colour spools render the same in both inventory modes. Spoolman has no field for a surface *effect* at all — its only related field describes how the stops are laid out — so silk, sparkle, wood and the rest are available on internally-managed spools only.

### RFID Re-read

Refresh filament information for individual AMS slots:

1. Hover over an AMS slot on the printer card
2. Click the menu button (:material-dots-vertical:) that appears
3. Select **Re-read RFID**
4. A loading indicator appears while the printer reads the RFID tag
5. Filament information updates automatically when complete

!!! note "Availability"
    The re-read menu is hidden when the printer is busy (printing). Wait until the printer is idle to re-read RFID data.

!!! tip "When to Re-read"
    Use this feature when you've swapped a spool but the AMS hasn't automatically detected the change, or if filament information seems incorrect.

### Load / Unload Filament

Drive Load and Unload directly from any AMS slot or external spool — no need to walk to the touchscreen:

1. Hover over an AMS slot or external spool on the printer card
2. Click the menu button (:material-dots-vertical:) that appears
3. Select **Load** to feed that tray, or **Unload** to retract whatever is currently loaded

!!! note "Availability"
    The Load / Unload menu is hidden while the printer is `RUNNING`. Wait until the printer is idle.

!!! info "Dual-extruder H2D"
    On the H2D with two external spools, **Ext-L** (left) and **Ext-R** (right) each drive their own nozzle. Loading from Ext-R uses the right nozzle's actual current temperature for the load command (matching BambuStudio's behaviour); a sensible 215 °C fallback is used if the right nozzle reports as cold or unknown.

    **Unload** is aimed at the slot whose menu you used, so on a dual-nozzle printer with both hotends loaded it retracts the right one. If no hotend is fed from that slot, nothing is sent and Bambuddy says so.

!!! info "H3C (AMS 3H)"
    Every AMS 3H slot feeds its own PrintTool (hotend), so **Load** and **Unload** act on that slot's PrintTool: the printer picks it up from the rack, heats it, and puts it back when done.

    - **Unload**: the printer cuts the filament and pulls it out of the PrintTool, then asks you to **pull the filament back out of the AMS 3H slot by hand** — the AMS 3H can't rewind a spool. Bambuddy says so when you press Unload. If nobody pulls it within about a minute and a half, the printer reports *"Failed to unload filament. PrintTool N has been placed back on the Rack"*; pull the filament out and tap **Retry** on the printer.
    - **Load**: push the filament end into the slot's inlet until the AMS pulls it in and the slot shows its filament, then choose **Load**. A load into a slot that shows no filament is refused with a note saying exactly that, as in Bambu Studio.
    - **Unload all**: the button with the unload icon in the AMS 3H card header unloads every slot whose filament is in its PrintTool, in one go, like **Unload All** on the touchscreen. It only shows while at least one slot is loaded and asks to confirm first. The printer unloads the slots one after another; when it asks, pull the filament back out of the AMS 3H by hand, so stay at the printer.

!!! info "P3C (AMS 3P)"
    Every AMS 3P slot feeds its own PrintTool, so **Load** and **Unload** act on that slot's PrintTool, as on the H3C. The AMS 3P has no feeder motor, so the printer needs your hand for both:

    - **Load**: the slot needs a spool with its filament set. The printer picks up the PrintTool, heats it and asks you to **push the filament into the slot**; it carries on by itself once it detects the filament.
    - **Unload**: the printer pulls the filament out of the PrintTool, then asks you to **pull it out of the slot by hand**.
    - **Unload all**: the button with the unload icon in the AMS 3P card header unloads every slot whose filament is in its PrintTool, in one go, like **Batch Unload** on the touchscreen. It only shows while at least one slot is loaded and asks to confirm first. Bambuddy tells a loaded slot from the PrintTool that holds its filament, as the AMS 3P reports every slot the same way.

!!! info "With a Filament Track Switch fitted"
    A slot behind the switch can feed either nozzle, so **Load** asks which one before it sends anything — the same question Bambu Studio asks in the same place. Neither nozzle is preselected, and the one already fed from that slot is greyed out. See [Filament Track Switch (FTS) Support](#filament-track-switch-fts-support).

    If the switch is fitted but any AMS has not been assigned to an inlet yet, Load is refused with a note to finish **Manual AMS Setup** on the printer — until then the switch has no route to send filament down.

!!! warning "Permission"
    Load / Unload requires the `printers:control` permission — the same scope used to start, stop, pause, and resume prints.

### Configure AMS Slot

Manually configure AMS slots for third-party or generic filaments. This tells the printer which filament profile to use for a specific slot (temperatures, flow rate, pressure advance).

1. Hover over an AMS slot on the printer card
2. Click the menu button (:material-dots-vertical:) that appears
3. Select **Configure Slot**
4. Choose a filament preset (from Bambu Cloud, local OrcaSlicer imports, or the built-in Bambu filament catalog — see [preset sources](inventory.md#where-presets-come-from))
5. Select a matching K profile (pressure advance calibration)
6. Optionally set a custom color using the color picker
7. Click **Configure Slot** to apply

#### On a touchscreen { #touchscreen-slot-setup }

When you tap a slot with your finger, on a phone, a tablet or a touch panel next to the printer, the slot card opens with two large buttons at the top: **Change filament** and **Spool from inventory**. Load, Unload and the slot's details stay below them.

**Change filament** opens the Configure dialog on large filament buttons instead of the preset list:

1. Tap a filament. The filaments with the most spools in your [Inventory](inventory.md) come first (from Spoolman, when Spoolman is your inventory), including spools set to one of your own presets, then the generic profiles for PLA, PETG, ABS, ASA, TPU, PLA Silk and PC. Each button shows the material, the brand and how many spools you have.
2. Tap a colour. The colours of your spools of that filament come first, then the dialog's colour presets. The tap sends the setting to the printer, with the K profile chosen the same way as in the full form.

**More options** opens the full form described above.

With a mouse, the slot card and the Configure dialog look as usual, also on a computer that has a touchscreen. SpoolBuddy's full-screen Configure dialog always shows the full form.

**Color Picker Features:**

- 8 basic colors shown by default (White, Black, Red, Blue, Green, Yellow, Orange, Gray)
- Click **+** to expand 24 additional colors
- Enter custom hex codes or color names (e.g., "brown", "FF8800")
- Live preview of selected color

!!! tip "User Presets"
    Presets you made yourself &mdash; in Bambu Studio, in OrcaSlicer, or imported locally &mdash; are offered alongside Bambu's own. Bambuddy sends the preset's own filament ID when it has one, and keeps the slot on a resolvable ID when it hasn't. What that means on the printer's screen is explained just below.

#### Why the Printer May Still Show a Generic Filament { #custom-preset-display }

Bambuddy's slot card, the printer's own screen and Bambu Studio's Device tab are not answering the same question. Bambuddy shows the preset **you picked**, which it stores next to the slot. The printer and the slicer show whatever the **printer** could resolve from the slot's *filament ID* &mdash; an eight-character field that is the one thing a filament choice travels in.

So the three can legitimately disagree. A slot that reads as your custom preset in Bambuddy while both the LCD and Bambu Studio say *Generic PLA* is almost always one of the two cases below, not a setting that failed to arrive.

**1. The preset has no filament ID of its own.**

A custom preset only becomes a filament in its own right when it carries its own ID &mdash; a `P` followed by seven hex characters. Bambu Studio mints one when you create a genuinely new filament. It does **not** when the preset merely overrides a few fields of a generic base. An OrcaSlicer preset synced to *Bambu* Cloud has no such field at all; one synced to [Orca Cloud](orca-cloud-profiles.md) usually carries one, and Bambuddy reads it from there.

With no ID of its own, there is nothing custom to send. Bambuddy then puts an ID that does resolve in the slot, so the printer's calibration table and the slicer's filament matching keep working. For a Bambu Cloud preset, that is the ID the slot already had, or the generic for the material. For an Orca Cloud profile, it is the ID of the profile it inherits from, or the generic for the material, and the Configure dialog warns you when it had to use the generic. The name they show is that filament's, not your preset's. Bambuddy still sends the preset's full cloud ID alongside it, which is what lets Bambu Studio pick your settings up when it can.

!!! note "Why not send the custom ID anyway?"
    Earlier versions did. The cloud ID is eighteen characters and the field holds eight, so the printer stored a truncated fragment, reported success, and ended up pointing at something that resolves nowhere &mdash; the slicer showed *Generic* **and** the slot lost its calibration entry. Fixed in 1.2.6b1; see [#3003](https://github.com/maziggy/bambuddy/issues/3003).

**2. The printer has never seen the preset.**

Even a preset that has its own ID is only a *name* the printer can print on its screen once it has fetched your filament list from Bambu Cloud. It does that when you open the filament settings screen on the printer while it is connected to the cloud.

Developer Mode &mdash; which Bambuddy needs in order to control the printer at all &mdash; is LAN-only. Bambu state it plainly: Developer Mode *"will not allow the printer to be connected to Bambu Cloud, so it is exclusively working in LAN Mode"* ([Third-party Integration](https://wiki.bambulab.com/en/software/third-party-integration)). A printer that has only ever run in Developer Mode has no custom-filament data to resolve against and falls back to the material.

Bambu document the way around it on [Problems and solutions for Custom Filament](https://wiki.bambulab.com/en/software/bambu-studio/custom-filament-issue): create the preset with the printer in cloud mode, then *"go to the printer screen to select the Filament"* &mdash; entering that screen is what saves the filament data onto the printer itself. Afterwards the printer can name it in LAN mode too.

!!! warning "Presets flagged Action Required in Bambu Studio"
    A preset created by copying another *user* preset can never be fetched by the printer, whatever mode it is in. Bambu Studio flags these with **\[Action Required\]** in the Custom Filament list. Delete and recreate them from a Bambu base preset &mdash; the same page above walks through it.

#### Printer Model Filtering

Filament presets in the Configure AMS Slot modal are automatically filtered by the printer model. This means you only see presets that are compatible with the printer you are configuring:

- **Cloud presets** are matched by the model suffix in the preset name (e.g., `@BBL X1C`, `@BBL P1S`, `@BBL H2D`). Generic presets without a model suffix are always included.
- **Local presets** are filtered by their `compatible_printers` field to show only those that list the current printer model.
- The **currently-configured preset** for the slot is always shown in the list, regardless of model filter, so you can see what is already set even if the preset would otherwise be filtered out.

This filtering reduces clutter and prevents accidentally selecting a preset intended for a different printer.

The picker also filters by the **nozzle diameter actually installed** on the printer, not a fixed 0.4 mm. If you have a 0.6 mm nozzle fitted, you'll see the 0.6 mm profiles for your trays; on a dual-nozzle H2D each AMS shows the profiles for the nozzle that feeds it. Configuring a slot with a profile that doesn't match the installed nozzle is what causes the printer to reject a print with *"Failed to get AMS mapping table"* — see [Troubleshooting](../reference/troubleshooting.md#nozzle-size-mismatch).

On an **H3C** or **P3C** every AMS slot and every external input feeds one nozzle of its own (slot 4 feeds nozzle 4), and the nozzles in the rack can differ in size and type. The dialog uses that slot's nozzle, whichever one is on the toolhead, and shows it next to the K profile label, for example *Nozzle 4 · 0.6 mm HF*. A spool assignment or a tag read uses the slot's own nozzle as well.

#### Which K Profiles Are Offered

The **K Profile (Pressure Advance)** dropdown lists the calibrations stored on the printer itself, narrowed to the ones that suit the filament preset you picked above it. A profile is offered when either of these holds:

- Its **filament ID matches the selected preset's**. This includes Bambu's generic IDs — a slot set to *Generic PLA* offers every profile the printer calibrated under Generic PLA, whatever you named them. This is how Bambu Studio's Flow Dynamics list behaves, because the printer keeps one calibration table per filament ID.
- Its **name matches the preset's material** (and brand, when the preset names one). This is the fallback for printers that report no filament ID with their calibrations.

The profile currently bound to the slot is always shown, even if it matches neither rule, so the dropdown always reflects what the printer is actually using.

Below those, **Other K profiles on this printer** lists everything else the printer holds. Profile names are free text — a calibration named after its colour ("Dark Brown", "Marble") carries nothing that ties it to a material — so this group guarantees any profile on the printer can be selected. Picking one from it works exactly like picking a matching one: Bambuddy realigns the slot's filament context to the profile so the printer keeps the selection.

!!! tip "Nothing in the list?"
    If the dropdown is empty, the printer has no calibrations for the installed nozzle diameter. Run a Flow Dynamics calibration, or add one from [K-Profiles](k-profiles.md).

    On a dual-nozzle printer the list is narrowed to the hotend the slot feeds, but only when the printer files its calibrations that way. When it files one profile per filament instead -- both AMS units pointing at the same entries -- every profile is offered on both sides.

!!! note "H3C and P3C: one calibration per rack nozzle"
    These printers file each calibration under the one rack nozzle it was measured on. The first group lists the profiles of the slot's own nozzle, and each option ends with its nozzle number (*· Nozzle 4*). Profiles of the other nozzles are under **Other K profiles on this printer**, numbered the same way, so two 0.4 mm nozzles' profiles of one filament can be told apart.

    A spool remembers the profile you chose together with the nozzle it was chosen for. Moved to a slot on another nozzle, it does not take that profile along: choose one there and it is remembered for that nozzle.

#### Pre-Population for Configured Slots

When you open the Configure AMS Slot modal for a slot that already has a configuration, Bambuddy pre-populates the form fields so you can review or adjust the current settings without starting from scratch:

- **Filament preset** — The previously-configured preset is pre-selected. Bambuddy resolves this from the saved preset mapping or by matching the slot's `tray_info_idx` to the corresponding preset.
- **Color** — The color picker is pre-populated with the slot's current filament color.
- **K-profile** — The active pressure advance profile is pre-selected by matching the slot's `cali_idx` to the available K-profile entries.
- **Auto-scroll** — The preset list automatically scrolls to the selected item so it is visible without manual scrolling.

!!! tip "Quick Adjustments"
    Pre-population makes it easy to tweak a single setting (for example, updating just the color or K-profile) without re-selecting every field from scratch.

#### Reset Slot

**Reset Slot** at the bottom left of the dialog clears the slot's filament setting on the printer and the preset Bambuddy stored for it. It asks first, and it is not available while a print is running, paused or starting, since the print may be feeding from that slot.

### Multi-AMS Support

Bambuddy supports multiple AMS units per printer:

- Up to 4 AMS units (16 total slots)
- Each unit displayed with its slots
- Visual indication of active slot during printing

#### AMS 3H (H3C) { #ams-3h-h3c }

The H3C's AMS 3H holds nine spools — five at the front and four behind — and Bambuddy shows it as one card laid out the same way, as in Bambu Studio: slots 2, 4, 6 and 8 in the back row, 1, 3, 5, 7 and 9 in front.

- **Dryer**: only two slots of the AMS 3H can be dried (slots 6 and 8 on current units, as the printer reports them). The card draws a box around them with the dryer's own humidity and temperature; the card header shows the humidity and temperature of the rest of the AMS. **Start Drying** dries those two slots only, and the drying popover shows them as its dryer slots. [Auto-drying](#queue-auto-drying) dries the AMS 3H too: only the spools in those two slots set its temperature, time and [humidity threshold](#per-filament-humidity-threshold), and the dryer's own humidity starts a cycle, not the reading of the other seven slots, which drying can't lower. It doesn't start while the AMS hasn't reported its dryer slots, and the H3C doesn't dry while printing.
- **PrintTools**: the nine-position rack is shown on the printer card, with the PrintTool on the toolhead ringed. Slot *n* always feeds PrintTool *n*.
- **Load / Unload**: see the H3C note under [Load / Unload Filament](#load-unload-filament).

#### AMS 3P (P3C) { #ams-3p-p3c }

The P3C's AMS 3P holds seven spools, and Bambuddy shows it as one card with its seven slots in a row, named **AMS 3P**. Its slots are **3P-1** to **3P-7** in inventory, Spoolman, alerts and SpoolBuddy.

- **PrintTools**: the seven-dock rack is shown on the printer card, an empty dock as a dash (the P3C ships with five PrintTools). Slot *n* always feeds PrintTool *n*.
- **Humidity and temperature**: shown in the card header.
- **Load / Unload**: not offered, see the P3C note under [Load / Unload Filament](#load-unload-filament).
- **Drying**: the AMS 3P's drying module is optional. Bambuddy doesn't offer drying for it yet.

#### External Spool Holders

Printers without an AMS (or with filament loaded outside the AMS) use an external spool holder. The H2D is a dual-nozzle printer with two external spool positions — **Ext-L** (left) and **Ext-R** (right) — each feeding its respective nozzle. Bambuddy displays both external slots and supports configuring, color-setting, and K-profile assignment for each one independently.

The **H3C** has one external input per PrintTool, nine in all, named **Ext-1** to **Ext-9** as in Bambu Studio: **Ext-*n*** feeds PrintTool *n*. They share one card. Only the inputs that hold filament, or have a spool assigned, get a tile; the rest are summed up in one line (*"All 9 external inputs are empty"* when none is in use). Configure, spool assignment and K-profiles work per input, and inventory, Spoolman and alerts name them **Ext-*n*** too. Load and Unload are not offered for them: Bambuddy only drives those for the AMS 3H slots.

The **P3C** works the same way with seven external inputs, **Ext-1** to **Ext-7**.

##### Naming an external input and linking its device { #external-slot-name }

An external input is often fed by a device of its own: a feeder, a buffer or a dryer. Give each input a name, and optionally a link to that device's web page.

**To edit:** click the pencil icon at the right of the external card's header. The dialog lists every external input of the printer (one row each for Ext-L and Ext-R on an H2D, all nine on an H3C), each with two fields:

| Field | What it does |
|---|---|
| **Name** | Up to 50 characters. Leave empty to keep the default label (**External**, **Ext-L** / **Ext-R**, **Ext-*n***). |
| **Link** | Optional. An address starting with `http://` or `https://`, up to 500 characters, for example `http://feeder.local/app`. |

Click **Save**. Clearing both fields of an input returns it to its default label. Names and links are stored per printer in Bambuddy, not on the printer.

**Where the name shows**

- **Printer card, one external tile** (most single-nozzle printers, or an H3C or P3C with one input in use): the name replaces the **External** header. On an H3C or P3C, hovering the header shows which input it is, for example *External · Ext-7: TPU Dryer*.
- **Printer card, several tiles** (H2D, or an H3C or P3C with more than one input in use): the header lists the named inputs by their labels, for example *External · Ext-R: Dryer*, and hovering a named input's tile shows its name. The tiles themselves stay the same size.
- **Print dialog:** the filament mapping lists the input by its name, for one printer or several, and so does the *Not enough filament* warning. The queue shows the name for a job mapped to it.
- **SpoolBuddy** AMS page, the SpoolBuddy and QR-code **Assign** dialogs, and the **Slice** dialog's loaded-spool picker.
- The slot's **Configure** and **Assign Spool** dialogs, and the runout message on a printer with a single external input.

**The link**

A link adds **Open *name*** to the slot's menu (hover or tap the slot). It opens the device's page in a new tab. The menu keeps **Load**, **Unload**, **Configure** and **Assign Spool**; clicking the slot itself never opens the link. On an H3C or P3C, an input only has a tile, and so a menu, while it holds filament or has a spool assigned.

!!! note "Permission and allowed links"
    The pencil icon appears only for users with the **printers:update** permission; everyone who can see the printer sees the names and can use the links. Only `http://` and `https://` addresses written out in full are accepted. An address a browser would have to correct before opening it is refused when saving and never shown as a link: one with a space, a backslash or invisible characters, one missing the `//` (`http:/feeder.local`), a `%` in the host name, an IPv4 address that is not four numbers from 0 to 255 (`192.168.1`), an IPv6 address with a zone (`%eth0`), or a port of 0 or above 65535.

The same settings are available through the API: `GET /api/v1/printers/{id}/external-slots` and `PUT /api/v1/printers/{id}/external-slots/{tray_id}` with `{"name": ..., "link": ...}`, where `tray_id` is the input's tray id (254 for the only input of a single-nozzle printer; 254 = Ext-L and 255 = Ext-R on the H2D; 247-255 on the H3C and P3C, Ext-1 = 255).

##### Hiding it from the printer card

If you never feed filament from the external holder, its card is just taking up room next to your AMS units. The eye icon at the right-hand end of the **Filaments** header hides it; click it again to bring it back. The choice is remembered per printer and per browser, so it does not affect anyone else using the same Bambuddy.

!!! note "Only offered when an AMS is present"
    On a printer with no AMS the external spool *is* the filament section, so hiding it would leave the row empty — the icon does not appear there. The same applies if you later unplug the AMS from a printer whose external spool you had hidden: the spool comes back rather than leaving you with a blank row.

    On the H2D and H2S both external positions are one card, so they hide and reappear together.

---

## :material-autorenew: AMS Filament Backup

Bambuddy reads and controls the printer's per-printer **AMS Filament Backup** setting (BambuStudio's "Auto switch filament" / `auto_switch_filament`). When enabled, the printer automatically switches to a matching spool in another slot once one runs out, so a long print can roll across multiple spools of the same filament profile and colour.

### Status badge

The Filaments section header on each printer card carries a small badge:

| Badge | State | Meaning |
|:-----:|-------|---------|
| :material-autorenew:{ style="color: #2196f3" } | **ON** (blue circular arrow) | Auto-switch is enabled. The printer will roll over to a matching peer spool when one empties. |
| :material-autorenew:{ style="color: #6b7280" } | **OFF** (dim) | Auto-switch is disabled. The print pauses when a spool runs out. |
| **?** | Unknown | The printer didn't advertise the state (A1 / A1 Mini family — they emit no `cfg` field in push_status). Click disabled. |

Click the badge to open the **AMS Filament Backup modal**.

### Backup modal

A BambuStudio Auto Refill-style view of every backup pair currently formed on the printer.

- **Toggle row** at the top with the current ON / OFF / unsupported state and the same setting wired to the firmware via MQTT.
- **One ring per backup pair**, modelled on BambuStudio's "Auto Refill" widget. The ring is filled with the actual filament colour; the material name and rotation count (`N× ↻`) sit in the centre; member slot labels (e.g. `A·1`, `B·3`) sit on contrast-aware pills distributed around the colour band. Lone slots (no peer) are deliberately not listed — if a slot doesn't appear in any ring, it has no backup.
- **R / L badges** on each ring only render on dual-extruder printers (H2D / H2C / X2D) when the extruder map carries two distinct values; single-nozzle printers or printers with routing data not yet reported don't see the badges.
- **Esc**, click-outside, or the close button dismisses the modal.

### Pairing rule

Two slots pair when they share **the same Bambu filament preset ID** (`tray_info_idx`, e.g. `GFA00`) AND **the same colour** (alpha-normalised — `1A1A1AFF` matches `1A1A1A`). This mirrors the firmware's own switch decision.

- Three PETG HF spools in different colours **don't** back each other up. The firmware would correctly swap PETG HF but the print would change colour mid-run.
- User-tagged spools without a Bambu preset **never** pair with anything else. The firmware backup logic relies on the preset, and pairing on cosmetic name match alone risks treating two visually-identical but materially-different spools as backups.
- On dual-extruder printers, pairing is scoped per extruder side. Two same-`(preset, colour)` slots on opposite extruders aren't peers — the firmware can't cross.

!!! info "Why the badge sits in the section header, not on each AMS"
    The setting is **per-printer**, not per-AMS. Bambuddy decodes it from bit 18 of the printer's top-level `print.cfg` hex string, which is a single value covering every AMS attached to that printer.

### Backup-aware "insufficient filament" check

The pre-dispatch deficit check that gates "Print Now" / "Send" buttons (and the queue dispatcher) is **backup-aware**, and so is the "Not enough filament" warning the print dialog raises before it queues anything.

When AMS Filament Backup is **ON**, the deficit check pools remaining grams across same-`(preset, colour)` spools on the printer (per extruder side on dual-nozzle) before declaring a shortfall. So a 200 g print routed to a slot with 10 g remaining no longer gets blocked when a peer slot holds the same filament with 500 g spare — the firmware will swap automatically. If the pool genuinely can't cover the print, the dialog quotes the pooled totals rather than the mapped slot's own remaining weight.

When AMS Filament Backup is **OFF**, the check falls back to strict per-slot accounting — there's no peer to roll to, so an empty slot would actually stop the print.

This works both in internal-inventory mode (via the local Spool table) and Spoolman mode (via Spoolman's `filament.id` + `color_hex`). Which spools count as backups for each other is decided in one place on the server, by the same code the dispatcher uses, and handed to the print dialog — so the dialog can't disagree with what the queue will actually do.

### Interaction with "Prefer Lowest Remaining Filament"

The **Prefer Lowest Remaining Filament** setting (Settings → Filament) tells the AMS auto-mapper to pick the spool with the least remaining weight first — useful for finishing off near-empty spools so they don't accumulate. This only makes sense when **AMS Filament Backup** is **ON**, because without backup the printer will stop on the first empty spool, defeating the purpose.

When AMS Filament Backup is **OFF**, Bambuddy automatically suppresses the prefer-lowest sort (both backend dispatcher and the PrintModal mapping UI honour this) so it won't reach for a near-empty spool the printer can't roll off of. The setting itself isn't hidden — flip Backup back on and it takes effect again immediately.

With Backup **ON**, prefer-lowest picks the lowest-remaining slot **within the same `(preset, colour)` group** — so when the picked slot empties, the firmware swaps to the same-colour peer that holds more material. If only one same-`(preset, colour)` slot exists, prefer-lowest can't pick anything riskier than that one, and the backup-aware deficit check still catches the case where it's short.

---

## :material-water-percent: Humidity Monitoring

Track humidity levels inside your AMS units:

### Current Reading

The humidity percentage is displayed on the printer card:

| Level | Status | Action |
|:-----:|--------|--------|
| < 20% | :material-check-circle:{ style="color: #4caf50" } Excellent | None needed |
| 20-40% | :material-check-circle:{ style="color: #8bc34a" } Good | None needed |
| 40-60% | :material-alert:{ style="color: #ff9800" } Fair | Consider drying |
| > 60% | :material-alert-circle:{ style="color: #f44336" } High | Replace desiccant |

### Configurable Thresholds

Set custom warning thresholds in Settings:

1. Go to **Settings** > **General**
2. Find **AMS Humidity Threshold**
3. Set your preferred warning level
4. Save changes

!!! tip "Filament Sensitivity"
    Different filaments have different humidity sensitivities. PLA is more tolerant than Nylon or PETG. If you run multi-material AMS units (e.g. one dedicated to PLA, another to Nylon), set a **[per-filament threshold](#per-filament-humidity-threshold)** below instead of one global value — auto-drying and the humidity alarm will trigger at the right level for each material.

---

## :material-thermometer: Temperature Monitoring

For AMS-HT (High Temperature) units, temperature is also tracked:

| Reading | Description |
|---------|-------------|
| **Current temp** | Live temperature inside the unit |
| **Target temp** | Configured drying temperature |
| **Status** | Heating, holding, or idle |

### Temperature thresholds and the alarm { #temperature-alarm-threshold }

**Settings** > **AMS Display Thresholds** > **Temperature** has three fields, and
they do different jobs:

| Field | What it does |
|-------|--------------|
| **Good (blue) ≤** | Colours the reading wherever an AMS temperature is shown |
| **Fair (orange) ≤** | Colours it the same way; above this value the reading shows red |
| **Alarm above** | Sends the **AMS Temperature High** and **AMS-HT Temperature High** [notifications](notifications.md#ams-events) |

**Leave *Alarm above* empty and the alarm uses the Fair threshold**, which is how
Bambuddy behaved before the field existed — so nothing changes for an install
that never sets it.

One value covers every printer and every unit, AMS-HT included — there is no
per-printer or per-unit override. Nothing requires it to sit above the Fair band
either: set it lower if you would rather hear about a unit before the reading
changes colour. Zero or less is refused and falls back to Fair, since zero would
alarm permanently and is far more likely to be a cleared field than a choice.

!!! tip "Set an alarm threshold if your room gets warm"
    The Fair threshold defaults to 35 °C, which is a reasonable place to change a
    colour and a low place to send a notification. In a room that sits above it
    for weeks at a time, the alarm fires once an hour for as long as the weather
    lasts — and raising the Fair threshold to stop it also takes away the red
    that tells you the unit is warm. Setting **Alarm above** to something like
    45 °C separates the two: the reading still turns red above 35 °C, and the
    notification waits for a temperature you actually want to know about.

    It also affects the drying cool-down. Bambuddy holds the alarm quiet during a
    cycle and releases it once the unit reads back at or below the alarm
    threshold. A unit that settles at, say, 38 °C in a warm room never drops
    under a 35 °C threshold, so the hold can only expire on its two-hour cap.
    With the alarm threshold at 45 °C it releases as soon as the unit has
    actually cooled.

---

## :material-fire: Remote AMS Drying

Control AMS drying directly from Bambuddy — no need to use the printer's touchscreen. Start, monitor, and stop drying sessions for AMS 2 Pro and AMS-HT units, and for the dryer of the H3C's AMS 3H.

!!! warning "P1P / P1S: drying is screen-only"
    The P1 series does not accept drying commands over the network. Bambu's own [P1 manual](https://wiki.bambulab.com/en/p1/manual/screen-operation) says it plainly: *"P1S connected AMS drying functions may only be controlled from the P1S screen."* The firmware acknowledges the command and then ignores it, so no app — Bambuddy, Studio, or Handy — can start or stop a cycle on a P1.

    Bambuddy still shows the drying button on a P1, greyed out with a tooltip saying why, and still displays a cycle you started at the printer, including its countdown. Auto-drying (queue and ambient) skips P1 printers.

### Supported Hardware

Remote drying requires an AMS unit with built-in heating:

| AMS Type | Module Type | Max Temp | Supported |
|----------|:-----------:|:--------:|:---------:|
| AMS 2 Pro | n3f | 65°C | :material-check: |
| AMS-HT | n3s | 85°C | :material-check: |
| AMS 3H (H3C) | n10a | 85°C | :material-check: its two dryer slots only — see [AMS 3H](#ams-3h-h3c) |
| AMS 3P (P3C) | n11a | — | :material-close: not yet (optional drying module), and not auto-dried |
| AMS (original) | ams | — | :material-close: |

### Printer Firmware Requirements

Not all printers support remote drying commands. The following minimum firmware versions are required:

| Printer Model | Min Firmware | Notes |
|---------------|:------------:|-------|
| X1 / X1C | 01.09.00.00 | |
| P2S | 01.02.00.00 | |
| H2D | 01.02.30.00 | |
| H2C | 01.02.00.00 | |
| H2S | 01.02.00.00 | |
| H2D Pro | Any | No version gate |
| H3C | Any | No version gate (tested on 01.01.03.00) |
| X1E | Any | No version gate |
| P1P / P1S | — | :material-close: Screen-only — see the warning above |
| A1, A1 Mini | — | :material-close: No drying-capable AMS |

!!! note "Unknown Models"
    For printers not listed above (future models), Bambuddy allows the drying command. If the printer's firmware doesn't support it, the command fails gracefully with no side effects.

### Power Supply Requirements

AMS 2 Pro and AMS-HT units require an external power supply (PSU) to run the drying heater. Without it, the AMS can only monitor humidity — it cannot actively dry.

The printer firmware reports power constraints via the `dry_sf_reason` field per AMS unit. Bambuddy reads these automatically:

| Reason | Code | Description |
|--------|:----:|-------------|
| Insufficient Power | 1 | Too many AMS units drying simultaneously — disconnect other units or connect a PSU |
| Need Plugin Power | 8 | No external PSU connected — plug in the AMS power adapter |
| Task Occupied | 0 | Printer is busy with another operation |
| AMS Busy | 2 | AMS is performing another operation |
| Consumable at Outlet | 3 | Filament detected at the AMS outlet |
| Initiating | 4 | Drying is already starting up |
| Not Supported in 2D Mode | 5 | Cannot dry in current mode |
| Already Drying | 6 | Drying session already active |
| Upgrading | 7 | Firmware update in progress |

When any of these is reported, the :material-fire: drying button is **disabled** and its tooltip names the reason: "Connect AMS power adapter to enable drying" for the two power codes, "Retract the filament at the AMS outlet to start drying" for a consumable at the outlet, and "AMS can't start drying right now" for the rest. This applies to manual drying, queue auto-drying, and ambient drying — the scheduler skips AMS units with active `dry_sf_reason` entries.

!!! warning "PSU Not Connected"
    If you see the drying button greyed out with the "Connect AMS power adapter to enable drying" tooltip, connect the external power adapter to your AMS unit. This is the most common reason drying cannot start.

### HMS Error Codes (AMS Power)

When the AMS encounters a power-related issue, the printer reports it as an HMS (Health Management System) error. These appear in Bambuddy's HMS error panel:

**AMS 2 Pro Errors:**

| HMS Code | Description |
|----------|-------------|
| `07XX_9200_0002_0003` | Heater fan 1 can't start — PSU not connected |
| `07XX_9300_0002_0003` | Heater fan 2 can't start — PSU not connected |
| `07XX_9800_0002_0001` | PSU voltage too low |
| `07XX_9800_0002_0002` | PSU voltage too high |

**AMS-HT Errors:**

| HMS Code | Description |
|----------|-------------|
| `18XX_2500_0002_0001` | Using printer power instead of dedicated adapter — connect the AMS-HT power adapter |
| `18XX_9200_0002_0003` | Heater fan 1 can't start — PSU not connected |
| `18XX_9300_0002_0003` | Heater fan 2 can't start — PSU not connected |
| `18XX_9800_0002_0001` | PSU voltage too low |
| `18XX_9800_0002_0002` | PSU voltage too high |

!!! note "HMS Code Format"
    `XX` represents the AMS unit index (`00`–`07` for units A–H). For example, `0700_9200_0002_0003` is unit A, `0701_9200_0002_0003` is unit B.

### Starting a Drying Session

1. Find the AMS 2 Pro, AMS-HT or AMS 3H card on the Printers page
2. Click the :material-fire: flame icon in the AMS card header
3. In the drying popover:
      - **Dryer slots** — One row for each slot the dryer heats: the AMS 3H's two dryer slots, or every slot of an AMS 2 Pro or AMS-HT. Each row shows the slot, the spool's material and colour, and the temperature that spool wants from the [drying plan](#drying-settings-per-spool), in white for the spool that sets the plan. A spool dried in the last 7 days shows how long ago ("3d ago"), so you don't dry the same spool twice by mistake; hover it for the date and the settings it was dried at. Click a row (it lights up with a pencil when you hover it) to open the same **Assign Spool** dialog as the slot on the card (offered where the card's slot offers it: needs `inventory:update`, and not on a slot that already has a spool assigned or a Bambu Lab RFID spool, whose tag decides the spool). The popover comes back with the new spool when the dialog closes.
      - **Plan** — The temperature and time Start will run, at the top of the dryer slots, set from the [drying plan](#drying-settings-per-spool), the same plan auto-drying uses, and following any change you make. When the spools want different settings, the lowest temperature wins and a line under the slots says what that means for the others, for example *PETG Basic White wants 65°C and will only partly dry*, and which spool sets the time (the longest) if that is another spool. If you raise the temperature above what a spool takes, its row and that line turn amber, for example *65°C is above what slots 1, 2 take*. It also warns about a spool this AMS can't dry completely, and about one with no drying settings, which doesn't count.
      - **Filament inlet** — When Bambu Studio recommends a temperature above a loaded spool's heat distortion temperature, it only dries there once that spool's filament end is pulled out of the AMS inlet. The popover names the spool and starts at the temperature that needs nothing pulled out, as auto-drying does. **Use …, I'll pull it out** switches to Studio's temperature; pull the filament end out before you start.
      - **Filament** — The filament the start command names, set from the plan; choosing another one sets that material's preset temperature and time
      - **Temperature** — Set from the plan; adjust with the slider or input field
      - **Duration** — Set from the plan (1–24 hours); adjust as needed
      - **Rotate spool** — Optionally enable spool rotation during drying for more even heat distribution. Off by default. The toggle is automatically **disabled** (greyed out, with a tooltip) when any tray in the targeted AMS has filament threaded into the feed tube — the whole AMS rotates as one mechanism, so a single loaded slot mechanically locks the entire unit. The submission also clamps the value off in that state to prevent a stale toggle from leaking through
      - **Start time** — Choose when to start drying (**Now**, **Later** after a delay, or **At time**). Pending scheduled drying sessions are displayed in the printer card and can be cancelled from there with the **×** button.
4. Click **Start** (or **Schedule** for drying sessions scheduled for a future time). Start waits until the plan has loaded. If it can't be loaded, the popover says so and falls back to the first spool's row in the drying presets.

Anything you change in the popover stays as you set it, even if the plan arrives after you changed it.

!!! tip "Filament Presets"
    The popover's temperature and duration come from the same plan as auto-drying: each spool's Bambu Studio profile first, and the **Drying Presets** in **Settings** > **Workflow** > **Queue & Dispatch** > **Queue Auto-Drying** only for spools without one; see [Drying settings per spool](#drying-settings-per-spool).

!!! info "Composites dry as their base material"
    The preset table is keyed by base material, while the printer reports filled and foamed variants by their full name — `PA6-CF`, `PETG-CF`, `ABS-GF`, `PLA-AERO`. A variant with no row of its own takes its base material's: `PETG-CF` dries at PETG's temperature, and the polyamide spellings (`PA6`, `PA11`, `PA12`, `PAHT`, `PPA`, and `Nylon`) all take PA's.

    A row you add yourself still wins for a spool without a Bambu Studio profile. Put `PA6-CF` in the table at a temperature you picked and that is what both manual and automatic drying use for such a spool.

    Materials whose base is not in the table either — `PPS`, `PEEK`, `PP`, `PE`, `PET` — are left alone by auto-drying rather than given a temperature nobody chose. Add a row for one if you want it dried automatically.

### When a Scheduled Session Starts

The time you pick is the earliest start, not an exact one. A session starts on the first scheduler pass after that time when the printer is idle and the AMS is ready to dry. It can start later than the time you chose, and there is no limit on how much later.

While a session waits, the printer card says why it has not started. Most reasons clear by themselves — **Waiting for the printer to come online**, **to be free**, **for the current drying cycle to finish**, or **for the AMS to be detected**, and **AMS can't start drying right now** for the transient AMS states in the [`dry_sf_reason` table](#power-supply-requirements) above.

Two of those states need you to act, and the session waits indefinitely until you do:

- **Connect AMS power adapter to enable drying** — codes 1 and 8
- **Retract the filament at the AMS outlet to start drying** — code 3

A session can also fail. The usual cause is firmware too old for remote drying, which Bambuddy cannot check if the printer was offline when you scheduled. A session also fails when the printer accepts the command on an idle printer but the AMS never starts drying (see ["Drying not running"](#drying-not-running)). The card shows the failed session in red with the reason, in your language. Clear it with the **×** button.

!!! warning "An interrupted session starts over"
    If something stops the dryer before the run finishes, such as a print claiming the AMS, the session goes back to pending and runs again for its full duration once the printer is free. Nothing limits how late that is, so a session interrupted overnight can start again the next afternoon.

    If you schedule drying around off-peak electricity rates, check the card after an interruption and cancel the session with the **×** button if it has moved into a peak window.

    Stopping a session yourself while the printer is idle cancels it instead of re-queueing it.

### Monitoring Drying Progress

When drying is active, a status bar appears between the AMS header and slot grid:

- **Time remaining** — Countdown in hours and minutes (e.g., "3h 42m" or "42m")
- **Filament and target temperature** — e.g. "PLA @ 45°C", when Bambuddy knows them
- The flame icon in the header turns amber to indicate active drying

Click the amber flame icon to see the running cycle: the time left, a progress bar (for a cycle started from Bambuddy, which knows its length; a cycle started at the printer or before Bambuddy restarted shows the time left only), the target temperature, the dryer's current temperature and humidity, and the spools in the dryer. Clicking it doesn't stop the cycle. **Stop Drying** asks you to click it again to confirm. **Change** opens the settings while the cycle keeps running, without the start time since a restart starts now; **Restart with these settings** stops the cycle, waits for the AMS to report it stopped, and starts the new one; if the AMS still isn't idle after 15 seconds, it shows an error and starts nothing. **Back** returns to the running cycle, and closing the popover from there leaves it running too.

!!! note "Why the filament and temperature are sometimes missing"

    The printer reports how long is left, but never which filament or temperature the cycle is running. Bambuddy shows what it sent when you started the cycle from here. If the cycle was started from the printer's own screen, or Bambuddy restarted while it was running, that record is gone.

    It then falls back to the loaded spools, which can name the filament but never the temperature. When every slot holds the same type, that is what is being dried, so the badge says so; on a mixed unit it shows the countdown alone rather than guessing. The temperature has no fallback at all — you choose it freely when starting a cycle, so the spools' own recommended drying temperature is no evidence of what the cycle is actually running. Expect to see just the filament and the countdown in that case.

### "Drying not running" { #drying-not-running }

A printer sets an AMS unit's drying countdown as soon as it accepts a drying command, and a running cycle counts it down once a minute. If the countdown has not moved for 150 seconds and the AMS reports no Checking, Drying or Cooling phase, Bambuddy shows a grey **Drying not running** badge instead of the amber one. The countdown is hidden, because it is not counting, and hovering the badge explains why. The **×** button still stops it.

There are two ways to get here, and they look the same:

- **The cycle never started.** The printer took the command but the AMS never began heating. This was seen on an H2D during a print: two AMS-HT units were drying, and a third unit's timer sat at 720 minutes without heating.
- **The cycle was paused partway**, for example by the power limit or the current print.

As soon as the AMS reports an active phase, or the countdown moves again, the badge goes back to the amber **Drying** state on its own. A phase the AMS reports always wins over the 150-second rule. After Bambuddy restarts, the 150 seconds start again.

If a unit stays on this badge, make sure the AMS has power and, if a print is running, wait for it to finish. If drying still doesn't start, stop it with **×** and start it again.

A timer like this never reaches zero, so Bambuddy doesn't wait for it to end:

- In [blocking mode](#blocking-vs-non-blocking-mode), a printer whose only drying timers are not running doesn't hold the queue.
- A [scheduled session](#when-a-scheduled-session-starts) whose timer stops running goes back to pending if a print is running, and runs again once the printer is free. On an idle printer it fails with **The printer accepted the command, but the AMS did not start drying**. Either way the timer is left on the printer, since it may still start once power frees up.
- The AMS high-temperature alarm is not held back for a unit that isn't actually heating.
- [Automatic drying](#drying-threshold-floor) doesn't take it for a running cycle. With the humidity still above the threshold it sends a new start, after the usual 30-minute pause if Bambuddy started the cycle that stood still. After two such cycles in a row it stops drying that unit and sends an **Auto-drying suspended** notification that says the timer stood still. That suspension also lifts once the reading falls to the threshold.

### Stopping a Drying Session

- Click the **×** button on the drying status bar, or
- Click the amber flame icon, then **Stop Drying** twice in the running cycle's view

### Permissions

| Action | Required Permission |
|--------|:------------------:|
| View drying status | No permission needed |
| View scheduled drying sessions | `printers:read` |
| Start / Schedule / Stop drying | `printers:control` |

!!! warning "Drying During Prints"
    The AMS can dry filament while the printer is idle or printing. However, drying during a print may affect the AMS temperature readings and humidity levels.

!!! info "Drying does not trigger a high-temperature alert"
    A cycle runs well above the temperature threshold on purpose, so Bambuddy keeps the **AMS Temperature High** [notification](notifications.md#ams-events) quiet for the length of the cycle and through the cool-down afterwards. It resumes once the unit reads back at or below your [alarm threshold](#temperature-alarm-threshold). The humidity alert is unaffected.

---

## :material-fire-circle: Queue Auto-Drying

Automatically dry AMS filament between scheduled prints. When a printer is idle and humidity exceeds the configured threshold, Bambuddy starts a drying session to keep filament in optimal condition before the next print begins.

### How It Works

1. The scheduler checks idle printers that have **scheduled** queue items
2. For each AMS unit, it reads the current humidity level
3. If humidity exceeds the **Fair (orange)** threshold from Settings, drying is triggered
4. The drying temperature and duration are determined by the spools in the dryer (loaded, or assigned to an empty slot), see [Drying settings per spool](#drying-settings-per-spool)
5. Drying runs for that **duration** — the printer stops it automatically when the cycle completes
6. When the next scheduled print is ready to start, any remaining drying is stopped and the print begins

A job for **Any <model>** counts for every printer of that model it could run on (in its location, and only printers its creator may use), so all of them are dried until one takes the job. A job with alternative files for several models counts for the printers of each model. With **Wait for drying to complete** on, no new drying starts on a printer a pending job could take, the same as for a job pinned to one printer.

### Drying Settings per Spool { #drying-settings-per-spool }

Each spool in the dryer gets its temperature and time from the first of these that has them:

1. **Bambu Studio's profile** for the filament the AMS reports (its filament id, e.g. `GFA00` for Bambu PLA Basic), for that AMS type: AMS 2 Pro, AMS-HT or AMS 3H. Bambu Support for PLA/PETG dries at Studio's 60 °C, not PLA's 45 °C.
2. The drying temperature and time on the spool's **RFID tag**, held to the [drying preset](#configurable-drying-presets) temperature for that material and AMS where there is one, and never above the hottest setting Bambu Studio has for that AMS type (a tag doesn't know which AMS dries it).
3. The **[drying presets](#configurable-drying-presets)**, by material.

A spool none of them covers adds nothing. When the dryer holds **different filaments** (e.g. PLA and PETG), every spool is heated together, so it uses:

- **Temperature** — the **lowest** of the spools' temperatures; the spool that set it is the limiting one
- **Duration** — the **longest** of the spools' durations

On an [AMS 3H](#ams-3h-h3c), only the spools in its two dryer slots count.

**Spools dried without loading them.** A spool you put in a slot without feeding the filament reads as an empty slot on the printer. Assign it to that slot in Bambuddy (click the slot on the card, or its row in the drying popover) and it counts like a loaded one: the popover lists it as *not loaded*, and both the popover and auto-drying plan from its settings, so a PLA sitting in the dryer isn't heated for the PETG next to it. With no filament end in the inlet, the inlet limit doesn't apply to it. When the cycle ends, it gets its last drying like any other spool. The card shows it on the slot too, where *Unassign* clears it once the spool is gone. With Spoolman, the assignment is kept only while the AMS senses a spool in the slot. An AMS 3H doesn't sense a spool that isn't fed in, so there it is removed about two minutes later; use the built-in inventory for this on an AMS 3H.

**TPU fed through the bypass (H3C).** Soft TPU goes in through the hotend's bypass inlet while its spool sits in the AMS 3H slot. The printer then reports the slot empty and the filament on that hotend's external input, which the card shows on the slot, marked *Ext*. In a dryer slot (6 or 8) the drying popover lists it as *bypass* and the popover and auto-drying plan from it like a loaded spool. Assign the spool to the external input (click the slot, or its row in the popover), not to the slot: at the end of a cycle, the spool on the input is marked dried when the printer still shows it fed through the bypass and the slot has no spool of its own.

!!! info "Filament ends in the AMS inlet"
    A filament end left in the AMS inlet can soften and clog it when the dryer runs above that filament's heat distortion temperature. Bambu Studio marks those spools and only starts once they are pulled out. Auto-drying runs unattended and can't pull anything out, so it never dries above the heat distortion temperature of a spool with a Studio profile: TPU 95A alone in an AMS-HT dries at 45 °C instead of Studio's 75 °C.

!!! note "Not fully dryable in this AMS"
    Bambu Studio lists which AMS types can dry each filament completely. PA in an AMS 2 Pro, for example, only reaches that unit's 65 °C, where it wants 85 °C. Such a spool is still dried, at its own temperature, rather than left out: leaving it out would let a spool next to it heat it above that temperature.

### Per-Filament Humidity Threshold

A single global humidity threshold is a poor fit for multi-material print farms — Nylon wants to stay under 20%, PLA is happy at 60%, ASA somewhere in between. Bambuddy lets you set a different **trigger threshold per filament type**, in addition to the [drying temperature and duration](#drying-settings-per-spool) above.

Configure overrides in **Settings** > **Workflow** > **Queue & Dispatch** > **Queue Auto-Drying** in the table directly below the **Drying Presets** table:

| Filament | Threshold |
|----------|-----------|
| Default (unknown types) | 60 % |
| PLA | 60 % |
| PETG | 50 % |
| Nylon (PA) | 20 % |
| ASA | 30 % |
| ... | ... |

- **Empty / unset** — the editor pre-fills from your global **AMS Humidity Threshold (Fair)** value, so the upgrade is silent. You only need to touch the rows for materials you want to treat differently.
- **Range** — 5 % to 95 %.
- **Clearing a row** (delete the value, click away) resets that row to use the **Default** row.

#### Mixed-AMS Resolution: Most-Restrictive Wins

When one AMS unit holds different filament types, Bambuddy picks the **lowest** threshold across the loaded spools. A unit with PLA at 60 % and Nylon at 20 % triggers drying when humidity exceeds 20 % — the Nylon's level — protecting the most sensitive material in the unit.

This matches the strategy used for [drying temperature and duration](#drying-settings-per-spool). On an AMS 3H, auto-drying reads only the spools in its two dryer slots. If you want a dedicated humidity profile per material, dedicate one AMS unit per filament type.

#### What the Override Drives

The per-filament threshold is read by **both**:

1. The **auto-drying scheduler** — decides when to start, stop, and skip drying per AMS.
2. The hourly **humidity alarm** notifier — fires `on_ams_humidity_high` / `on_ams_ht_humidity_high` (see [Notifications](notifications.md)).

Both consumers go through the same resolver, so they can never disagree on whether a given AMS is "too humid."

!!! note "What this does NOT change"
    - The **AMS humidity badge color** on the printer card stays based on the single global **Fair** threshold from Settings > General. Badge color is per-AMS-unit, and there's no clean way to color a mixed AMS based on its most sensitive material — the override applies only to the scheduler and the alarm, which act on per-AMS firmware commands.
    - The **drying temperature and duration** for each spool come from [Drying settings per spool](#drying-settings-per-spool) (separate setting). Humidity = *when* to dry. Temp + duration = *how* to dry.

### Enabling Auto-Drying

1. Go to **Settings** > **AMS Display Thresholds**
2. Set the **Fair (orange) ≤** humidity threshold — this is the trigger point for auto-drying
3. Go to **Settings** > **Workflow** > **Queue & Dispatch** and find the **Queue Auto-Drying** card
4. Enable **Enable auto-drying**
5. Optionally enable **Wait for drying to complete** (blocking mode)

### Blocking vs Non-Blocking Mode

| Mode | Behavior |
|------|----------|
| **Non-blocking** (default) | Prints take priority. Drying stops when a print is ready to start. |
| **Blocking** | Queue waits until the drying session finishes before starting the next print. A job for **Any <model>** goes to another printer of the model that is not drying, and waits only while all of them are. A new cycle does not start on a printer with a job that could start now; one whose job is scheduled for later is still dried ahead of it. |

!!! tip "Which mode should I use?"
    **Non-blocking** is recommended for most users — it ensures prints start on time while filling idle gaps with drying. Use **blocking** only if filament dryness is critical for print quality (e.g., Nylon, PC) and you don't mind delayed print starts.

### When Auto-Drying Stops

Auto-drying is stopped automatically when:

- **The drying cycle completes** — drying runs for its [duration](#drying-settings-per-spool) and the printer stops it when the cycle finishes
- A scheduled print is ready to start (non-blocking mode)
- The queue item's schedule is removed or changed to "Queue Only"
- All scheduled items are removed from the queue
- Auto-drying is disabled in Settings

!!! note "The threshold only starts drying"
    The **Fair (orange)** humidity threshold controls when drying **starts** — a cycle begins when humidity exceeds it. Once a cycle is running, Bambuddy lets it run for its full duration rather than stopping on a mid-cycle humidity reading. Relative humidity drops sharply in the heated air of an active dryer, so a mid-cycle reading isn't a reliable measure of how dry the filament actually is.

### Don't set the threshold below 20% { #drying-threshold-floor }

An AMS reports a **higher** humidity while it is warm than the same unit reports once it has cooled. A measured example: an AMS 2 Pro that reads 10-13% cold sat at 15-20% throughout every drying cycle. Moisture driven out of the spools has to go somewhere, and until it vents it is in the air the sensor is measuring.

That matters because the threshold is checked again the moment a cycle ends. Set it to 14% and the reading at that moment is still 15-16%, so a new 12-hour cycle starts immediately — and the firmware, which ends a cycle when it judges the filament dry rather than when the clock runs out, ends that one early too. The result is a cycle every few minutes that never gets anywhere.

Bambuddy guards against this from both ends:

- **Settings warns you** when the Fair threshold is below 20%.
- **A cooling-off period.** After a cycle ends, the same AMS unit will not be armed again for 30 minutes — the humidity reading is not worth acting on until the box has cooled.
- **It gives up rather than loop.** After two cycles in a row that make no progress, Bambuddy stops arming that unit, logs why, and sends an **Auto-drying suspended** notification (see [Notifications](notifications.md)). The suspension lifts on its own as soon as the reading falls below the threshold.

    Progress is measured against the **lowest reading any cycle on that unit has ended at**, not against the threshold. A genuinely wet spool in a humid room comes down slowly — 40%, 37%, 35% — and keeps drying for as long as it is still coming down, however far it still is from your threshold. What stops is a unit whose cycles end exactly where the last one did. Comparing against the best reading so far rather than the previous one means a sensor wobbling by a point between two values doesn't read as progress every other cycle.

None of these ever stop a cycle that is running. A dry you started by hand, from Bambu Studio or from the queue is untouched.

!!! tip "If drying really is needed at a low threshold"
    A suspension means the number you are triggering on can't be reached while the AMS is warm — not that the filament is wet. Raise the threshold above 20%, or dry the spools in a standalone dryer where the enclosure vents differently.

### Requirements

- At least one **scheduled** queue item (items in "Queue Only" mode do not trigger auto-drying)
- AMS 2 Pro, AMS-HT or AMS 3H unit (original AMS does not support drying)
- Supported printer firmware (see [firmware requirements](#printer-firmware-requirements) above)
- Humidity above the Fair threshold

!!! note "No Scheduled Prints?"
    If you want drying to run on idle printers regardless of whether prints are scheduled, see [Ambient Drying](#ambient-drying) below.

---

## :material-fire-alert: Ambient Drying

Automatically dry filament on any idle printer whenever AMS humidity exceeds the configured threshold — no scheduled prints required. While [queue auto-drying](#queue-auto-drying) only activates when prints are scheduled, ambient drying keeps filament dry on all idle printers at all times.

### How It Works

1. The scheduler continuously monitors all idle printers
2. For each AMS unit, it reads the current humidity level
3. If humidity exceeds the **Fair (orange)** threshold from Settings, drying is triggered — after the [sustained-humidity wait](#sustained-humidity), if it is switched on
4. The drying temperature and duration are determined by the spools in the dryer (loaded, or assigned to an empty slot), see [Drying settings per spool](#drying-settings-per-spool)
5. Drying runs for that **duration** — the printer stops it automatically when the cycle completes

Unlike queue auto-drying, ambient drying does not require any scheduled queue items. It runs whenever a printer is idle and its AMS humidity is above the threshold.

### Enabling Ambient Drying

1. Go to **Settings** > **Workflow** > **Queue & Dispatch**
2. Find the **Queue Auto-Drying** card
3. Enable **Ambient drying**

### Waiting Out a Humidity Spike { #sustained-humidity }

Opening the AMS lid can admit room air and cause a temporary humidity rise. Ambient drying uses the unit's effective humidity trigger threshold: the most restrictive applicable per-filament threshold when overrides are configured, or the global **AMS Humidity Threshold (Fair)** otherwise (see [Per-Filament Humidity Threshold](#per-filament-humidity-threshold)). With the sustained wait off, one reading above that threshold can start a cycle. Whether a rise is transient or signals a need for drying depends on the AMS and room conditions.

**Require sustained humidity** (shown once ambient drying is enabled, in the same settings block) makes an ambient start wait until the unit's humidity has stayed above its effective trigger threshold **continuously** for a set number of minutes (5–240). The field starts at 15 minutes when you switch it on. Off by default — with it off, ambient drying starts instantly, exactly as before. The wait belongs to ambient drying: with ambient drying off it has no effect, even if a value is still stored.

Continuously means exactly that:

- A single reading back at or below the threshold clears the wait. The clock starts over the next time the reading crosses the threshold.
- A missing reading is treated as no information, not as a dip — a sensor that skips a beat does not reset the count.
- A gap longer than four scheduler polling intervals, with a two-minute minimum (for example, after Bambuddy restarts, the printer disconnects, or a print runs on a printer that is not [drying while printing](#continue-drying-while-printing)), restarts the wait. Time nobody measured is not evidence the humidity stayed high. The restart is logged, so a wait that never matures can be explained from the log.

Only a printer with a **scheduled queue item pending** keeps the instant behavior — minutes burned ahead of a scheduled job is exactly what [queue auto-drying](#queue-auto-drying) exists to prevent, and the exemption follows the schedule whether the printer is idle or printing. While ambient drying is on, a start on a printer that is printing (possible with [Continue drying while printing](#continue-drying-while-printing)) serves the same wait as a start on an idle printer: a lid opened mid-print causes the same brief spike.

Note that the exemption is per **printer**, not per AMS unit: any pending scheduled item lifts the wait for every AMS on that printer, including units the scheduled job will never touch. A printer that always has something queued — a standing schedule, for instance — effectively never waits; its drying is governed by [queue auto-drying](#queue-auto-drying)'s deadline logic instead.

The wait runs **alongside** the 30-minute [cooling-off period](#drying-threshold-floor) after a finished cycle rather than after it, so a re-dry waits for whichever is longer, not both in a row. And like the cooling-off period and the unproductive-cycle suspension, it only ever delays *starting* a cycle — a running cycle, or one you started by hand, is untouched.

!!! tip "Picking a value"
    **15 minutes is a measured starting point, not a guarantee.** On one H2D, every AMS unit was back at or below 25% humidity within about 12 minutes of opening its lid for one to five minutes. If your AMS normally sits close to its threshold, the reading may not drop back below it during the wait, and drying will start — which is the right outcome. Adjust the value for how far your threshold sits above the closed-lid reading, how long you usually keep the lid open, and your room and desiccant. See [the measurement notes in the code PR](https://github.com/maziggy/bambuddy/pull/2895) for the details and limitations.

### Using Both Modes Together

Ambient drying and queue auto-drying can be enabled simultaneously. They complement each other:

| Mode | Triggers when | Stops when |
|------|---------------|------------|
| **Queue auto-drying** | Printer is idle with scheduled prints pending | Drying cycle completes, or next print is ready to start |
| **Ambient drying** | Printer is idle (no scheduled prints required) | Drying cycle completes |

When both are enabled and a printer has scheduled prints, queue auto-drying takes precedence (since it is aware of print scheduling and blocking/non-blocking behavior). On printers with no scheduled prints, ambient drying takes over.

### Requirements

- AMS 2 Pro, AMS-HT or AMS 3H unit (original AMS does not support drying)
- Supported printer firmware (see [firmware requirements](#printer-firmware-requirements) above)
- Humidity above the effective trigger threshold (per-filament override when configured; otherwise the global Fair threshold)
- No active power constraints on the AMS unit (see [power supply requirements](#power-supply-requirements))

!!! tip "Print Farm Use Case"
    Ambient drying is particularly useful for print farms where printers may sit idle for extended periods. Rather than letting humidity build up, Bambuddy keeps filament dry on every idle printer automatically.

---

## :material-fire-truck: Continue Drying While Printing

Bambu shipped an "AMS Print While Drying" firmware feature on selected printers that lets the AMS keep running its drying cycle **concurrently** with an active print. With this feature enabled in Bambuddy, the existing auto-drying scheduler can also evaluate printers that are mid-print — drying does not stop the instant a print starts. With queue auto-drying or ambient drying also on, a printing printer is dried when its humidity is above the threshold, whether or not it has scheduled prints. The [sustained-humidity wait](#sustained-humidity) applies to these starts only while ambient drying is on.

**Off by default.** Opt-in toggle in **Settings** > **Workflow** > **Queue & Dispatch** > **Queue Auto-Drying** > **Continue drying while printing**.

### Firmware Requirements

These minimum firmware versions are verified per Bambu wiki release notes (release-note phrasing: "printing while filament is drying" / "Print While Drying"):

| Printer Model | Min Firmware |
|---------------|:------------:|
| H2D | 01.03.00.00 |
| H2D Pro | 01.02.00.00 |
| H2C | 01.02.00.00 |
| H2S | 01.02.00.00 |
| X2D | 01.01.00.00 |
| X1C | 01.11.02.00 |
| P2S | 01.02.00.00 |
| A2L | 01.01.00.00 |

**Not supported** (intentionally excluded — wiki release notes never mention "Print While Drying" for these models):

- P1P / P1S
- A1, A1 Mini
- X1 (non-C), X1E

On an unsupported printer the toggle has no effect — the firmware reports `dry_sf_reason=[0]` (`TaskOccupied`) any time a print is running, so any attempt to start drying mid-print is rejected at the printer.

### How It Works

1. The auto-drying scheduler evaluates **all** active printers, not just idle ones
2. For each printer, it checks model and firmware against the matrix above
3. If the printer is mid-print **and** supports concurrent drying **and** AMS humidity exceeds the threshold, drying starts (or continues) with the [settings of the loaded spools](#drying-settings-per-spool)
4. Each spool's temperature is lowered for drying while printing &mdash; Bambu's own release notes warn "lower drying temperature during printing" and "drying temperature must not exceed the filament's softening temperature". A spool with a Bambu Studio profile takes the lowest of Studio's printing, softening and heat distortion temperatures for that AMS, as Bambu Studio does; any other spool is **capped at `max(40, preset_temp - 5)`**, the 5 &deg;C protecting it inside the hot enclosure
5. Drying runs for the [duration](#drying-settings-per-spool) of the loaded spools, just like the idle path — the printer stops it when the cycle completes
6. The firmware's per-AMS `dry_sf_reason` field continues to arbitrate — if hardware rejects the command for any reason (busy AMS, power constraint, filament at outlet), the scheduler honours that decision per AMS

### Enabling

1. Go to **Settings** > **Workflow** > **Queue & Dispatch**
2. Find **Continue drying while printing** in the **Queue Auto-Drying** card
3. Enable the toggle

The toggle is independent of [queue auto-drying](#queue-auto-drying) and [ambient drying](#ambient-drying) — you can mix and match. With all three enabled, drying runs in idle gaps **and** during prints on capable hardware, each cycle running for its full duration.

### Safety

- **Temperature cap** — `max(40, preset_temp - 5)` &deg;C, applied automatically. The user-configured idle preset is not touched; the cap only applies to the mid-print code path
- **Firmware is the ultimate arbiter** — Bambuddy never sends a drying command that contradicts the printer's reported state. The matrix is a UI affordance; if Bambu silently ships the feature to a new model, Bambuddy will surface the toggle there too on the next release
- **Default off** — existing installs see no behaviour change until the toggle is enabled

### Requirements

- Supported printer firmware (matrix above)
- AMS 2 Pro or AMS-HT unit (original AMS does not support drying; the H3C doesn't dry while printing)
- Humidity above the configured threshold
- No active blocking constraints on the AMS unit (see [power supply requirements](#power-supply-requirements))

!!! warning "Continuing a cycle is not the same as starting a print during one"

    This feature covers drying that carries on **through** a print that is already running. Beginning a *new* print while an AMS is mid-cycle is a separate matter, and at least one printer refuses it: on an X2D with two AMS units drying, the print command was accepted, the printer stayed idle, and Bambu Studio reported it could not start the job because of the drying ([#2758](https://github.com/maziggy/bambuddy/issues/2758)). Notably one of those units was drying **without its external power supply** — so it is not yet established whether the obstacle is the drying itself or the power left for the start-of-print calibration.

    Bambuddy does not stop drying to force a print through, because on this hardware drying and printing are not inherently in conflict and stopping the wrong cycle would not help. What it does do is say so: if a dispatched job never starts and an AMS was drying throughout, the queue item's failure message names the units instead of offering generic advice.

    If you hit this, stopping the cycle — or connecting the AMS power supply — and starting the job again is the workaround. Reports either way are useful, particularly whether a properly-powered AMS drying alone shows the same behaviour.

---

## :material-tune: Configurable Drying Presets

Customize the drying temperature and duration for each filament type. The [drying popover](#starting-a-drying-session) starts from them, and [queue auto-drying](#queue-auto-drying) and [ambient drying](#ambient-drying) use them for spools without a Bambu Studio profile (see [Drying settings per spool](#drying-settings-per-spool)).

!!! note "After updating"
    An edited preset row now only applies to spools without a Bambu Studio profile. A Bambu spool, or any spool whose filament Bambu Studio has a profile for, is auto-dried with Studio's settings.

### Default Presets

Defaults are based on BambuStudio's official filament drying profiles:

| Filament | AMS 2 Pro Temp | AMS-HT Temp | AMS 2 Pro Duration | AMS-HT Duration |
|----------|:--------------:|:-----------:|:-------------------:|:---------------:|
| PLA | 45°C | 45°C | 12h | 12h |
| PETG | 65°C | 65°C | 12h | 12h |
| TPU | 65°C | 75°C | 12h | 18h |
| ABS | 65°C | 80°C | 12h | 8h |
| ASA | 65°C | 80°C | 12h | 8h |
| PA | 65°C | 85°C | 12h | 12h |
| PC | 65°C | 80°C | 12h | 8h |
| PVA | 65°C | 85°C | 12h | 18h |

### Editing Presets

1. Go to **Settings** > **AMS Display Thresholds**
2. Find the **Drying Presets** table
3. Edit temperature (°C) and duration (hours) for each filament type
4. Changes auto-save

!!! note "AMS 2 Pro Temperature Limit"
    AMS 2 Pro (n3f) has a hardware maximum of 65°C. AMS-HT (n3s) supports up to 85°C.

---

## :material-power-plug-off: Auto Off After Drying (Smart Plug)

If the printer (or its AMS) is on a [smart plug](smart-plugs.md), Bambuddy can cut power automatically once a drying cycle completes. The trigger works for all three drying paths — [manual drying](#starting-a-drying-session), [queue auto-drying](#queue-auto-drying), and [ambient drying](#ambient-drying) — because Bambuddy detects completion from the printer's MQTT state (`dry_time` falling from a positive value to `0`), not from how the cycle was started.

### Enabling

1. Open **Settings** > **Smart Plugs** (or expand the plug card on the dashboard)
2. On the plug that powers the printer and AMS, enable **Auto Off After Drying**
3. Set the **Drying delay (minutes)** — default **10 minutes**, gives the AMS chamber time to cool before power is cut

### How It Differs From Print-Finish Auto-Off

| | Print-Finish Auto-Off | Auto Off After Drying |
|---|---|---|
| **Trigger** | Print completes successfully | AMS `dry_time` reaches 0 |
| **Default delay** | 5 minutes | 10 minutes (chamber stays warmer) |
| **Cooldown mode** | Time or temperature (hotend) | Time only |
| **Per-plug toggle** | `auto_off` | `auto_off_after_drying` |

Both toggles are independent — you can enable either, both, or neither on the same plug.

!!! note "Per-AMS routing"
    The trigger is plug-vs-printer-level: if your printer has multiple AMS units on one plug, the auto-off fires whenever **any** of them finishes a cycle. Per-AMS targeting (a separate plug for the AMS, or different plugs for AMS 0 vs AMS 1 on dual-AMS printers) is not currently supported.

[:material-arrow-right: Full Smart Plug documentation](smart-plugs.md#auto-off-after-ams-drying)

---

## :material-chart-line: Historical Charts

Click on the humidity or temperature indicator to view historical data:

### Time Ranges

- **6 hours** - Recent trends
- **24 hours** - Daily pattern
- **48 hours** - Extended view
- **7 days** - Weekly overview

### Chart Features

- **Min/Max/Avg** statistics
- **Threshold reference lines**
- **Interactive tooltips**
- **Zoom and pan**

---

## :material-database: Data Retention

AMS data is stored for historical analysis:

### Default Retention

- **30 days** of humidity/temperature data
- Configurable in Settings

### Configuring Retention

1. Go to **Settings** > **Filament**
2. Find **History Retention** > **Keep sensor history for**
3. Set number of days (1-365)
4. Older data is automatically purged

!!! warning "Storage Impact"
    Longer retention periods increase database size. Consider your available storage.

---

## :material-bell-ring: AMS Notifications

Get notified about AMS conditions:

### Available Alerts

| Event | Description |
|-------|-------------|
| **High Humidity** | When humidity exceeds threshold |
| **Low Filament** | When the spool assigned to a slot drops below its low-stock threshold ([details](notifications.md#printer-events)) |
| **AMS Error** | When AMS encounters issues |

### Setting Up

1. Go to **Settings** > **Notifications**
2. Add or edit a provider
3. Enable AMS-related events
4. Save changes

[:material-arrow-right: Full notifications guide](notifications.md)

---

## :material-fire: AMS-HT vs Standard AMS

| Feature | Standard AMS | AMS-HT |
|---------|-------------|--------|
| Humidity monitoring | :material-check: | :material-check: |
| Temperature monitoring | :material-close: | :material-check: |
| [Remote drying](#remote-ams-drying) | :material-close: | :material-check: |
| High-temp filaments | :material-close: | :material-check: |

### AMS-HT Temperature Control

AMS-HT units can actively dry filament. See [Remote AMS Drying](#remote-ams-drying) for setup and usage.

---

## :material-label: Custom AMS Labels

Assign friendly names to your AMS units to easily identify them in multi-AMS setups.

### AMS Info Card

Hover over any AMS label (e.g. "AMS-A") on the Printers page to see a popover with:

- **Serial Number** — The hardware serial from MQTT
- **Firmware Version** — Parsed from the printer's `get_version` response
- **Friendly Name** — An editable text field for your custom label

### Setting a Custom Label

1. Hover over the AMS label on the Printers page
2. Type a name in the "AMS Name" field (e.g. "Silk Colours", "Workshop AMS")
3. Click **Save** or press **Enter**
4. To remove a label, clear the field and save, or click **Clear**

!!! note "Permission Required"
    Editing AMS labels requires the `printers:update` permission when authentication is enabled.

### Label Persistence

Labels are stored by AMS serial number, so they **persist when the AMS is moved to a different printer**. If the AMS serial is not available (older firmware), a fallback key based on printer ID and AMS position is used. A label kept by position still shows once the unit reports its serial (as the AMS Lite does since 1.3.0, #3348); saving it again moves it to the serial, and **Clear** removes it either way.

Custom labels also appear in the **Inventory page** location column alongside the slot identifier, making it easy to find spools across a print farm.

### Slot Numbers

Each filament color circle now displays a 1-based slot number with automatically inverted text contrast — black text on light filaments, white text on dark filaments.

---

## :material-lan: AMS Discovery

Bambuddy automatically discovers connected AMS units:

- Detected during printer connection
- Updates when AMS configuration changes
- No manual configuration needed

### Dual-Nozzle Wiring

For H2D and other dual-nozzle printers, Bambuddy displays the AMS wiring configuration:

- Which AMS units feed which nozzle
- Visual diagram of connections
- Helps plan multi-material prints

### Nozzle-Aware Filament Mapping

On dual-nozzle printers (H2D, H2D Pro), each AMS unit is physically connected to either the left or right nozzle. The 3MF file's nozzle assignment is used to *pre-fill* the right slot per filament; you can still **manually override** with a tray on the other extruder when you've intentionally loaded the required filament there.

**Auto-match (pre-fill behaviour):**

1. The 3MF file contains `filament_nozzle_map` and `physical_extruder_map` in `project_settings.config`, mapping each filament slot to a target nozzle (0 = right, 1 = left)
2. The printer reports `ams_extruder_map` via MQTT, indicating which AMS unit feeds which nozzle
3. Auto-match prefers trays on the slicer-assigned nozzle when matching by type + colour
4. If no matching tray exists on the target nozzle, auto-match falls back to the full tray list

**Manual cross-extruder picks:**

The per-filament slot dropdown in the Print modal shows **every loaded AMS slot**, regardless of which extruder it feeds. The **L** / **R** badge stays next to each filament as a *hint to the slicer's intent*, but it does not hide slots on the other extruder. If you've loaded the required filament into an AMS on the "wrong" side on purpose (a common H2D workflow when one AMS is busy with another colour set), you can pick it.

The printer's firmware decides at start-print whether the resulting `ams_mapping` is physically valid; if a cross-extruder combination really can't be served, the firmware reports the error normally.

This applies to:

- **Print scheduler** — automatic filament matching for queued prints (still nozzle-preferring; never picks cross-extruder on its own)
- **Print modal** — filament mapping for ASAP, Queue, Schedule, and Manual Start dispatch options
- **Multi-printer selection** — per-printer mapping for print farms

!!! note "Single-Nozzle Printers"
    On single-nozzle printers (X1C, P1S, A1, etc.), nozzle filtering is not applied. All AMS trays are available for matching as before.

### Filament Track Switch (FTS) Support

The **Filament Track Switch** is an external accessory for dual-nozzle printers that sits between an AMS and the printer's extruders, dynamically routing any AMS slot to either nozzle. With the FTS installed, the AMS is no longer wired to a single extruder — it can feed either one through the track switch.

When Bambuddy detects the FTS (via `print.device.fila_switch` in the printer's MQTT push), the per-nozzle filter is automatically suppressed in the print modal:

- **Without FTS** — each AMS unit feeds a fixed nozzle, so the dropdown only shows trays on the matching nozzle (preventing the "position of left hotend is abnormal" failure that comes from cross-nozzle assignment).
- **With FTS installed** — every loaded AMS slot is selectable for any nozzle's filament, since the FTS handles the routing on the fly.

#### Inlet badges

The switch has two filament **inlets** (In-A, In-B) and two outlets, and can pair any inlet with any outlet. Each AMS is plumbed into one inlet, which you assign on the printer's own **Manual AMS Setup** screen — several AMS units can share an inlet through a 4-in-1 PTFE adapter.

That inlet is what Bambuddy shows, lettered **L** for In-A and **R** for In-B:

- **On the printer card**, each AMS carries an L or R badge in a distinct colour from the plain nozzle badge, and its tooltip names the inlet in full — *Filament Track Switch IN-A (L) — feeds both nozzles*.
- **In the print dialog**, each slot in the dropdown is labelled `[L]` or `[R]`.

An AMS that still reports a fixed nozzle keeps its ordinary L/R badge. A switch that has been fitted but not yet assigned on the printer screen shows no badge at all, rather than a guess.

!!! warning "The letter is the inlet, not the nozzle"
    An AMS behind the switch reaches **both** nozzles. L and R name which inlet the AMS is plumbed into, matching the physical layout — they do not say which nozzle its filament goes to. That is why the tooltip spells out the inlet.

!!! note "Why there is no live left/right"
    The printer reports which slot is sitting in each inlet and which nozzle each *outlet* feeds, but never which inlet is currently paired with which outlet. There is therefore no way to say which nozzle a given slot is routed to at this instant, and Bambuddy does not pretend otherwise.

#### K-profiles and the switch

Flow-dynamics (K) profiles are calibrated **per nozzle** — the same spool can read K=0.018 on the left hotend and K=0.020 on the right — and the printer numbers its calibration table per nozzle too, so index 16 exists on both and means a different profile on each. An AMS tray holds exactly one index.

That makes moving an AMS between inlets a calibration change as well as a routing one. Bambuddy handles it:

- **Configure Slot** offers the profiles for the nozzle that slot actually feeds, names the hotend on each option, and resolves the slot's current index against its own nozzle. The other hotend's profiles stay available under **Other K profiles** if you want to override.
- **Moving an AMS to the other inlet** re-selects each configured slot's counterpart profile for the new nozzle, provided the spool has one. A slot Bambuddy doesn't know, or a spool calibrated on one hotend only, is left as you set it.

!!! note "The printer will not do this for you"
    Re-linking on the printer screen changes which nozzle the AMS feeds but leaves the tray's calibration index untouched, and an RFID re-read only re-asserts it. Without Bambuddy the slot keeps the other hotend's K value.

#### Loading and unloading through the switch

Without the switch, each AMS is wired to one nozzle and the printer works out where a load is going by itself. With the switch fitted that stops being true: an AMS is bound to an *inlet*, both nozzles are reachable from every slot, and a load that names neither gives the firmware nothing to act on — it is discarded without a word.

So **Load** on a slot asks first, exactly as Bambu Studio does:

- Both nozzles are offered, with neither preselected, so a stray Enter cannot feed the wrong one.
- The nozzle already fed from that very slot is greyed out — it is already there.
- If any AMS is still unassigned to an inlet, the load is refused before anything is sent, with a note to finish **Manual AMS Setup** on the printer.

**Unload** does not ask. The printer reports which slot each hotend is currently fed from, so Bambuddy retracts the one holding the slot whose menu you used. A slot no hotend is holding is reported as such rather than unloading something else.

#### Same-inlet warning

If every filament a print needs sits behind the same inlet, the print dialog says so. This is legal but slow: swapping between two filaments on one inlet means retracting the outgoing spool all the way back to its AMS before the next can be fed up the shared tube, where a swap across the two inlets only retracts as far as the switch. Moving one spool to an AMS on the other inlet is usually all it takes.

!!! note "Detection is automatic"
    There's no setting to toggle. The FTS is detected from MQTT in real time, so plugging in or removing the accessory updates the dropdown behaviour on the next status push, and moving an AMS to the other inlet on the printer updates the badges without a page reload.

!!! warning "Assigning inlets is printer-side only"
    Bambuddy can read which inlet each AMS is on but cannot change it — use the printer's **Manual AMS Setup** screen. Bambu's own slicer has the same limitation: it reads the binding and has no command to write it, so there is nothing for Bambuddy to call.

---

## :material-sync: Spoolman Integration

Sync AMS slots with Spoolman for complete filament tracking:

1. Configure Spoolman integration in Settings
2. AMS slots sync automatically
3. Track usage across your inventory

[:material-arrow-right: Spoolman integration guide](spoolman.md)

---

## :material-lightbulb: Tips

!!! tip "Desiccant Maintenance"
    When humidity consistently stays high, it's time to replace or regenerate your desiccant packets.

!!! tip "Filament Storage"
    For filaments not in the AMS, store in vacuum bags with desiccant to maintain low humidity.

!!! tip "Historical Analysis"
    Review humidity charts to understand how your environment affects filament condition over time.

!!! tip "AMS-HT for Hygroscopic Filaments"
    Consider AMS-HT for moisture-sensitive materials like Nylon, PC, and PETG.

!!! tip "Auto-Drying Between Prints"
    Enable queue auto-drying to keep filament dry during long print queues, or enable ambient drying to keep filament dry on all idle printers — even when no prints are scheduled. Both use the Fair humidity threshold as the trigger point.
