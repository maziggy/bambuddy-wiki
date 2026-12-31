---
title: Spool Inventory
description: Track your filament spools, assign them to AMS slots, and monitor usage
---

# Spool Inventory

Bambuddy includes a built-in spool inventory system to track your filament collection, assign spools to AMS slots, and automatically monitor filament consumption.

---

## :material-view-list: Inventory Overview

The Spool Inventory page shows all your spools in a searchable, filterable table with summary statistics. A second tab, [Storage](storage-locations.md#storage-tab), shows the same spools grouped by storage location.

![Spool Inventory Page](../assets/inventory-page.png){ .screenshot }

### Summary Cards

| Card | Description |
|------|-------------|
| **Total Inventory** | Total filament weight across all spools |
| **Total Consumed** | Total filament used since tracking started |
| **By Material** | The four materials with the most filament left (PLA, PETG, etc.). **By colour** opens the [stock by colour](#stock-by-colour) |
| **In Printer** | Number of spools currently loaded in AMS slots |
| **Low Stock** | Spools with less than 20% remaining |

### Stock by Colour

**By colour** on the **By Material** card opens a table of how much filament is left per material, subtype and colour ([#3284](https://github.com/maziggy/bambuddy/issues/3284)), for example:

| Material | Colour | Spools | Remaining |
|----------|--------|--------|-----------|
| PLA Basic | Black | 2 | 1.8 kg |
| PLA Matte | Black | 1 | 1.0 kg |
| PETG | Blue | 1 | 1.0 kg |

- **Subtypes are kept apart:** PLA Matte Black and PLA Basic Black are two rows.
- **Brands add up:** black PLA Basic from two brands is one row. Hover over the colour to see which brands it contains.
- **Colours** are matched by the name the table shows for the spool, whatever its case, or by the colour code when a spool has no name.
- **What counts:** every active spool, including used ones and those loaded in a printer. Archived spools don't count, and the filters and search above the table don't change it.
- Materials are listed with the most filament first, and within a material the colours too. It works the same with [Spoolman](spoolman.md).

### Filtering & Search

- **Status tabs**: Active, Archived, All
- **Quick filters**: Used, New
- **Stock filter**: All, Stock (no slicer profile), Configured (has slicer profile)
- **Dropdowns**: Filter by Material, Brand, Category, Spool Name, **Storage Location**
    - The **Storage Location** chip lists every entry in your [storage locations catalog](storage-locations.md) (e.g. *Shelf A*, *4l drybox*), plus **No location set** for unassigned spools. The chip stays hidden until at least one spool has a storage location. Manage the catalog from **Inventory → Locations** — see [Storage Locations](storage-locations.md).
- **Search**: Find spools by name, brand, material, or color. Enter an ID with a leading `#` (for example, `#42`) to find only that exact spool; a number without `#` keeps the normal partial search behavior. The same search works in the **Assign Spool** dialog and on the SpoolBuddy inventory page.
- **View modes**: Table or Cards
- **Group similar**: Toggle to visually collapse identical unused/unassigned spools into a single expandable row or card with a count badge (e.g., "5 identical spools"). Spools are grouped by material, subtype, brand, color, label weight, and [last-dried date](#drying-record). Used or AMS-assigned spools always appear individually. Group state persists across sessions.

!!! tip "Storage location sensor readings"
    If a spool's storage location has a bound Home Assistant sensor, its card shows a footer with the location name and live temperature/humidity/battery readings, and the table gains sortable Temperature/Humidity/Battery columns. See [Sensors → Storage Location Sensors](sensors.md#storage-location-sensors).

### Sorting

Click any column header to sort by it; click again to reverse, and a third time
to return to the unsorted order. Your choice is remembered per browser.

The **Color** column sorts by the colour itself rather than by name, so you can
find a shade you can picture but can't name. Ascending walks the rainbow — red,
orange, yellow, green, cyan, blue, purple, pink — then browns, then the neutrals
from white through the greys to black, and finally any spool with no colour
recorded.

!!! info "Why browns and greys sit apart from the rainbow"
    Sorting purely by hue looks right in theory and falls apart on a real
    inventory. A grey is only a shade off neutral, but it still has a hue and
    that hue can be anything — Titan Gray reads as 210°, so it would sort in
    among the blues, while a slightly warm grey lands next to the reds. Brown is
    a dark orange by hue and would split the oranges in two. Bambuddy groups
    those families first and runs the continuous hue sort inside each one, using
    the same classification that names a colour when it isn't in the colour
    catalog — so the sort and the **Color Name** column always agree.

Multi-colour spools sort by their primary colour; the gradient stops don't
affect placement.

---

## :material-plus-circle: Adding Spools

Click **+ Add Spool** to create a new inventory entry.

You can also **copy** an existing spool. Copying opens the Add Spool form with the existing spool data pre-filled, so you only need to change what is different. Set **Quantity** to make several copies at once: the button then reads **Create 3 copies** (for 3), and every copy gets the same printer profiles, suppliers and 3D Filament Profiles link.

When editing an existing spool, the modal header shows the spool's numeric ID (e.g. **Edit Spool #42**) so you can confirm which record you are modifying.

With a [3D Filament Profiles](3d-filament-profiles.md) account connected, the form can also be filled in from a spool's barcode, and shows the filament's store prices with a **Reorder** link.

![Edit Spool — Filament Info](../assets/inventory-edit-spool.png){ .screenshot }

### Filament Info Tab

| Field | Description |
|-------|-------------|
| **Slicer Preset** | Search and select a filament profile (see [Where Presets Come From](#where-presets-come-from) below) |
| **Material** | PLA, PETG, ABS, ASA, TPU, etc. (see [Custom Materials](#custom-materials) below) |
| **Brand** | Filament manufacturer |
| **Subtype** | Basic, Matte, Silk, HF, Metal, etc. |
| **Label Weight** | Net weight as printed on the spool (default: 1000g) |
| **Nozzle temperature** | Optional minimum and maximum nozzle temperature of the filament, in °C. It is printed on labels, shown on the SpoolBuddy spool card and sent to the printer when the spool is assigned to an AMS slot. Picking a **Slicer Preset** fills it in, marked **from preset** — see [Nozzle Temperature from the Preset](#nozzle-temperature-from-the-preset). Not shown in Quick Add or in Spoolman mode. |
| **Quantity** | Number of identical spools to create (1–100, default: 1). Shown in Quick Add mode and when copying a spool |
| **Color** | Visual color picker with recent colors, the brand's catalog colours (see [Colours of the Brand](#colours-of-the-brand)), a fallback palette, and hex input |
| **Extra colours** | Optional. Comma-separated list of 2 to 8 hex stops (e.g. `EC984C,#6CD4BC,A66EB9,D87694`). Leave blank for a solid colour. Without set *Effect* they will be rendered as gradient, or as colour wheel pie when **Subtype = Multicolor** is set. On a printer with manual multi-colour editing (the H3C), Assign also gives the slot these colours |
| **Effect** | Optional. Visual rendering hint, see below.  |

#### Effects
Effects can be use to give a visual hint on the filaments look, covering: 

 - surface effects (*Sparkle*, *Wood*, *Marble*, *Glow*, *Matte*), 
 - sheen variants (*Silk*, *Galaxy*, *Rainbow*, *Metal*, *Translucent*)
 - structural variants (*Gradient*, *Dual Color*, *Tri Color*, *Multicolor*). 
    
They are rendered on top of the colour swatch, using the information from **Extra Colours** — effects do **not** change the slicer profile or anything the printer sees. 

Colour lists for multi-color filaments can easily be gathered from a site like 3dfilamentprofiles.com and pasted into the **Extra Colours** field.

![Effect overview for all subtypes](../assets/inventory-effect-overview.png){ .screenshot }

#### Nozzle Temperature from the Preset

Most spools have a slicer preset, and the preset already states the filament's nozzle temperature range. When you pick a **Slicer Preset** in **Add Spool**, **Edit Spool** or **Copy Spool**, Bambuddy looks the range up and fills the **Nozzle temperature** field with it, marked **from preset**, so you do not type it a second time. **Add Spool** does the same for a preset it opens with, the one remembered from your last spool or a [profile default](#profile-defaults-for-new-spools). A spool that already has a range keeps it: a preset only fills an empty field.

| Preset | Where the range comes from |
|--------|----------------------------|
| A **local** preset ([Local Profiles](local-profiles.md)) | The range stored with the imported profile |
| A custom **Bambu Cloud** preset | The preset in **your own** Bambu Cloud sign-in, with the profile it inherits from. An API key uses its owner's sign-in, and only if the key has **Allow cloud access**. Without a sign-in the field stays empty |
| A **Bambu** filament (`GF…`) | OrcaSlicer's profile for that filament |

- **Saved only when it is yours.** The range is saved when you typed it or when picking a preset filled it in. Opening a spool and saving it again leaves its range as it was, and a range you typed, or the spool already had, is not replaced when you pick another preset. A range that a preset filled in is removed as soon as you pick a different preset, and filled in again from the new one if it states a range.
- **Clear it** by emptying both fields. Enter both the minimum and the maximum (whole degrees, 1–500, minimum not above the maximum) or leave both empty.
- **No range found?** A preset that states no range, an unknown preset, an offline lookup and a Bambu Cloud preset without a sign-in all leave the field empty. Type the range yourself if you want one.
- **Quick Add and Spoolman mode** have no such field: Quick Add has no preset, so nothing is checked or saved for it there, and Spoolman keeps a single temperature on the filament.

The lookup is also available to scripts: see [Nozzle Range of a Preset](../reference/api.md#nozzle-range-of-a-preset).

### Colours of the Brand

Under **Color** the form lists the [Color Catalog](#color-catalog) colours of the chosen **Brand** and **Material**. It also finds a brand's **product lines**:

- **Brand Polymaker, material PLA** lists the colours of *PolyTerra PLA* and *PolyLite PLA*.
- **Brand PolyTerra, material PLA** lists the colours of *PolyTerra PLA*.
- Only the **plain** product is listed. PLA-CF, PLA+, Carbon Fiber PLA and similar do not appear for PLA, unless the material or subtype in the form names them.
- A brand that is only a material or variant word (*Silk*, *Basic*, *PLA*) is not treated as a product line.
- With **no brand**, nothing changes.

Click **Show all colors** to widen the list to **every** catalog colour of the brand, matching ones first. Click **Show matching only** to go back. If the brand has catalog colours but none fits the material, the same choice appears next to the fallback palette as **All \<brand\> colors**. The list starts narrow again when you change brand or material.

#### Order by Colour

Two small buttons next to the catalog colours switch their order ([#3633](https://github.com/maziggy/bambuddy/issues/3633)):

- :material-sort-alphabetical-ascending: **By name**: the catalog order, product line by product line. This is the default.
- :material-palette: **By colour**: the same order as the **Color** column of the [inventory list](#sorting): the colour wheel from red to pink, then brown, then white through grey to black, and clear last. A multicolour spool sorts by its first colour.

Use **By colour** to find the swatch of the spool in your hand. With **Show all colors**, the colours of the chosen material stay first and the brand's other colours follow, each part in the chosen order. The recent colours and the standard palette are not sorted.

!!! note "Per browser"
    The choice is remembered in this browser, like the recent colours. Another browser or device starts with **By name**.

The same colour list is used on the [Write Tag](../spoolbuddy/usage.md#new-spool) page of SpoolBuddy.

### Starting From the Last Spool

When you add many colours of one product, you do not have to type it all again. A new spool starts with the values of the **last spool you created** in this browser ([#3619](https://github.com/maziggy/bambuddy/issues/3619)). A line at the top of the form says so, for example **Started with your last spool (Polymaker PLA Matte) · Clear**. Click **Clear** to start with an empty form.

| Carried over | Not carried over |
|--------------|------------------|
| Brand, material, subtype | Colour, colour name, extra colours, effect |
| Slicer preset | Note |
| Label weight, empty spool weight | Used weight |
| Storage location | Tag and RFID data |
| Cost per kg, category | Last dried, material number, low-stock threshold |
| Suppliers | Supplier article numbers |

- It applies to **Add Spool** only. **Edit** and **Copy** open the spool you chose, as before.
- The values are saved after a spool is created, also with **Quick Add** and with a quantity above 1. Cancelling saves nothing.
- A storage location, empty spool entry or supplier that you have deleted since is left out.
- Suppliers are carried only when the new spool did not already inherit suppliers from its product. Inherited ones are never replaced. The next form then starts with the suppliers the spool really got.
- A slicer preset you carried over stays, even when a [profile default](#profile-defaults-for-new-spools) exists. If you change brand, material or subtype, the new product's default can replace it. An empty preset is filled from the default as usual.
- With [Spoolman](spoolman.md) the form has its **own memory**. The Spoolman filament link is not carried, because the colour belongs to that filament. If you pick a Spoolman filament, a carried-over empty spool weight is dropped and the filament's own weight applies; a weight you enter yourself stays.

!!! note "Per browser"
    The memory is kept in your browser. Another browser or device starts with an empty form. It holds what the last create had, so a value you changed for one spool is what the next form starts with.

### Quick Add (Stock Spools)

Toggle **Quick Add (Stock)** at the top of the spool form (click the switch or its label) to switch to a simplified mode. This hides the slicer preset and the Printers tab — only **Material** (required), **Brand**, **Subtype** (both optional), **Label Weight**, **Quantity**, and **Color** are shown.

Use Quick Add when you want to inventory filament without picking a specific slicer profile. These are called "stock" spools — they track weight and usage like any other spool, but they aren't linked to a printer filament profile. You can always edit a stock spool later to assign a slicer preset, at which point it becomes a "configured" spool.

!!! note "Editing and copying a stock spool"
    Only **Material** is required when you edit or copy an existing spool, whichever way it was created. Slicer preset, brand and subtype stay optional there, so you can change a stock spool's storage location, cost or notes — or duplicate it — without first assigning a profile. The Quick Add toggle itself is a create-only convenience; the edit form always shows every field.

!!! tip "Bulk Buying"
    Set the **Quantity** field to create multiple identical spools at once — for example, if you bought a 5-pack of PLA. All spools are created in a single operation with the same material, color, weight, and other settings. The quantity field is shown in Quick Add mode and when copying a spool; turning Quick Add off again hides it and adds a single spool.

!!! tip "Group Similar Spools"
    After adding multiple identical spools, use the **Group** toggle in the inventory toolbar to collapse them into a single row with a count badge. This keeps your inventory clean when you have many spools of the same filament. Click a group to expand and see individual spools.

!!! tip "Multi-colour gradients and transparency"
    Multi-colour spools (gradient, dual-colour, tri-colour, multicolour) and translucent filaments now render correctly in the inventory. **Paste a hex list** like `EC984C,#6CD4BC,A66EB9,D87694` into the **Extra colours** field — that's the same format 3dfilamentprofiles.com puts on its filament details pages, so you can copy and paste directly. The swatch becomes a gradient strip; setting the spool's **Subtype** to *Multicolor* makes it render as a colour wheel pie instead. Transparency in the base colour (alpha < FF) shows through a checkerboard pattern beneath the colour layer, so partially translucent spools actually look translucent on the inventory page. Pick an **Effect** (*Sparkle*, *Wood*, *Marble*, *Glow*, *Matte*) for an overlay that mimics how the spool looks in real life. None of these affect the slicer profile, and on most printers nothing the printer sees — they're a visual hint to help you tell spools apart at a glance. The exception is a printer with manual multi-colour editing, such as the H3C: there, assigning the spool to a slot gives the slot its extra colours too, as a gradient, or as multi-colour for a *Multicolor*, *Dual Color* or *Tri Color* spool, so the printer screen and Bambu Studio show them. Effects are never sent. The same fields exist on entries in **Settings → Color Catalog**, so a multi-colour combo can be saved once and reused across spools.

### Where Presets Come From

The **Slicer Preset** dropdown merges filament profiles from three sources, checked in order:

| Source | Badge | Description |
|--------|-------|-------------|
| **Bambu Cloud** | — | Your personal cloud presets synced from BambuStudio. Includes both Bambu's official presets and any custom presets you've created (e.g., "# Overture Matte PLA @BBL P1S"). Requires [Cloud Profiles](cloud-profiles.md) login. |
| **Local Profiles** | `Local` (green) | OrcaSlicer presets you've imported via [Local Profiles](local-profiles.md). Useful if you don't use Bambu Cloud. |
| **Built-in Fallback** | `Built-in` (amber) | Bambu's own filament presets (about 100: PLA Basic, PETG HF, ABS, the Generic ones, etc.), taken from Bambu Studio's profiles. Always available, no login needed. |

Presets from all three sources are merged and deduplicated. If cloud login fails, local + built-in presets still appear — the preset list is never empty.

!!! tip "Selecting a preset auto-fills the Material, Brand, and Subtype fields from the preset name, saving you from filling them manually."

    Auto-fill only touches fields that are still empty (or that a previously
    selected preset filled in). A brand you typed yourself — or one that was
    already stored on the spool you are editing — is never overwritten by
    picking a preset. Switching between presets still replaces the values the
    earlier preset contributed.

    In **Add Spool**, if **Material** is a product name such as **PLA Basic**
    and matches the selected preset and subtype, the new spool stores **PLA**
    as **Material** and **Basic** as **Subtype**. You can choose the material
    or preset first.

!!! info "Custom cloud presets when nobody is signed in"
    A custom Bambu Cloud preset (one you created in Bambu Studio, e.g. "# Overture Matte PLA @BBL P1S") has to be looked up in Bambu Cloud to know which filament it is, before it can be sent to an AMS slot. That needs a Bambu Cloud sign-in. Most of the time there is one: yours, when you assign a spool. But some actions run without anyone signed in: the AMS reading a spool's tag, a SpoolBuddy pre-assignment being applied, or an API key that belongs to no user.

    - **Login off:** the shared Bambu Cloud sign-in from **Settings** is used, as everywhere.
    - **Login on:** every user signs in to Bambu Cloud on their own. When your preset list loads (the **Slicer Preset** field), Bambuddy notes each of your custom presets as yours, and an action without a user then looks the preset up with **your** sign-in, the same lookup as when you assign the spool yourself.
    - **Fallback:** Bambuddy also keeps the result of each successful lookup: which filament the preset is, its name and its material type. When no sign-in can be used (it has expired, or Bambu Cloud cannot be reached), that last result is used instead. No sign-in or token is stored for this.

    A custom preset nobody's preset list has shown yet, and that has never been looked up, cannot be resolved without a sign-in. The slot then keeps what it had, and the log says so. Opening the spool once in **Edit Spool** fixes that.

### Brand and Material Suggestions

The **Brand** and **Material** dropdowns both list everything Bambuddy knows about — the [Color Catalog](#color-catalog), your slicer presets, and a built-in brand list — plus whatever the spool you are editing already has stored.

When one of the two fields is set, the combinations known from the catalog and presets are grouped at the top under **Suggested**, and everything else follows under **All**. This is only an ordering: nothing is hidden, so an unusual-but-real combination (Elegoo ASA, when the catalog only knows Elegoo PLA) is always one click away. Typing a name that doesn't exist yet still offers a **Use custom brand / material** entry at the bottom of the list.

The **Empty Spool Weight** list ([Additional Section](#additional-section)) follows the **Brand** in the same way. Entries named after the brand come first under **Suggested**, for example *PolyMaker - Cardboard* for Polymaker. The rest follows under **All**, and your typing filters both groups. The product lines of the brand count too, taken from the Color Catalog: for Polymaker, *PolyTerra PLA - Cardboard* is suggested as well, and for PolyTerra, *PolyMaker - Cardboard*. Nothing is hidden. With no brand the list is unchanged.

!!! info "Inventory vs AMS Slot Configuration"
    The spool inventory is for tracking **your filament collection** — every spool you own, regardless of whether it's loaded in a printer. You can inventory a spool of PETG sitting on a shelf even if no printer is currently using it.

    **AMS Slot Configuration** (see [below](#ams-slot-assignment)) is a separate action: it tells the printer what filament profile to use for a specific slot. The two features work together but serve different purposes.

### Custom Materials

The material dropdown includes common types: PLA, PETG, ABS, TPU, ASA, PC, PA, PVA, HIPS, PA-CF, PETG-CF, and PLA-CF.

**If your material isn't listed** (e.g., PCTG, PHA, PP, PVDF), simply type it into the Material field. A "Use custom material" option will appear at the bottom of the dropdown — click it to use your custom material type.

Custom materials work just like built-in ones for inventory tracking, usage history, and filtering.

!!! example "Example: Adding 3D-Fuel PCTG Pro"
    1. Click **+ Add Spool**
    2. In **Slicer Preset**, search for your closest PETG preset (PCTG is a PETG variant). If you have a custom OrcaSlicer profile for PCTG, import it via [Local Profiles](local-profiles.md) first and it will appear here.
    3. In **Material**, type `PCTG` and click "Use custom material: PCTG"
    4. In **Brand**, type `3D-Fuel`
    5. In **Subtype**, type `Pro`
    6. Set the color, label weight, and save

### Additional Section

| Field | Description |
|-------|-------------|
| **Empty Spool Weight** | Select from the spool catalog or enter manually (for accurate remaining calculations). With a brand set, the catalog entries of that brand are listed first under **Suggested** (see [Brand and Material Suggestions](#brand-and-material-suggestions)) |
| **Remaining Weight** | Current filament remaining — shows `label_weight - weight_used` with a reference maximum |
| **Cost per kg** | Used for archive cost roll-ups in Statistics. |
| **Category** | Free-text label like *Production*, *Prototype*, or *Client A*. Used purely for organisation — appears as an inventory filter chip and as a way to group spools that share a different low-stock threshold. The form autocompletes from categories already in use across your other spools so casing stays consistent. Optional. |
| **Material No.** | Your internal purchasing / article number (e.g. *15* = Bambu Lab PLA Basic). Shared by every spool of the same product — see [Material Numbers](#material-numbers). Optional. |
| **Low-stock threshold (this spool)** | Per-spool override of the global low-stock percentage. Leave blank to use whatever's set in the inventory's stat-card threshold control (default 20 %). Useful for marking *production* spools to alert earlier (e.g. 50 %) while letting *prototype* spools stay quiet until much later. The override applies to the stat-card "Low Stock" count, the "Low Stock" filter and the [Low Filament notification](notifications.md#printer-events). |
| **Storage Location** | Physical shelf, drawer, or drybox from your [locations catalog](storage-locations.md). Pick an existing entry from the dropdown or type a new name and click **Add**. |
| **Last dried** | When the spool was last dried. Filled in by AMS drying; set it here, or click **Now**, for a spool dried in an external dryer. Shown when editing a spool. See [Drying Record](#drying-record). |
| **Note** | Free-text notes about the spool |

### Printers Tab

![Edit Spool — Printers](../assets/inventory-pa-profile.png){ .screenshot }

This tab answers two questions per printer you own: which **filament preset** this
spool uses, and which **pressure advance (K) profile** it uses.

Pick a model from the list on the left; everything for that model appears on the
right. The list stays the same height however many printers you own, so a large
fleet reads the same as a single machine.

#### Filament preset, per printer model

A slicer preset is bound to a printer model — `Bambu PLA Basic @BBL X1C` is not
the same preset as `@BBL H2C`. The spool itself stores one preset, which is
right until you use that spool on a second model: the AMS slot on the other
machine then gets configured with a preset that machine has no profile for.

There is a row per nozzle size — 0.2, 0.4, 0.6 and 0.8 — for every model,
whether or not that size is currently fitted. The preset is written to an AMS
slot and a slot feeds exactly one nozzle, and Bambu names its presets per size
anyway (`@BBL X1C 0.4 nozzle`), so the size is part of the answer rather than a
refinement of it. Sizes you don't own are worth setting too: a spool is
configured once and nozzles get swapped.

Anything left at **Use the spool's preset** inherits what the Filament tab has,
and keeps inheriting it if you change it later — so you only override where a
model actually differs.

Every preset is badged with where it came from — **Bambu Cloud**, **Orca
Cloud**, **Local** or **Built-in** — the same way the Configure AMS Slot modal
badges them. The same filament often exists in more than one of those sources,
and which one you pick is what reaches the printer.

The list offers each model only the presets that name it, so an X1C preset is
never proposed for an H2C. The size in a name may be written `0.2 nozzle`,
`0.2mm nozzle`, `0.2mm` or just `0.2`, and a trailing tag such as `(Custom)` is
ignored. An imported profile that lists its printers in `compatible_printers`
is offered by that list instead, on the rows for exactly those models and
nozzle sizes, whatever its name says. Presets whose name doesn't identify a
model — which is most user-authored and OrcaSlicer ones — stay available
everywhere, and a preset you have already saved is never hidden from you.

**Auto-match** fills every size of every model with the variant of the spool's
own preset that names it, preferring the variant for that exact nozzle size and
falling back to one that names the model without a size. A model with no
matching variant is left inherited rather than given an approximate one.

#### K profiles, per hotend

A K value is measured on one individual hotend, so unlike presets these stay per
machine — two printers of the same model legitimately have different K values for
the same spool.

Each printer gets a grid: nozzle size down the side, hotend across the top (left
and right on a dual-nozzle machine, a single unnamed column otherwise). A cell
lists the calibration profiles on that printer, for that hotend and size, that
match this spool's brand, material and subtype, with the K value shown for
reference. A dash means the printer has no calibration there — the size is still
listed so it's visibly accounted for rather than looking forgotten.

Bambuddy asks the printer for every nozzle size, so a profile for a size you
aren't currently running still appears.

Where a printer distinguishes **High Flow** from **Standard** nozzles, each
profile is labelled `[HF]` or `[S]` — the same filament reads a different K
value through each, and a printer can hold both for one nozzle size. A profile
measured on the other flow is not applied to the nozzle currently fitted, and
the picker marks it so it doesn't look configured while doing nothing. Printers
that don't report a flow type (an X1C reports none) show no label and behave as
they always have.

Everything you set here is applied wherever a slot gets configured — assigning a
spool by hand, an RFID spool being detected, a Spoolman spool being linked by
tag, and when a Filament Track Switch moves an AMS to the other nozzle. The
Configure AMS Slot dialog also opens on these values, so what you set on the
spool is what that dialog offers first.

The number beside a model in the list counts cells that could hold a profile but
don't, so you can see at a glance whether a spool is fully configured. An offline
printer says so instead of showing an empty grid — Bambuddy reads calibration
profiles from the printer itself.

#### Profile defaults for new spools

Presets and K profiles describe the filament, not the roll, so the spool that
replaces an empty one wants the same ones. Set them up once per product and
every new spool of it starts with them.

**Saving a default.** Set up a spool's Printers tab (and its preset on the
Filament tab), then tick **Save as default for new … spools** below the tab
and save the spool. The default holds the spool's preset, the presets per
printer model and the K profiles. Saving a default again for the same product
replaces it.

**All colours or one.** **All colours** is preselected: one default covers every
colour of the product, Brand + Material + Subtype. Pick **Only <colour>** for a
colour you calibrated on its own; it needs the spool's colour name, so a spool
without one (set on **Color & Cost**) can only save the all-colours default. A colour's default wins over the all-colours
one per preset and per hotend, and what it leaves out still comes from the
all-colours default — so the first spool of a colour you never calibrated
still gets the product's K profiles.

**What gets it.** Every way a spool is added: the spool form, **Quick Add (Stock)**, a
bulk add, an RFID spool added automatically or with **Add to Inventory**,
SpoolBuddy, and a reorder from the forecast. In the spool form you see it
straight away: once Brand, Material and Subtype are filled in, the Printers
tab fills itself in from the default and says so. What you set yourself wins:
the default fills only the hotends and models you left empty, and you can
change or remove anything it put in before saving. A spool saved without a
preset of its own gets the default's. Elsewhere only what the new spool doesn't
have yet is filled in — an RFID spool keeps the preset its tag names and gets
your presets per model and K profiles. A CSV import is taken as it is.

**A copy, not a link.** Changing or deleting a default later doesn't touch the
spools you already have. To bring existing stock in line, open **Settings →
Filament → Profile defaults** and click the wand button on a default's line
(**Apply to existing spools**): it fills in what active spools of that product
don't have yet, and changes nothing they already have. **Apply all** at the top
of the card does this for every default at once.

The card lists one line per default, sorted by product, with a search box for
product, colour or preset. Click a line to see its presets per printer model
and its K profiles.

**Changing a default** is the same as saving one: change a spool's Printers
tab, tick **Save as default** and save. **Settings → Filament → Profile
defaults** lists them and deletes them. A printer you delete takes its K
profiles out of every default.

Both inventory modes share the defaults: they are keyed on the product, which a
Spoolman spool has as well.

---

## :material-link-variant: AMS Slot Assignment

Assign inventory spools to AMS slots to track which filament is loaded where.

### Assigning a Spool

You can start an assignment from either the printer card or the spool itself.

#### From a printer card

1. Hover over any AMS slot on the printer card (empty or configured, non-Bambu-Lab)
2. Click **Assign Spool** in the hover card

![Assign Spool](../assets/inventory-assign.png){ .screenshot }

3. Select a spool from the filtered list. With a mouse or trackpad the search box already has the cursor when the dialog opens, so you can type a spool name straight away; on a phone, tablet or the SpoolBuddy kiosk it stays unfocused until you tap it, so the on-screen keyboard doesn't cover the list ([#3093](https://github.com/maziggy/bambuddy/issues/3093)). Each result includes its `#ID`, which helps distinguish otherwise identical spools. Or click **Scan a spool QR** and scan the spool's label instead — see [Scanning from the Assign Spool dialog](#scanning-from-the-assign-spool-dialog).
4. Click **Assign Spool** to confirm

The assign modal automatically:

- **Shows what the slot holds** — the filament the printer reports and the spool assigned to it. A slot reads **Empty slot** only when the AMS says no spool is there; a spool it can't identify (no RFID, not configured yet) reads **No filament assigned**, as on the printer card
- **Filters out already-assigned spools** — each spool can only be in one slot at a time
- **Shows only matching spools** — a spool is listed when its slicer profile or material matches the slot (a partial material match counts, so a PLA spool fits a PLA Basic slot). **Show all spools** lifts this filter and also lists spools already assigned to another slot

#### From the spool editor or QR view

1. Open an existing spool from Inventory, or scan its Bambuddy QR code.
2. If the spool has no slot yet, click **Assign Spool** in the spool editor. An assigned spool shows **Unassign** there instead.
3. Select the printer, then an AMS, AMS-HT or external slot.
4. Review the selected slot and click **Assign Spool** to confirm.

To change the spool's color, use the **Color & Cost** tab in the spool editor.

Selecting a slot does not change the assignment until you click the confirmation button. If the spool material conflicts with the material reported by the slot, Bambuddy asks you to confirm the mismatch. An offline printer or an unavailable AMS is shown in the dialog instead of silently failing.

Keyboard users can select AMS slots with <kbd>Enter</kbd> or <kbd>Space</kbd>.

### Bulk actions

When you need to act on more than one spool at a time, tick the checkbox at the left of each row in the Inventory table. As soon as one row is selected, a sticky toolbar appears above the list with these actions:

| Action | What it does |
|--------|--------------|
| **Edit** | Opens a bulk-edit modal — apply the same value to one or more fields across every selected spool. |
| **Print labels** | Opens the existing label picker with the selected spools pre-checked. |
| **Reset usage** | Zero the "Total Consumed" counter on all selected spools without touching remaining weight. |
| **Archive** / **Restore** | Soft-archive (or restore from Archived view) all selected spools in one click. |
| **Delete** | Permanently delete the selected spools (confirmation required). |
| **Clear selection** | Drop the selection without acting on it. |

Selection clears automatically when you change tabs, filters, or search — the count on the toolbar always matches what you're looking at.

The bulk-edit modal uses a three-state design per field: by default fields are **left unchanged**, and you opt-in per field by ticking its checkbox before entering a value. Only fields you tick are sent to the backend, so unrelated fields on the selected spools are not touched. Editable fields: material, sub-type, brand, color name + colour, storage location, slicer filament name + ID, cost / kg, note, label weight, core weight, category, low-stock threshold %.

!!! note "Clearing fields is per-spool only"
    The bulk-edit modal lets you SET non-empty values. It deliberately does not offer a "clear this field" option — emptying ten notes by mistake should not be a single click. Use the per-spool editor when you need to blank a field.

!!! info "K-profiles stay per-spool"
    Pressure-advance (K-profile) calibrations are tied to a specific printer + extruder + nozzle, so the bulk-edit modal does not include them. Edit K-profiles per spool from the inventory row's edit dialog.

The bulk-edit modal uses the same dropdowns the per-spool editor shows for material, sub-type, brand, category, slicer preset name, slicer filament, and storage location. Slicer presets pull from Bambu Cloud (when signed in), Orca Cloud, local presets, and the built-in filament list — so picking a preset here behaves identically to picking it on the per-spool form.

### What the toast tells you

After a bulk action, the toast at the bottom of the screen reflects the actual outcome:

- **Green "N spools …"** — every selected spool succeeded.
- **Yellow "N updated, M failed"** — partial success. The toolbar still closes and the selection clears, but the message tells you exactly how many rows the backend rejected. Inspect the listed rows in the inventory to confirm what was changed.
- **Red "All N … failed — selection kept so you can retry"** — every row failed. The selection and the modal stay open so you can fix the cause (e.g. Spoolman is unreachable, a coworker deleted the rows in another tab) and click Apply again.

The same three-outcome pattern applies to Edit, Delete, Archive, Restore, and Reset usage.

The bulk actions work identically in Built-in Inventory and Spoolman modes.

### Unassigning a Spool

1. Hover over an assigned AMS slot
2. Click **Unassign** in the hover card

The hover card shows the assigned spool's material, brand, color, and numeric ID so you can confirm the correct spool without opening the inventory page.

![Assigned Spool](../assets/inventory-assigned.png){ .screenshot }

#### Archiving or deleting an assigned spool

Archiving or deleting a spool unassigns it from every AMS slot it was in, so the slot stops showing it and no later print is charged to it. Restoring it does not put it back. With Spoolman, a spool archived while its printer is running a print keeps the slot until that print has finished and its usage is reported, then the slot is released; the same happens to a spool archived or deleted in Spoolman's own interface.

A Bambu Lab spool whose tag is still in the AMS after archiving (an empty core waiting to be swapped) leaves its slot empty: the tag is not given to another spool and no new spool is created from it.

### Bambu Lab Spools

Bambu Lab RFID slots keep the filament settings read by the AMS, unless the spool has a slicer preset of its own: when the AMS reads the tag of a spool whose preset is a different filament than the tag's, Bambuddy sends the spool's preset, as a manual assign does: when the spool is loaded or its tag is linked, and again whenever the tag's profile comes back on that slot (after **Re-read RFID** or a printer restart, say). While the AMS is still loading, unloading or reading a tag, the preset waits and is sent once the AMS is idle, because the printer refuses it during a load. A spool swapped in during a print, into the slot the print is using, gets its preset when the print is over: the printer refuses it for that slot while it prints. Bambuddy's own **Re-read RFID**, like the queue's read of the AMS before a job, also applies a preset the spool was given after it was loaded. A filament picked for the slot in the slicer or on the printer stays, and a restart of Bambuddy itself sends nothing. Bambu Studio then shows the pen icon for that slot instead of the eye. A spool without its own preset, or with the tag's own profile, keeps the tag's settings. This works the same in Spoolman mode. In built-in inventory, an unassigned RFID slot offers **Link to existing spool…**. A slot assigned through RFID linking offers **Wrong spool? Move tag…**. See [Choosing which spool a tag belongs to](#choosing-which-spool-a-tag-belongs-to).

!!! info "Auto-Unlink"
    When a Bambu Lab spool is inserted into a slot that has a manual spool assignment, the assignment is automatically removed.

    The same happens when the slot's filament stops matching the spool at all — a different colour or a different material means a different roll is in there, so the stale assignment is released rather than left pointing at filament you are no longer printing. A slot that empties during a print is left alone, because that is a runout and the spool is still in the AMS.

    Taking a spool out releases its assignment after two minutes, not at once. The AMS sometimes reports a slot, or a whole unit, as empty for a moment while every spool stays where it is, and an assignment released on that report would be lost for good. A slot that reads normally again within the two minutes keeps its assignment. A different spool the AMS can identify still releases the old assignment straight away. One it cannot read releases it when the two minutes are up.

!!! info "Stable Assignments on Startup"
    Spool assignments are preserved across Bambuddy restarts. If the same spool is still in the slot (verified by RFID identifiers), the assignment is kept without sending any commands to the printer.

!!! info "Auto-tracking new Bambu spools"
    Bambuddy first checks whether an active inventory spool already carries the tag. For a new Bambu Lab tag, it looks for active, untagged spools with the same material and RGBA colour and a Bambu or unspecified brand. It prefers an exact subtype match. If there is none, it considers spools with no subtype. When no spool matches, the [auto-add setting](#auto-add-unknown-rfid-spools) determines whether to create a spool or ask first.

### Choosing which spool a tag belongs to

With built-in inventory, a single matching spool gets the tag automatically. When several spools match, Bambuddy links the oldest if all have zero recorded usage. If any has recorded usage, the slot stays unassigned and a prompt asks which spool you loaded. This applies even when auto-add is on.

The prompt lists the matches oldest first. Each row shows the spool ID, name, used weight and note. Other untagged spools of the same material follow. Choose a spool and click **Link to #…** to assign it to the slot. **Add as new spool** creates a separate inventory record. **Cancel** leaves the slot unassigned.

**Link to existing spool…** also lets you choose a spool the matcher missed, for example one with a different colour value or brand. If you dismissed the prompt, open the RFID slot on the printer card. An unassigned slot offers untagged spools of the same material, with the same colour first.

**Wrong spool? Move tag…** appears on the slot card when its assigned spool received the tag through RFID linking. You can also select **Move Tag…** next to **Clear RFID Tag** in the spool dialog. If the spool is assigned to several slots, select the one that contains the tag. Choose the correct spool and confirm the move.

A move transfers the tag UID and tray UUID that identify the spool. If the tag is in a slot, that slot is assigned to the new spool. The printer must be online and report the same tag in that slot. If the spool is already on the shelf, remove its old slot assignment before moving the tag. During a print, Bambuddy records the layer where the assignment changed. Moving a tag between spools on the shelf only changes the inventory records.

!!! warning "Usage already booked stays where it is"
    Filament usage already booked to the old spool stays with it. If either spool’s remaining weight needs adjusting, edit its weight in the spool dialog.

Choosing a spool requires permission to read and update inventory. Slot actions also require permission to view assignments.

!!! note "API"
    To link a tag in a slot, send its identifier and the three slot fields (`printer_id`, `ams_id` and `tray_id`) to `PATCH /api/v1/inventory/spools/{id}/link-tag`. To move a tag, also send `"move": true` and `source_spool_id`. Omit the slot fields for a shelf move. If the tag, source or slot changed after the dialog opened, refresh the inventory and choose again.

### Remaining weight on the printer

A spool without a Bambu Lab RFID tag tells the printer nothing about how much filament is on it, so the printer's screen and Bambu Studio show no amount for its slot. On printers that let you set a slot's remaining weight, Bambuddy sends it when you assign a spool to a slot: the spool's **Label Weight** and its remaining weight (label weight less the used weight), in grams. This is the same setting Bambu Studio offers in a slot's filament dialog, and the same as in [Spoolman mode](spoolman.md#remaining-weight-on-the-printer).

- **Printers**: those whose Bambu Studio profile allows editing the remaining weight. At the moment those are the **H3C** and the **P3C**.
- **Bambu Lab spools** get the inventory's figure too, in place of the printer's own estimate. As in Bambu Studio, at most 1000 g remaining is sent for them. No weight is sent to a slot whose tag belongs to a different spool in the inventory.
- **Order**: the weight is sent once the printer has accepted the slot's filament settings. If the printer refuses those, no weight is sent.
- **Skipped**: the external inputs (**Ext-1** to **Ext-9**), and spools with less than 1 g left. Both weights have to be between 1 g and 10000 g.

The printer doesn't always keep the weight when the spool comes out: a spool without a tag can show no amount again when it is back, and a Bambu Lab spool the printer's own estimate. Bambuddy sends the weight again once the spool is back in its slot, once for each time the spool is loaded. It also sends it when a Bambu Lab spool is linked to its slot by its tag, and to an assigned slot that shows no amount. These go out only while no print is running: a spool loaded during a print gets its weight after the print.

A slot keeps its spool for a while after the spool comes out, and until the end of a running print, so the spool put back may be a different one. For a Bambu Lab spool, Bambuddy sends the weight again only when the tag in the slot is the assigned spool's. A spool without a tag gets the assigned spool's weight, so put each one back in its own slot.

### Configure AMS Slot

AMS slot configuration tells the **printer** what filament profile to use for a specific slot. This is separate from inventory — it controls how the printer handles the filament during printing (temperature, flow rate, pressure advance, etc.).

1. Hover over an AMS slot on the printer card
2. Click the menu button (:material-dots-vertical:)
3. Select **Configure Slot**
4. Choose a filament preset
5. Optionally select a K profile and custom color
6. Click **Configure Slot** to apply

!!! info "When to Configure vs When to Assign"
    - **Assign Spool**: Links an inventory spool to a slot for tracking (weight, usage history, cost) **and automatically configures the slot** with the spool's filament profile, color, and K-profile. Works on both configured and empty slots.
    - **Configure Slot**: Manually sends a specific filament profile to the printer. Useful when you want to override the auto-configured settings or set up a slot without an inventory spool.

!!! note "A lost K-profile is put back"
    A printer can drop a slot's K-profile selection, for example after a power cycle, and fall back to the default K. While the printer is idle, Bambuddy notices this on any slot with an assigned spool and re-selects the spool's stored K-profile for that printer and nozzle. The queue checks the same thing for a job's slots right before sending it. A *different* profile chosen in Bambu Studio is left alone, and so is **Default** chosen in Configure Slot. (A profile chosen in Configure Slot becomes the spool's stored profile, so that is the one put back.) If a profile won't stick after three tries (for example because it was deleted on the printer), the log says so and Bambuddy stops retrying until the slot changes.

#### Where Configure Slot Presets Come From

The preset list in the Configure Slot modal comes from the same three sources as the spool form, but filtered by printer model:

| Source | Description |
|--------|-------------|
| **Bambu Cloud** | Cloud presets filtered by model suffix (e.g., `@BBL P1S`, `@BBL H2D`). Custom presets you created in BambuStudio appear here with a `Custom` badge. |
| **Local Profiles** | OrcaSlicer imports filtered by `compatible_printers`. |
| **Built-in Fallback** | Bambu's own filament presets (about 100, from Bambu Studio's profiles). Always available. |

Only presets compatible with the specific printer model are shown, reducing clutter and preventing mismatches.

!!! tip "User Presets"
    User presets that inherit from Bambu presets (e.g., "# Overture Matte PLA @BBL H2D") are fully supported. Bambuddy automatically derives the correct filament ID from the preset's base configuration.

---

## :material-qrcode-scan: Scan to Location (QR)

Instead of opening a spool's edit form and typing, you can **pick a destination first, then scan the spool's printed QR** to send it there in one step — handy when you're standing at the printer or shelf with a stack of spools.

### Assigning by QR

1. On the **Inventory** page — or SpoolBuddy's **Inventory** page — tap **Assign by QR**.
2. Choose where the spool should go:
    - **AMS slot** — select a printer, then a slot. Each slot shows what the printer reports in it: the filament and how much is left, **?** for a spool it can't identify, and **Empty** only where it reports no spool.
    - **Storage** — pick a [storage location](storage-locations.md), or create one on the spot.
3. Scan the spool's label QR. The page uses your device camera live; if a small or dense code won't scan, tap **Take photo** to capture it with the native camera instead.
4. The spool is assigned to the chosen target and a confirmation appears — no edit form. If its material doesn't match the AMS slot, you're asked first, as in the Assign Spool dialog (unless filament warnings are turned off). A slot that reads empty is configured once the spool goes in.

A scan that is turned down — an archived spool, Spoolman out of reach — or a question you cancel isn't repeated while the label stays in front of the camera; the reason shows in the dialog. To send the same label again, take it away for a moment and show it again, take a photo, or tap **Retry**.

### Scanning from the Assign Spool dialog

Standing at the printer, you can start from the slot instead: hover the slot on the printer card, click **Assign Spool**, then **Scan a spool QR**. The scan goes straight into that slot, so there is no target to pick. If the spool's material doesn't match the slot, you're asked first, the same as when you pick from the list. **Back** returns to the list, and the dialog closes once the spool is assigned. The same dialog opens from the SpoolBuddy AMS page.

!!! info "One spool, one slot"
    A scanned spool is the one in your hand, so assigning it to an AMS slot also takes it out of the slot it was in — in one step, so a failed assignment leaves it where it was. That is also why a scan accepts a spool the list hides as assigned elsewhere. In Spoolman mode, a spool linked to its old slot without RFID loses that slot's link too, so it isn't found for the old slot again. (A storage assignment sets the spool's location and leaves an AMS slot it is assigned to as it is.)

!!! tip "Spoolman labels"
    In Spoolman mode you can also scan the labels Spoolman prints itself (`web+spoolman:s-<id>`, or `…/spool/show/<id>` when Spoolman prints URLs). The built-in inventory turns those down, since their numbers are Spoolman's.

!!! tip "Camera & HTTPS"
    Browsers only let a page use the camera when the page itself is opened over HTTPS (or on `localhost`). For the live scanner, open Bambuddy over HTTPS — for example behind a reverse proxy. **Settings → Network → External URL** doesn't change this: it only sets the address printed in the QR (see [What ends up in the QR](#what-ends-up-in-the-qr)). Over plain HTTP the scanner says so, and **Take photo** still works, because the phone's camera app takes the picture. Captured photos are read in your browser only — never uploaded or stored.

This reuses the same label QR described under [Printable Labels](#printable-labels) (`/inventory?spool=<id>`) — no special encoding is required.

---

## :material-scale-balance: Usage Tracking

Bambuddy tracks filament consumption automatically using 3MF slicer data as the primary source for all spools.

### 3MF Slicer Estimates (Primary)

For all spools — both Bambu Lab (RFID) and third-party — Bambuddy uses the per-filament `used_g` data from the archived 3MF file:

- Extracts per-filament usage from the slicer's slice_info
- Maps 3MF filament slots to physical AMS trays using the actual AMS mapping from the print command
- For **slicer-initiated prints** (BambuStudio, OrcaSlicer, Bambu Handy): captures the `ams_mapping` directly from the MQTT print command, ensuring the correct tray is tracked regardless of which application starts the print
- For **queue prints**: uses the stored AMS mapping for exact slot-to-tray resolution
- For **single-filament prints**: uses the printer's active tray for reliable tracking
- For **completed** prints: uses the full slicer estimate
- For **failed/aborted** prints: each filament's slicer estimate, times the share of that filament the G-code had fed when the print stopped, with linear progress scaling as fallback. This works with both absolute and relative extrusion. A cancelled print never costs more than the finished one
- For **mid-print spool changes**: when a spool runs out and you load a new one in the same slot, assign the new spool while the print is still running. The print is split between the two at the layer you assigned it: the old spool is charged up to there, the new one from there on, weighed by the filament the G-code feeds in each part. A slot that had no spool at print start is charged to the spool you assign, for the whole print. A spool unlinked mid-print keeps its share: the assignments from print start are kept
- For **[AMS Filament Backup](ams.md#ams-filament-backup) switches**: when a spool runs out and the AMS carries on from a matching spool in another slot, the filament is split between the two spools at the layer of the switch: weighed by the filament the G-code feeds in each part when the 3MF has per-layer G-code, by layer otherwise. A cancelled or failed print is split up to the layer it stopped at. In a print with several filaments only the filament that switched is split; the others stay on their slots. That needs the AMS mapping from print start (a print sent from Bambuddy, its queue or a slicer). Without it, or when the printer's tray log doesn't fit a backup switch (a filament fed from the external spool, a tray two filaments share, a backup tray of another material or colour, a filament going back and forth between two trays), the filament is charged to its mapped slot in full and the log says why. A slot whose spool was empty when the print started goes to its backup from the first layer: when the printer loads a tray during the print before any of the print's own, it is taken as the backup of the filament whose slot the log never names (with several, the one of its material and colour), charged that filament from the layer it was loaded, and not charged again from its remaining %.

### AMS Remain% Delta (Fallback)

When 3MF data is unavailable (e.g., G-code-only prints without an archived 3MF file), Bambuddy falls back to AMS remain% tracking:

- Captures remain% at print start and end to compute consumption deltas
- Only used for trays not already tracked via 3MF

!!! tip "Accuracy"
    3MF estimates come from the slicer and are very accurate for completed prints. For partial prints, the per-layer G-code shows how far each filament had got when the print stopped, and that share of the slicer estimate is charged. Purges count when they happen: a filament's purge at an AMS change is charged as soon as that filament starts. If layer data is unavailable, a linear estimate (total × progress%) is used as a final fallback.

### Usage History

Each consumption event is recorded with:

- Spool ID and printer
- Print name
- Weight consumed (grams)
- Percentage consumed
- Print status (completed / failed / aborted)
- Cost (calculated from spool cost/kg)

In Spoolman mode Bambuddy records the same for every print it charges to a Spoolman spool, so the spool dialog shows its usage history and the forecast can use it.

### Resetting Usage

Each spool's `weight_used` counter accumulates over the lifetime of the spool and feeds the **Total Consumed (Since tracking started)** summary card. Two affordances let you zero it out without touching anything else:

- **Per spool** — In the inventory table, an :material-eraser: eraser icon appears in the row's action column on active spools that have consumed grams. Clicking it opens a confirm dialog and sets that spool's counter back to 0.
- **All spools at once** — On the **Total Consumed** summary card, an :material-eraser: eraser icon next to the label resets every active spool's counter in one go. The confirm dialog tells you how many spools will be affected.

Both actions leave the spool itself untouched: the used weight, label weight, remaining weight calculation, AMS lock flag (`weight_locked`), cost-per-kg, and storage location are not changed. The spool remembers the used weight at the moment of the reset and counts from there. Future prints continue to increment normally — unlike manually editing the *Current Weight* field in the spool form, which auto-locks the spool and stops AMS auto-sync. A Git backup keeps the reset of each built-in inventory spool.

If a spool's used weight is later corrected below that point (weighed on the scale, synced from the AMS, edited by hand), the counter stays at 0 until the difference has been used up again.

The bulk variant is the recommended way to clean-slate the **Total Consumed** stat (for example, after deleting all archives on a test instance) so subsequent prints track from zero. **Spoolman users get the same actions** — the reset point is kept in each Spoolman spool's `extra` field, and Spoolman's own used weight is left as it is, so the UX is identical.

---

## :material-fire: Drying Record

Each spool remembers when it was last dried, so you can still tell after it has left the AMS. The **Last dried** column shows the date, with the temperature and drying time underneath when they are known. It's visible by default and sortable; the card view shows the same line.

**Filled in by AMS drying.** When an [AMS drying run](ams.md#remote-ams-drying) ends, every spool assigned to a slot of that AMS is marked as dried. Spools that aren't assigned to a slot are not. An AMS 3H dries only the two slots of its dryer, so there only the spools in those two slots are marked.

- **The run must have lasted at least half its length.** A run stopped before then, from Bambuddy, on the printer, or because a print took priority, doesn't count, and the spool keeps its earlier record. A run stopped after that counts, with the time it actually ran.
- **The temperature** is known only for runs Bambuddy started. The printer doesn't report it for runs started on its screen or in Bambu Studio.
- **The drying time** is how long the run actually lasted, not how long it was set for. It's unknown when Bambuddy started after the run did.

**Set by hand.** For a spool dried in an external dryer, open it, go to **Color & Cost**, and set **Last dried**, or click **Now**. A date set by hand has no temperature or drying time. Clear the field to remove the record.

Works the same with [Spoolman](spoolman.md): the record is kept in three extra fields on the Spoolman spool (`bambu_last_dried_at`, `bambu_last_dried_temp`, `bambu_last_dried_hours`).

---

## :material-currency-usd: Cost Tracking

Track filament costs per spool and see cost breakdowns for every print.

### Setting Cost Per Kg

Each spool can have an individual **Cost per kg** value, set in the Additional section of the spool form. This value is used to calculate the cost of each print based on actual filament consumption.

### How Cost Calculation Works

When a print completes, Bambuddy calculates the cost for each spool used:

1. **Per-spool cost**: Uses the spool's `cost_per_kg` if set. A price of 0 means the filament was free, and its prints cost nothing
2. **Default fallback**: Uses the global **Default Filament Cost** from Settings → Filament when the spool's price field is empty
3. **Formula**: `cost = (weight_used_grams / 1000) × cost_per_kg`

The calculated cost is stored in the usage history record and aggregated to the archive's total cost.

### Cost Display

- **Print modal**: Shows a real-time cost preview based on loaded filaments and their cost/kg values before starting a print
- **Archive cards**: Display the total filament cost for each print. While a print is running the cost is an estimate, shown as `~` with a tooltip: it prices each slot at the spool in the tray it is mapped to, using the sliced file's estimate. When the print completes it is replaced by the cost of what was actually used. A print that failed or was cancelled keeps the cost (and grams) of one full print of the file, and its tooltip says so: what that run used is in the archive's **Print Log** (card menu)
- **Inventory table**: Includes a sortable "Cost/kg" column (hidden by default — enable via column settings)
- **Statistics**: Total cost across all prints is included in the stats summary

### Recalculating Costs

If you update spool prices or add cost data retroactively, use **Recalculate Costs** in the [Statistics](statistics.md#recalculate-costs) dashboard header to update all archive costs based on current filament prices. First every usage record of a spool still in the inventory is priced at the spool's current price (the default filament cost when it has none), and each print in the Print Log moves by the same difference. Then each archive gets the cost of one print of it, however often it was printed, using:

1. The average price per gram of the spool usage history records linked to the archive, for the share of its grams the spools tracked; the rest, and usage recorded without a price, at the default filament cost
2. Filament catalog prices (if no usage records are linked to the archive)

Usage records without a link to an archive (recorded before 0.2.1, with archiving switched off, or left behind by a deleted archive) are not matched to archives by print name, so an archive without linked usage gets the estimate from the filament price.

### Default Filament Cost & Currency

Configure in **Settings → Filament**:

| Setting | Description |
|---------|-------------|
| **Default Filament Cost** | Fallback cost per kg when a spool doesn't have an individual cost set (default: 25.00) |
| **Currency** | Currency symbol used for cost display throughout the app (USD, EUR, GBP, MYR, SAR and 30 more) |

!!! tip "Set Costs on Your Spools"
    For the most accurate cost tracking, set `cost_per_kg` on each spool when you add it to inventory. The default cost is a rough estimate — individual spool prices give you precise per-print cost data.

---

## :material-store: Suppliers

The spool record's **Brand** says who *made* the filament; suppliers say
where you *buy* it ([#2988](https://github.com/maziggy/bambuddy/issues/2988)).
The same product is often available from several shops at different prices,
and one shop carries many brands — so suppliers are a managed master list
with an n:m assignment, not a free-text field that drifts in spelling.

- **Master list**: the **Suppliers** button on the Inventory page toolbar,
  right next to **Locations** — suppliers are the same kind of inventory
  master data that spools reference. Each supplier has a name (required),
  website/shop URL, your own customer number there, and a note. Names are
  unique regardless of case (`Extrudr` and `extrudr` are the same supplier)
  and cannot contain `;`, which separates names in the CSV. The list shows
  how many spools reference each supplier, and a referenced supplier cannot
  be deleted — remove or reassign its spool assignments first.
- **Assigning on the spool**: the **Suppliers** section sits on the
  **Color & Cost** tab of the spool dialog (so it is not shown in Quick
  Add). Use **Add supplier…** to pick one from the list; typing a name that
  does not exist yet offers **Create "…"**, so a missing supplier is added
  without leaving the dialog. Each assignment is a row where you can record
  the *supplier's* article number (their number for the product — not your
  internal one) and a **quoted price per kg** there, so sources of the same
  product compare at a glance. The quoted price is for comparison only — the
  spool's own *Cost per kg* stays the cost basis for print costing and is
  never overwritten by an assignment.
- **Bought here**: tick this on the supplier this concrete spool was actually
  purchased from. The other assignments read as alternative sources. At most
  one assignment can carry the marker; leaving it unticked everywhere is
  fine.
- **Inheritance**: a new spool of a product that already carries supplier
  assignments — same brand, material, subtype and colour — arrives with the
  source list filled in, as long as you leave its supplier list untouched
  when adding it. *Bought here* is not inherited, since where the new spool
  was bought is not something Bambuddy can know. This covers manual adds,
  bulk adds (every copy gets the same list), the API, and RFID auto-added
  refills. **Copying** a spool takes the suppliers of the spool you copied,
  again without *Bought here*.
- **Deleting and archiving**: deleting a spool removes its assignments, so
  its suppliers become deletable again. Archiving keeps them — an archived
  spool still records where it was bought.
- **List & search**: an optional sortable *Suppliers* column (purchase
  source highlighted first), a supplier filter in the filter bar (including
  *No supplier*), and the free-text search matches supplier names and their
  article numbers.
- **Statistics**: the Statistics page gains a
  [By Supplier](statistics.md#by-supplier) widget — spools, remaining stock,
  consumption and cost grouped by the *Bought here* supplier. Consumption
  and cost follow the dashboard's date range; stock is always the current
  state. Cost aggregates the recorded usage history (based on each spool's
  *Cost per kg*), never the quoted prices.
- **CSV & API**: the inventory CSV carries two columns, `suppliers` and
  `purchase_supplier` — see the [CSV schema](#csv-schema) for how they are
  matched on import. The REST API exposes `/api/v1/inventory/suppliers` for
  the list and embeds assignments in the spool responses.

!!! note "Spoolman mode"
    The supplier list, the toolbar button and the section in the spool
    dialog are the same in Spoolman mode. The assignments are stored on the
    Bambuddy side (keyed by the Spoolman spool id), because Spoolman's
    `vendor` is the manufacturer (it maps to Bambuddy's **Brand**), not the
    seller — forcing suppliers into it would corrupt that field. Three things
    differ:

    - **No inheritance** — a new Spoolman spool starts without suppliers,
      unless you copy an existing one.
    - **No By Supplier widget** — it groups Bambuddy's own spools, not the
      Spoolman-side assignments, so it is hidden on the Statistics page.
    - **No CSV** — import and export are disabled in Spoolman mode, as for
      the rest of the inventory.

    A spool deleted directly in Spoolman leaves its assignments behind in
    Bambuddy. They are cleared the next time you try to delete one of its
    suppliers, provided Spoolman is reachable at that moment.

!!! note "Permissions"
    Suppliers use the regular inventory permissions, exactly like storage
    locations: anyone who can read the inventory sees the list, anyone who
    can edit the inventory manages it. No new permissions are introduced.

---

## :material-identifier: Material Numbers

If your business purchases and costs filament by an internal article number
(e.g. *15* = Bambu Lab PLA Basic, *16* = Bambu Lab ABS-GF), the **Material
No.** field puts that identifier on the spool record itself
([#2870](https://github.com/maziggy/bambuddy/issues/2870)) — unlike the
free-text note it is sortable, filterable and usable as a statistics group.
It is *your* number for the product; the article number on a
[supplier assignment](#suppliers) is the supplier's number for it, and the
two are independent.

- **Where to set it**: in the spool dialog next to *Cost per kg* and
  *Category* (with autocomplete from numbers already in use), or via
  **Bulk Edit** to number an existing inventory in one pass. Surrounding
  spaces are trimmed and a blank value means *no number*, so `15` and
  `15 ` can never become two groups.
- **Inheritance**: a new spool of an already-numbered product — same
  brand, material, subtype and colour — arrives with the number filled in
  automatically. That covers manual adds, bulk adds, the API, and spools
  created by the RFID auto-add when a new refill is scanned. A blank field
  on a new spool of such a product therefore always inherits: to keep one
  spool deliberately unnumbered, clear its number after adding it. If
  spools of the same product carry different numbers, the most recently
  updated one is used; bulk-edit them to one number to avoid surprises.
  **CSV import does not inherit** — the file is authoritative, so a row
  without a number imports without one.
- **List & search**: an optional sortable *Material No.* column (enable it
  in the column chooser; numbers sort numerically, `2` before `15`), a
  filter chip ("everything with number 15", including a *No material
  number* option), and the free-text search also matches the number.
- **Statistics**: the Statistics page gains a
  [By Material Number](statistics.md#by-material-number) widget — spool
  count, remaining stock, consumed grams and cost per number. Consumption
  and cost follow the dashboard's date range and come from the recorded
  usage history (archived spools included); stock is always the current
  state.
- **Backup & CSV**: the number is part of the GitHub backup and restore,
  and of the inventory CSV as the `material_number` column — see the
  [CSV schema](#csv-schema).

!!! note "Spoolman mode"
    In Spoolman mode the number is read from Spoolman's own filament-level
    `article_number` and shown read-only — maintain it in Spoolman itself.
    The field is not shown in the spool dialog or in Bulk Edit, the
    By Material Number widget is hidden (it groups Bambuddy's own spools),
    and CSV import and export are disabled as for the rest of the inventory.

---

## :octicons-graph-16: Inventory Forecast

See inventory depletion rates based on material usage and handle stock logistics.

![Forecast main page](../assets/forecast_main.png){ .screenshot }

### Forecasting

The Forecast view shows all Inventory spools. Identical spool types are grouped together. 

Archived spools are not stock, and a type whose spools are all archived is not listed. A spool archived in the last 90 days still counts towards how fast its type is used, so archiving used-up spools doesn't make a type in regular use look untouched. In Spoolman mode, which records no archive date, the spool's last use stands in for it.

Each row can be expanded to show additional settings, data, and actions.

| Setting | Description |
|---------|-------------|
| **Effective lead time** | The maximum between the SKU Lead Time and the Global Lead Time |
| **SKU Lead Time Override** | A user defined lead time in days |
| **Safety Margin** | A buffer added on top of the statistical safety stock |
| **Reorder Point** | The point (expressed in grams) when the stock item should be reordered |
| **Add to Shopping List** | The cart icon adds the spool to the Shopping Cart. Quantity can either be expressed as spools or as days of stock |

The user can set a **Global Lead Time** that will override all lower lead times (or lead times that are not set).

The interface will alert of any stock breakage forecasted. These can also be sent via the notification service by enabling **Reorder Alert** and **Stock Break Alert** on a provider in **Settings → Notifications**; see [Inventory Events](notifications.md#inventory-events) for when they fire.
To stop the alerts for a SKU, click the Snooze icon in its row.

!!! tip "Set Lead Time on Your Spools"
    For the most accurate tracking, set Lead Time on each spool group.

### Usage

Material usage is calculated based on how many data points are available: 

**History-based (needs ≥2 print events):**

```
interval_rate = grams_used_in_print / days_between_prints   (floor: 0.5 days)
recency_weight = exp(−ln(2)/30 × days_since_print)          (30-day half-life)
```

**Weighted mean across all intervals:**

```
daily_rate = Σ(interval_rate × recency_weight) / Σ(recency_weight)
std_dev    = sqrt( Σ(weight × (interval_rate − daily_rate)²) / Σ(weight) )
```

**Delta-based (only 1 event, or no history):**

Each spool's consumption is spread evenly over the time it was in use: from its first use to its last use (or until now while it is still in use). What falls inside the last 90 days is divided by those days:

```
daily_rate = grams_used_in_the_last_90_days / days_in_use_of_the_last_90_days
```

The first use is the spool's first usage record, or in Spoolman mode Spoolman's *first used* date; a spool with neither counts from when it was added. Time a spool sat on the shelf before its first print therefore does not lower the rate. The 90 days start no earlier than the SKU's first use, unless the SKU has spools used up before them.

### Shopping Cart

The shopping cart lists all user added spools that are set to be reordered.

In the **List** view the user can set a row item as Purchased. Once set as Purchased, the item can set as Received to be removed form the list. 

!!! tip "Add Purcahses To Stock"
    All items marked as Received will be automatically added to Inventory in the Stock category.

**Clear all** empties the whole list after a confirmation.

![Shopping cart](../assets/forecast_cart.png){ .screenshot }

In the **Logistics** view a graph shows predicted stock variations based on reorder quantity and data.


## :material-printer: Printable Labels

Bambuddy can generate labels for any selection of spools, as a PDF or as PNG images. A label carries the colour swatch (with multi-colour gradient stripes for spools that have extra colours), and you choose which lines go with it: brand, material, name, storage location, temperatures, weight and more, the spool ID, and a QR code that deep-links straight back to that spool's row in Bambuddy when scanned with a phone — useful for finding the right spool in storage. With a network Brother QL label printer set up, Bambuddy can also print the labels straight on it, from any device, without a PDF. See [Printing on a label printer](#printing-on-a-label-printer).

### Ways to start

- **Per-spool icon** — every spool card and table row has a small printer icon. Click it to print just that one spool's label.
- **Header button** — *Print labels…* in the inventory page header. With spools ticked in the list, the picker opens with those selected; with none ticked, it opens with every spool currently visible (i.e. matching your filters). Refine the selection in the modal.
- **Selection bar** — tick spools in the list and click **Print labels** in the bar that appears.

With a [label printer](#printing-on-a-label-printer) set up, all three open the same picker, and it has a **Print on label printer** button.

### The picker

The left side lists the spools you can choose from with checkboxes:

- **Search** — substring match across name, brand, and `#ID` (e.g. type `#42` to jump to spool 42).
- **Material chips** — narrow the visible list to a single material (PLA, PETG, …). Chips are derived from your library so you only see what you actually have.
- **Sort** — by ID or by colour. Labels print in the order shown, so *By colour* gives you a sheet that reads as a rainbow.
- **Select all visible / Deselect visible / Clear all** — additive selection actions. *Select all visible* adds the currently filtered list to your selection without dropping anything you'd already picked outside the filter; *Clear all* wipes the entire selection. This means you can build a selection across filters: filter to PLA, click *Select all visible*, switch to PETG, click *Select all visible* again — both groups are now selected.
- **Live "X selected" count** in the modal title so you always know what you're about to print.

The right side is the label itself:

- **Label size** — the template, a saved template, or a custom sheet (see below).
- **Preview** — the first selected spool's label, exactly as it will print, updated as you change the options.
- **Print on the label** — tick the lines you want. **Reset to default** goes back to the standard set.
- **Monochrome (black & white printer)** — see the tip below.
- **Starting label position** — shown for sheets only (see below).
- **Output** — **PDF** or **PNG**, and for PNG the resolution.

Then click **Create PDF** or **Download PNG**.

The picker remembers the label size, the lines ticked for each size, the last custom sheet you described, monochrome and the output settings in your browser, so the next batch comes out the same. The lines are remembered per size because a 40 × 30 mm roll label and an A4 sheet hold different amounts.

### Template sizes

Pick the template that matches your label stock or holder:

| Template | Size | Per page | Best for |
|---|---|---|---|
| **AMS holder — small** | 74 × 33 mm | 1 | The printable label from the [Makerworld AMS Filament Label Holder](https://makerworld.com/en/models/752566) (model 752566). |
| **AMS holder — large** | 75 × 55 mm | 1 | The cardstock-insert variant of the same holder. The roomiest template. |
| **Box label** | 40 × 30 mm | 1 | Common DK/Brother roll size; filament bags and storage bins. |
| **Box label** | 62 × 29 mm | 1 | The size of Brother DK-11209 labels. |
| **DYMO 11352 return address label** | 54 × 25 mm | 1 | DYMO LabelWriter 11352 labels and compatible rolls. Print the PDF through the DYMO driver with the 11352 label selected. |
| **DYMO 99012 / 99013 large address label** | 89 × 36 mm | 1 | DYMO LabelWriter 99012 (white) and 99013 (transparent) labels and compatible rolls. Print the PDF through the DYMO driver with the 99012 label selected. |
| **Avery L7160** | 38.1 × 63.5 mm | 21 | EU sheet stock — A4 paper, 21 labels per sheet (3 columns × 7 rows). |
| **Avery 5160** | 25.4 × 66.7 mm | 30 | US sheet stock — Letter paper, 30 labels per sheet (3 columns × 10 rows). |
| **Roll (label printer tape)** | tape width × 20–200 mm, or 29 × 90 mm, or 62 × 29 mm | 1 | Continuous tape or DK-11201 and DK-11209 die-cut labels in a [network label printer](#printing-on-a-label-printer). Continuous tape has an adjustable length; die-cut labels have a fixed length. |

Sizes are exact — the renderer measures in points, not pixels, so Avery layouts align to <0.1 mm and don't drift across the page.

Sheet stock that isn't in this list (another brand, a local store's A4 labels, an odd size) can be described as a custom sheet and saved for next time; see below.

!!! tip "Print sheets at 100% scale"
    In the print dialog, choose **Actual size** / **100%**, not **Fit to page** or **Fit to printable area**. Fitting shrinks the whole page by a few percent, so every label comes out slightly small and the error adds up across the sheet until the lower rows miss their labels. Sheets whose labels run to the edge of the page are the most affected: most printers can't reach the outer few millimetres, and fitting is how print dialogs make up for it.

### Roll format

Choose **Roll (label printer tape)** in the **Label size** list to make labels for continuous tape, such as the Brother DK-22223 (50 mm), or die-cut labels, such as the DK-11201 (29 × 90 mm) or DK-11209 (62 × 29 mm). Two fields appear:

| Field | What to enter |
|---|---|
| **Media size** | Continuous tape: 12, 29, 38, 50, 54 or 62 mm; die-cut: 29 × 90 mm (DK-11201) or 62 × 29 mm (DK-11209). With a label printer set up, it starts at the media in the settings. |
| **Length (mm)** | For continuous tape, 20 to 200 mm, with a default of 40 mm. For die-cut labels, the length is fixed (90 mm for DK-11201, 29 mm for DK-11209) and cannot be changed. |

The label is always drawn landscape, one label per page. A label at least as long as the tape is wide reads along the tape. A shorter one reads across the tape: with 50 mm tape and a length of 20 mm you get a 47 × 20 mm label, printed unturned. On continuous tape, the first label after loading tape comes out a few centimetres longer, with a blank lead. The preview shows it as it will print. A roll label can also be downloaded as a PDF or PNG. The **Starting label position** does not apply: a roll has no sheet.

With die-cut media, the preview uses the fixed label size. Content is fitted within the printable area, rather than extending past the edge of the label. This also applies to project labels and the printer test label.

A short label, under about 21 mm tall, such as the 20 mm roll label, has little room for text. When the colour name would otherwise not be drawn at all, it takes the place of the colour code, and a long name is cut off on its one line. Labels with more room show both, as before. On 12 mm tape, which prints 9 mm, the spool ID would not fit under the brand and material lines. There it stands at the right, beside them, and the line it leaves free shows the spool's name, or the colour code when there is no name.

### Custom sheets and saved templates

Choose **Custom sheet…** at the bottom of the **Label size** list to describe your own sheet. A *Sheet layout* form opens:

| Field | What to enter |
|---|---|
| **Page** | **A4**, **US Letter**, or **4 × 6 in** (101.6 × 152.4 mm, portrait), the thermal label stock that prints several labels to cut apart. |
| **Label width / Label height** | The size of one label, in mm. At least 40 mm wide and 20 mm tall, so the text fits. |
| **Columns / Rows** | How many labels across and down. Up to 20 columns and 40 rows. |
| **Top margin / Left margin** | From the top and left edges of the page to the first label, in mm. |
| **Gap between columns / Gap between rows** | The space between neighbouring labels, in mm. `0` when they touch. |

Sizes, margins and gaps can be at most 300 mm.

Measure from the top-left corner of the page. The values are usually printed on the label packaging or the manufacturer's template page; a ruler will do otherwise.

Under the form, a drawing shows the page with every label in place, updated as you type. If the labels don't fit on the page, the ones that run off it turn red, a message says by how much (for example *The labels are 211 mm wide with the left margin, but the page is 210 mm*), and printing stays off until it fits. The preview appears once the layout is complete and fits the page.

For example, an **Avery 3490** sheet (A4, 24 labels of 70 × 36 mm, edge to edge) is:

| Field | Value |
|---|---|
| Page | A4 |
| Label width × height | 70 × 36 mm |
| Columns × rows | 3 × 8 |
| Top margin | 4.5 mm |
| Left margin and both gaps | 0 |

**Saving a sheet.** Click **Save as template…**, give it a name, and click **Save**. The template appears under **Saved templates** in the **Label size** list for everyone using this Bambuddy, and is selected straight away, keeping the lines you had ticked. Names must be unique; capitals don't count, so *Avery 3490* and *avery 3490* are the same name.

**Using a saved template.** Pick it from the list. The picker shows a summary, such as *A4 · 70 × 36 mm · 24 labels (3 × 8)*, and the drawing of the sheet. It prints, previews and takes a starting position like any other sheet.

**Changing or removing one.** Under a saved template's drawing:

- **Edit** opens the form with its name and layout. **Save changes** updates the template; **Save as new** keeps the original and saves the edited copy under the name you typed. Until you save, the picker prints and previews the layout as edited, so you can try a change on paper first.
- **Delete** removes the template for everyone, after you confirm. Labels already printed with it are not affected.

!!! note "Who can save templates"
    Saving, editing and deleting templates needs the `inventory:update` permission — the same as managing storage locations, so the built-in **Administrators** and **Operators** groups can by default. Anyone who can print labels can use saved templates and describe one-off custom sheets; the **Save as template…**, **Edit** and **Delete** links are simply not shown to them.

### Reusing a partially used sheet

Use **Starting label position** to leave used positions blank on the first sheet:

1. Count the positions from left to right and top to bottom, beginning with 1 in the upper-left corner.
2. Enter the first unused position: **1–21** for Avery L7160, **1–30** for Avery 5160, or from 1 to columns × rows for a custom sheet or saved template.
3. Click **Create PDF** (or **Download PNG**).

For example, starting at position 8 leaves positions 1 through 7 blank and places the first selected spool at position 8. Labels continue in reading order. If the selection fills the remaining positions on the first sheet, every later page begins at position 1.

The position is not remembered. The picker opens at 1 every time, so set it again each time you come back to a part-used sheet — Bambuddy has no way of knowing which labels you have peeled off since the last batch.

!!! note "Sheet templates only"
    The field only appears for sheets: the Avery L7160 and Avery 5160, custom sheets and saved templates. Enter a number the chosen sheet cannot hold — 25 on an L7160, say — and the field shows the sheet's range and the print button stays disabled until you fix it. In the sheet drawing of a custom sheet or saved template, the positions that will be left blank are shown faded.

### What's on each label

The colour swatch is always on the label (unless you print in monochrome) — the spool's `rgba`, with multi-colour stops (`extra_colors`) as vertical stripes in the order you saved them. Everything else is your choice:

| Line | Printed as | On by default |
|---|---|---|
| **Brand** | bold, at the top | yes |
| **Material and subtype** | `PLA · Matte` | yes |
| **Colour code** | `#E8F0E0` — tells near-identical colours apart, and carries the colour in monochrome | yes |
| **Colour or filament name** | bold; the colour name, or the filament/slicer name when the spool has none | yes |
| **Storage location** | italic | yes |
| **Material number** | the spool's material number (in Spoolman mode, the filament's article number) | no |
| **Nozzle temperature** | `190–230 °C`, from the spool's temperature settings (in Spoolman mode, the filament's extruder temperature) | no |
| **Net weight** | `1000 g`, the label weight | no |
| **Note** | italic; in Spoolman mode, the spool's comment | no |
| **Date added** | `2026-09-30` | no |
| **QR code** | on the right, at the bottom right in [monochrome](#monochrome-labels); links to `/inventory?spool=<id>` so a phone scan jumps straight to the spool's row in Bambuddy | yes |
| **Spool ID** | large bold `#N` at the bottom, at the top right in [monochrome](#monochrome-labels). This is the killer field for telling 8 spools of "PLA White" apart in your closet, especially partials | yes |

The lines print top to bottom in the order of this table. The label carries values only — numbers, units, dates — and no words, so it reads the same in every language.

A line that doesn't fit on the chosen size is left out rather than printed over the spool ID; the preview shows which ones made it. Monochrome labels from 38 × 25 mm print every line you tick. Unticking the QR code gives its space to the text. The name line is skipped when it would only repeat the brand or the subtype.

Built-in inventory and Spoolman labels are built from the same fields, so a spool prints the same in both modes.

!!! tip "Low-resolution / thermal label printers"
    If you print to a **black-and-white** thermal printer, tick **Monochrome (black & white printer)** in the print dialog. It drops the colour swatch, which prints as a meaningless grey block, and draws the QR code for such a printer; the colour is still shown as the hex code line.

#### Monochrome labels

- **QR code:** every module is a whole number of dots of a 203 dpi printer, four where that fits the label, else fewer, so the code scans off small labels too. Labels printed straight to a Brother QL get a code made for its 300 dpi. It stays sharp only when printed at 100 %. A long address makes a denser code; a short **External URL** helps.
- **Layout, from 38 × 25 mm:** the QR code is at the bottom right and the spool ID at the top right, so the lines above the code use the full width. Without the QR code, the spool ID takes its corner. The text is larger where the label has room for it, so ticking fewer lines makes them easier to read. Where it is tight, short neighbouring values share a line, for example `PLA · Matte · #E8F0E0`, and long text gets a little smaller. A web address or storage path breaks after a slash, hyphen or dot, and a word too long for a line breaks inside it with a hyphen. Only a row's last line is cut off with an ellipsis. The order of the lines stays the same.
- Smaller labels have the spool ID at the bottom, like colour labels.

### What ends up in the QR

The QR encodes the URL Bambuddy can be reached at + `/inventory?spool=<id>`. By default this is the request's own scheme + host (`https://bambuddy.your-server.local/inventory?spool=42`) — if you set **Settings → Network → External URL** to your public Bambuddy address, the QR uses that instead, so a phone outside your LAN can still resolve it. The same QR is what [Scan to Location](#scan-to-location-qr) reads.

### Printing on a label printer

With a label printer [set up](#label-printer), Bambuddy prints the labels itself. No PDF and no extra software. The print runs on the Bambuddy server, so it works the same from a phone, a tablet or a desktop, and also behind a reverse proxy.

**From the picker**

1. Choose **Roll (label printer tape)** and select the media size. Set the length for continuous tape; die-cut labels use their fixed length. The media must match the one set in **Settings > Filament > Label printer**.
2. Check the preview.
3. Click **Print on label printer**.

Labels print in black and white, whatever the **Monochrome** option says. The button shows **Printing N labels…** while the printer works, and a toast says **Printed N labels** when it is done. You can close the picker once the print has started. The toast follows the print. If something is wrong, the toast says what, for example that the cover is open.

The button is off, with a hint under it, when:

- the label size is not the roll format, or the media size differs from the printer's media. The hint names the media to choose. Sheet templates cannot be printed on a roll printer
- more than **100 labels** are selected
- the labels need more than **4000 mm** of tape in total (labels × length). A DK-11201 die-cut label counts as 90 mm, so at most 44 fit in one print

**Per spool.** The printer icon on a spool opens the same picker with that spool selected. Click **Print on label printer** there.

**When you add a spool**

With a label printer set up, the **Add Spool** form has a **Print label after saving** checkbox under its header. Tick it and each new spool gets a label when it is saved. With a **Quantity** above 1 (**Quick Add** or **Copy**), one label is printed per created spool. The box is remembered on that device. It is not shown when no printer is set up, and not when you edit a spool.

The label uses the roll format with the media from the settings: a length of 40 mm for continuous tape or the fixed length of a die-cut label. If the printer fails, the spool is still saved, and a toast says why the label did not print.

!!! note "Tape is used"
    Printing needs `inventory:update`, because every label uses tape. Downloading and previewing labels stay at `inventory:read`. Without `inventory:update` the picker shows no **Print on label printer** button, and the **Add Spool** form has no **Print label after saving** checkbox.

!!! tip "Print queue"
    Prints wait for each other. If two people print at once, the second print starts when the first has finished.

### PDF or PNG

- **PDF** opens in a new browser tab. From there you can either print directly to a label printer / sheet of blanks, or save the PDF and print later. Since rendering is server-side via [ReportLab](https://docs.reportlab.com/), the output is byte-identical across browsers — no "Chrome prints differently than Firefox" surprises.
- **PNG** is for label printer software that takes images, such as Brother P-touch Editor. Pick the resolution that matches your printer — **203 dpi** or **300 dpi** for most thermal label printers, **600 dpi** for high-resolution ones — so the image prints dot for dot, with a sharp QR code. The PNG carries its resolution, so it prints at the label's real size. One label downloads as a single PNG; several download as a ZIP with one PNG per label (`label-<id>.png`), or one per page for sheets (`sheet-<n>.png`).

### Limits

- Up to **500 spools per request**. Plenty for any realistic batch (a full Avery L7160 sheet is 21, a sheet of 5160 is 30; 500 covers ~24 sheets).
- **PNG of sheets** is limited to pages × dpi of 15,000: 25 sheet pages at 600 dpi, 50 at 300 dpi, 73 at 203 dpi. The built-in sheets never reach it, but a custom sheet with only one or two labels per page can. The picker then says so and disables **Download PNG**; use PDF, a lower resolution or fewer spools.
- A line too wide for the label, such as a long colour or filament name, continues on up to three lines, as long as every line ticked below it still gets its own. Only what still doesn't fit is cut off with an ellipsis. If a spool name is consistently cut off on a small template, consider a shorter `name` field on the spool itself, or untick lines you don't need.
- **Printing on a label printer:** up to **100 labels** and **4000 mm** of tape per request. Continuous roll labels are 20 to 200 mm long; die-cut labels have a fixed length: 90 mm for DK-11201, 29 mm for DK-11209.

---

## :material-file-delimited: CSV Import & Export

Add spools in bulk and get your inventory back out as a spreadsheet. Two buttons sit in the inventory page header — **Import CSV** and **Export CSV**. They operate on Bambuddy's own (local) inventory; in Spoolman mode the buttons are disabled with a tooltip pointing you at Spoolman's own built-in CSV import/export, since Spoolman owns the data store.

### Exporting

*Export CSV* downloads your current active inventory (archived spools are excluded) using the fixed column schema below. `rgba` is written without a leading `#`, and `remaining` is filled in for you, so the file is ready to read in a spreadsheet and re-imports cleanly — handy for backups and for migrating between Bambuddy instances.

The first column is each spool's `id`. Printed [labels](#printable-labels) carry it in their QR code, so a spool imported on another instance keeps it and its label still finds it.

After the schema columns the export adds every other field Bambuddy keeps for a spool ([#3324](https://github.com/maziggy/bambuddy/issues/3324)), such as the last weighing and drying, the creation and update times and the internal ids. They are taken from the spool record itself, so a field added in a later release shows up in the export without any change on your side. They are export-only: the import leaves them out, and the preview lists them as not imported instead of reporting them as unknown columns.

!!! tip "Moving a whole instance"
    The CSV holds the spools only. To move everything, including usage history, slot assignments and K-profiles, make a [backup](backup.md) under **Settings > Backup** and restore it on the new instance.

### Importing

*Import CSV* is a two-step, preview-first flow — nothing is written until you confirm:

1. **Choose a file** (or drag it onto the drop zone). Bambuddy parses and validates it on the server and shows a **preview table**, one row per CSV line:
    - :material-check-circle:{ .green } **valid** — will be created on confirm.
    - :material-close-circle:{ .red } **error** — skipped, with the reason shown inline (e.g. `material is required`, `rgba must be 6- or 8-char hex`).
    - **skipped** — blank lines.
    The **#** column shows the id each spool will keep. A dash means it gets a new one (see `id` below).
2. **Review**, then click **Import N valid rows**. Only the valid rows are created, in a single transaction. Invalid rows are never written — fix them in the CSV and re-upload.

A summary at the top shows the valid / error / skipped counts. The preview writes nothing to your inventory, so you can iterate on a messy file safely.

Two informational flags can appear on a valid row in the preview:

- :material-alert: A **different-material colour** — the colour was resolved from a Color Catalog entry of another material because no exact-material entry existed (see below).
- :material-content-copy: A **possible duplicate** — an active spool with the same `material` + `brand` + `color_name` already exists. This is a soft warning only; there's no de-duplication, so the row is still imported as a brand-new spool. It's there to catch an accidental double-click or re-upload of the same file.

### Colour resolution

You don't have to supply a hex value for every row. Bambuddy resolves the colour in this order:

1. If `rgba` is present in the CSV, it wins.
2. Otherwise, if `brand` + `color_name` match an entry in your [Color Catalog](#color-catalog) (case-insensitive), the hex, `extra_colors`, and `effect_type` are filled in automatically. Resolved rows are flagged with a :material-auto-fix: wand icon in the preview. A catalog entry that matches your row's `material` (or a generic entry with no material set) is used first; only if none exists does Bambuddy fall back to another material's variant of that colour, which the preview marks with the :material-alert: different-material flag.
3. Otherwise the colour is left blank.

### CSV schema

The header is fixed but **case- and space-tolerant** — `Color Name`, `color-name`, and `COLOR_NAME` all map to `color_name`. Only `material` is required; every other column is optional and may be left blank or omitted.

Files that Excel saves with `;` between fields, as it does with German, French or other comma-decimal regional settings, are read as well, and a decimal comma such as `24,99` in `cost_per_kg` or `weight_used` is read as 24.99.

| Column | Required | Notes |
|---|---|---|
| `id` | | The spool's id. Kept on import when this instance has never used it, which on a fresh instance is every id. An id already used here, also by a deleted spool, or one that appears twice in the file gets a new id instead, and the preview says how many. Blank means a new id. |
| `material` | ✅ | e.g. `PLA`, `PETG`, `ABS`. |
| `brand` | | e.g. `Polymaker`. Used with `color_name` for colour resolution. |
| `subtype` | | e.g. `Basic`, `Matte`, `Silk`. |
| `color_name` | | e.g. `Jade White`. |
| `rgba` | | `RRGGBB` or `RRGGBBAA` hex, with or without `#`. 6-char values get an opaque alpha. |
| `extra_colors` | | Comma-separated hex stops for multi-colour spools. |
| `effect_type` | | `sparkle`, `silk`, `gradient`, … (same set as the spool form). |
| `label_weight` | | Advertised net weight in grams. **Defaults to `1000` if left blank**, which affects the derived `remaining` — set it explicitly for 750 g (or other) spools. |
| `weight_used` | | Grams consumed. Round-trips on export/import. Must be between `0` and `label_weight`. |
| `remaining` | | **Export-only**, derived (`label_weight − weight_used`). Ignored on import. |
| `cost_per_kg` | | Cost per kilogram. |
| `nozzle_temp_min` / `nozzle_temp_max` | | Temperature overrides in °C. |
| `last_used` | | ISO-8601 timestamp of last use. |
| `note` | | Free-text note. |
| `storage_location` | | Where the spool is stored (e.g. `Shelf A`). Round-trips on export/import. |
| `category` | | User-defined category (e.g. `Production`, `Prototype`). Round-trips on export/import. |
| `low_stock_threshold_pct` | | Per-spool low-stock threshold, `1`–`99` (%). Blank falls back to the global setting. |
| `material_number` | | Your internal [material number](#material-numbers), up to 64 characters, trimmed. Round-trips on export/import. Import does not inherit it — a blank cell leaves the spool without a number. |
| `suppliers` | | All assigned [suppliers](#suppliers), separated by `;` (e.g. `Extrudr; Filament24`). Matched against your existing supplier list by name, trimmed and case-insensitive. Import **never creates suppliers**: an unknown name is a warning in the preview, that assignment is dropped and the row still imports. |
| `purchase_supplier` | | The *Bought here* supplier, or blank. Matched the same way; it counts as an assignment even if the `suppliers` cell leaves it out. |
| `tag_uid` / `tray_uuid` | | The RFID tag UID and the Bambu Lab spool UUID the spool is linked to. Round-trip on export/import, so a spool that comes back in from a file stays linked to its tag instead of becoming a second, unlinked copy. A file from another tool with these columns, for example a BambuMan export, imports with its tags. Both are stored the way the printer reports them, hex digits in upper case (`04:a3:...` becomes `04A3...`); a value with no hex digits, or only zeros, counts as no tag. A row whose tag is already linked to an active spool, or that repeats a tag from an earlier row, is an error, so two spools never share a tag. An imported tag that an archived spool still carries is taken off the archived spool. |
| `slicer_filament` / `slicer_filament_name` | | The slicer preset ID and name. Round-trip on export/import. |
| `core_weight` | | Empty spool weight in grams, a whole number. Round-trips on export/import. |
| `data_origin` / `tag_type` | | How the spool's data was filled in (`manual`, `rfid_auto`, …) and the tag vendor. Round-trip on export/import. |
| `weight_locked` | | Whether the used weight is locked against the AMS sync (`True` / `False`; `1` / `0` and `yes` / `no` work too). Round-trips on export/import. Left out or empty, an imported used weight is locked. |

!!! note "`remaining` is display-only"
    Remaining weight is always derived from `label_weight − weight_used`, so it's exported for readability but ignored on import. `weight_used` is the single source of truth — set that to control how full a spool is.

!!! warning "Imported spools start their consumption history at the imported `weight_used`"
    The lifetime **Total Consumed (Since tracking started)** counter has its baseline set to `0` for an imported spool, so the imported `weight_used` is treated as already-consumed when the spool first appears. If you import partially-used spools, expect the **Total Consumed** card to jump by the sum of those `weight_used` values.

Validation mirrors the spool form exactly (the import reuses the same model), so anything the form would reject, the importer rejects too — with the offending row called out in the preview instead of failing the whole file.

!!! note "Known limitation — leading-quote-plus-formula notes"
    To stop spreadsheets from executing fields that begin with `=`, `+`, `-`, `@`, a tab, or a carriage return, export prefixes such cells with a single quote and import strips exactly that quote back off. As a side effect, a note you authored as literally `'=text` (a single quote *followed by* one of those characters) is read back on import as `=text`. This is an extremely rare edge case; if you rely on such values, set them after import.

---

## :material-cog: Settings

Configure the inventory system in **Settings > Filament**.

![Inventory Settings](../assets/inventory-settings.png){ .screenshot }

### Filament Tracking

Choose between:

- **Built-in Inventory** — Use Bambuddy's spool management
- **Spoolman** — Use external Spoolman integration

#### Auto-add unknown RFID spools

For a new Bambu Lab tag with no matching inventory spool, this setting controls whether Bambuddy creates a spool from the AMS data automatically or asks first. When several spools match and any has recorded usage, built-in inventory asks you to choose with either setting.

With the toggle **off**, Bambuddy still detects the unknown spool — but instead of writing a new inventory row immediately, a confirmation modal pops up wherever you are in the app:

- Shows the printer name, AMS label (e.g. `AMS-B Slot 4`), the spool's material, and a colour swatch
- **Add to Inventory** creates the record and assigns it to the slot in one step
- **Link to existing spool…** (built-in inventory) links the tag to a spool you already logged and assigns it to the slot, see [Choosing which spool a tag belongs to](#choosing-which-spool-a-tag-belongs-to)
- **Cancel** dismisses the prompt for this insertion

The modal only re-appears if you physically remove the spool and re-insert it (or insert a different unknown spool). It does not nag you every few seconds.

The setting applies to both Built-in Inventory and Spoolman modes. Manual `Sync AMS` actions also honour it — slots that would have been auto-added are reported as skipped with the reason "Auto-add disabled; add to inventory manually".

!!! tip "When to turn it off"
    If your workflow is "weigh the empty spool, log it in Bambuddy with cost / notes / RFID tag, then load it", turning auto-add off keeps your pre-registered record intact instead of risking a duplicate row when the AMS reads the same tag.

#### Sync Weights from AMS

When using built-in inventory, a **Sync Weights from AMS** button appears below the mode selector. This force-syncs all inventory spool weights from the live AMS remain% sensor values of connected printers.

Use this to recover from corrupted weight data — for example, if a printer power-off event caused all spool fill levels to drop to zero. The sync overwrites the stored `weight_used` values with the current AMS readings. Printers must be online for the sync to work.

- **Locked weights:** a weight you set by hand in the spool form, or measured on the SpoolBuddy scale, is locked, so the automatic AMS sync during normal use does not overwrite it with the coarser AMS percentage. **Sync Weights from AMS** is the explicit override: it updates locked spools as well and releases their lock, for every slot whose printer is online and reports a valid AMS percentage. A spool on an offline printer, or in a slot without a reading, keeps its weight and its lock.
- **Matching weights:** the AMS reports a whole percentage, rounded down, so 965 g of a 1000 g spool shows as 96%. A spool whose recorded weight already comes to the AMS percentage keeps it, rather than being set to 960 g. That includes a weight Bambuddy [sent to the slot](#remaining-weight-on-the-printer) in whole grams: 559.6 g goes out as 560 g, which the AMS shows as 56%.
- **Printing printers:** spools on a printer that is printing (or preparing a print, or still finishing one) are left alone, and the result says how many. Their print's usage is charged when it completes, so a weight synced halfway through would be charged twice. Sync again once the print has finished. The same applies to **Sync Spoolman Weights from AMS**.
- **Between syncs (built-in inventory only):** while a spool sits in an AMS slot, Bambuddy also follows the AMS percentage on its own, but only upward in consumption: when the AMS reports less filament left than the spool's recorded weight says, the recorded use is raised to match. A recorded weight that rounds down to the AMS percentage already matches it and is kept. It never lowers it, skips locked spools, and leaves a printer alone while it prints. Spoolman mode does not do this; there, weights change only through print usage and the explicit sync. A slot whose weight Bambuddy is about to [send to the printer](#remaining-weight-on-the-printer), or has sent and the printer doesn't show yet, is not followed until it does, so a spool put back doesn't take the printer's own estimate first.
- **New spools:** a used weight entered when adding a spool, with **Add copies**, or in a CSV import without a `weight_locked` value locks the spool too, so this follow-up cannot overwrite the weight you entered. A spool added with no used weight stays unlocked and follows the AMS.

!!! warning "Low Resolution"
    AMS remain% is integer-precision (1% steps = ~10g for a 1kg spool). For precise tracking, rely on the automatic 3MF-based usage tracker during normal printing. Use AMS sync only as a recovery tool.

### Spool Catalog

Pre-defined empty spool weights for quick selection when adding spools. Ships with 90+ entries covering common manufacturers.

| Button | Description |
|--------|-------------|
| **Export** | Download the catalog as a JSON file for backup or sharing |
| **Import** | Load a JSON file to add entries. Duplicates (same name) are skipped automatically |
| **Reset** | Restore the built-in default catalog (overwrites all entries) |
| **+ Add** | Manually add a new spool weight entry |

### Color Catalog

Pre-defined color palettes from filament brands. Ships with 800+ colors across 20 brands; Bambu Lab's come from Bambu Studio's color list. Used in the color picker when adding, editing, or copying spools, **and as the single source of truth for resolving hex colors to human-readable names everywhere in the UI** — the Printer tab AMS popup, the inventory list, the print modal filament override cards, the SpoolBuddy kiosk, and auto-provisioned inventory entries all look up display names from this table. If a color name shows up wrong (e.g. "Scarlet Red" instead of "Cherry Pink"), edit the offending entry or use **Sync** to pull the canonical name from FilamentColors.xyz.

| Button | Description |
|--------|-------------|
| **Export** | Download the entire catalog as a JSON file |
| **Import** | Load a JSON file to add colors. Duplicates (same manufacturer + color name + material) are skipped |
| **Sync** | Fetch new colors from [FilamentColors.xyz](https://filamentcolors.xyz/) — a community database of measured filament colors — for the manufacturers you pick ([see below](#sync-from-filamentcolorsxyz)). Only adds new entries, never modifies existing ones |
| **Reset** | Restore the built-in default catalog (overwrites all entries) |
| **+ Add** | Manually add a new color entry with manufacturer, color name, hex code, and material |

!!! info "New default colors after an update"
    When an update brings new default colors, Bambuddy adds them to your catalog at the next start ([#3850](https://github.com/maziggy/bambuddy/issues/3850)). It only adds: a color the catalog already has (same manufacturer, material and name) is left as it is, including any change you made to it. A default color you deleted is not added back. **Reset** restores every default.

#### Sync from FilamentColors.xyz

**Sync** first loads the manufacturers FilamentColors.xyz has swatches for and opens a selection dialog. [#3872](https://github.com/maziggy/bambuddy/issues/3872)

- The manufacturers you picked for your last sync are **preselected**; Bambuddy remembers them in your browser. The first time, the manufacturers your catalog already has colors for are preselected instead, since a repeat sync is usually about new colors of those brands.
- The **search box** narrows the list; **Select all** and **Deselect all** act on the manufacturers the search currently shows.
- **Sync all manufacturers** syncs everything (2000+ colors) and greys out the list.

**Start sync** then fetches only the swatches of the selected manufacturers and shows the progress as before. The sync only adds colors that are not in the catalog yet (same manufacturer, color name and material); existing entries are never changed.

If the manufacturer list cannot be loaded (for example while FilamentColors.xyz is throttling), the dialog says so and you cannot pick manufacturers, but **Sync all manufacturers** still works.

A selection of up to 20 manufacturers is fetched manufacturer by manufacturer. A bigger one would cost more requests than the whole catalog has pages (a request per manufacturer against about 23 pages), so Bambuddy then reads the whole catalog page by page, like **Sync all manufacturers**, and only adds the colors of the manufacturers you selected. The progress bar then counts everything it reads, not only the colors that are added.

!!! info "Rate limit"
    FilamentColors.xyz limits anonymous requests to 100 per minute. Bambuddy asks for 100 swatches per page and, when the service answers that it is throttled (HTTP 429), waits for the time it names and retries instead of stopping. The waiting is capped: at most 65 seconds per wait and 120 seconds in all for one sync. If FilamentColors.xyz is still throttling after that, the sync ends with an error and you can run it again a little later. Loading the manufacturer list waits for at most 20 seconds at a time and 40 seconds in all.

!!! info "Behind a reverse proxy"
    While the sync waits, Bambuddy sends an SSE comment line (`: keepalive`) every 15 seconds so the connection stays open: nginx, for example, closes a connection that stays silent for its default `proxy_read_timeout` of 60 seconds.

!!! info "For scripts"
    `POST /api/v1/inventory/colors/sync` takes an optional JSON body `{"manufacturer_ids": [12, 34]}` with FilamentColors.xyz manufacturer ids; without a body it syncs every manufacturer. The list may hold up to 1000 ids (more is rejected with HTTP 422). `GET /api/v1/inventory/colors/sync/manufacturers` returns the manufacturers (`id`, `name`, `in_catalog`).

!!! info "Display names come from this catalog"
    Bambuddy resolves every spool color name by looking up the hex in this catalog (Bambu Lab entries are preferred when the same hex is registered under multiple brands). There is no hardcoded `tray_id_name` → name mapping in the backend or frontend — adding a color here is the supported way to correct or extend display names. Restart-free: the frontend refetches the catalog on next page load.

!!! info "The same hex, two colors"
    A hex is not one color in Bambu's range: `#FFFFFF` is **Jade White** in PLA Basic, **Ivory White** in PLA Matte and plain **White** in six more materials, and `#000000` is **Charcoal** in PLA Matte where it is **Black** everywhere else. Where the material is known — an AMS slot knows it from what the printer reports for that slot — the catalog entry for that material wins, so a white Matte spool reads Ivory White rather than the Basic name that shares its hex. Where it is not known, the priority above decides.

    A slot with a spool assigned from your inventory is named after that spool instead: it is the roll you told Bambuddy is in there, so its own color name is the better answer than any lookup by hex.

!!! info "A color picked on the printer's screen"
    A slot whose color was set on the printer's touchscreen, without an RFID tag, reports a hex a step or two off the catalog's, for example `#5A657B` where the catalog has **Blue Grey** at `#5B6579`. When no entry has exactly that hex, the slot is named after the closest **Bambu Lab** color, as long as it is close enough to be the same color. Only colors of the slot's own range are considered for this: the range comes from the slot's material or, without a tag, from the filament preset picked on the printer's screen. A filament outside Bambu's ranges is compared with all of them. A hex with no Bambu Lab color that close keeps a general name such as **Blue** or **Light Gray**. This applies to the printer cards, the print dialog and the queue; spool names in the inventory are unchanged.

!!! info "When the spool has no name of its own"
    Most Bambu RFID tags carry no readable color name — some carry an internal code like `A06-D0` instead, which is not unique across material families and is not shown. Spoolman has no color-name field at all, so a Spoolman-backed spool arrives carrying its sub-type in place of one. In both cases the catalog answer for the spool's hex is what you see, which is why a spool whose Color Name field is blank still reads **Candy Red** rather than blank or "Silk+". A name you typed yourself always wins over the catalog; the lookup is the fallback, not an override.

#### Import File Format

Both catalogs accept a JSON array. Spool catalog entries:

```json
[
  { "name": "Brand - Spool Type", "weight": 210 }
]
```

Color catalog entries:

```json
[
  { "manufacturer": "eSUN", "color_name": "Silk Gold", "hex_color": "#C48E2F", "material": "PLA Silk" }
]
```

!!! tip "Community Sharing"
    Use **Export** to share your catalog with others, and **Import** to load shared catalogs. This is useful for adding colors from brands not yet in the default database.

### Label printer

Print spool labels straight on a network label printer. **Settings > Filament > Label printer**. [#3612](https://github.com/maziggy/bambuddy/issues/3612)

| Setting | Description |
|---------|-------------|
| **Printer type** | **Off** or **Brother QL (network)**. While it is **Off** the other fields are disabled, and no Print button or checkbox appears anywhere |
| **Address** | The printer's IP address or name, for example `192.168.1.50` or `label-printer.local`. Add `:port` for another port. The default is 9100 |
| **Model** | QL-600, QL-800, QL-810W or QL-820NWB. The default is QL-820NWB. The QL-600 and QL-800 have USB only, see [USB-only printers](#usb-only-label-printers) |
| **Loaded tape** | Select the media in the printer. Continuous tape options are 12, 29, 38, 50, 54 and 62 mm; die-cut labels are **29 × 90 mm die-cut (DK-11201)** and **62 × 29 mm die-cut (DK-11209)**. The 29 mm continuous roll is a separate option |
| **Test print** | Prints a test label with the values on the page, saved or not. On die-cut media it uses the fixed label size |

The settings save like the others on the page.

**Set up a Brother QL-820NWB**

1. Connect the printer to your network, by cable or Wi-Fi.
2. Give it a **fixed IP address**: a reservation in your router, or a static address in the printer's own network settings. Bambuddy keeps the address, so it must not change.
3. Make sure **raw port 9100** is on. It is on by default. It is the port the printer takes print data on, and it needs no password. If you changed it, enter it in **Address** as `192.168.1.50:9100`.
4. Load the tape, for example DK-22223 (50 mm), and close the cover.
5. In Bambuddy open **Settings > Filament > Label printer**. Choose **Brother QL (network)**, enter the address, choose **QL-820NWB** and **50 mm continuous (DK-22223)**.
6. Click **Test print**.

For DK-11201 labels, load the die-cut roll instead and choose **29 × 90 mm die-cut (DK-11201)** under **Loaded tape**. The same media setting is used for spool labels and project labels. For DK-11209 labels, choose **62 × 29 mm die-cut (DK-11209)**.

**USB-only label printers**{ #usb-only-label-printers }

The QL-600 and QL-800 have no network port. Connect the printer by USB to a computer on your network, such as a Raspberry Pi, and share it on port 9100. On Debian or Raspberry Pi OS:

1. Install the bridge: `sudo apt install p910nd`.
2. In `/etc/default/p910nd` set:

    ```sh
    P910ND_OPTS="-b -f /dev/usb/lp0"
    P910ND_START=1
    ```

    `-b` makes the bridge two-way. Bambuddy reads the printer's status back to check the tape and report errors, and without `-b` it gets no answer.

3. Start it: `sudo systemctl restart p910nd`.
4. In Bambuddy enter the computer's IP address under **Address** and choose your printer under **Model**.

!!! warning
    Port 9100 has no password. Anyone who can reach it can print, so use it only on a trusted network.

**What the test answer means**

| Answer | Meaning |
|--------|---------|
| **Test label sent. Printer answered: 50 mm continuous tape** | It worked, and the printer reported the tape it has. Check that it is the tape you chose |
| **Test label sent.** | It worked. This printer sent no status, so Bambuddy could not read the tape. It prints anyway |
| **Printer reports: …** | The printer reported a problem, for example **cover open** or **no tape loaded**. Fix it and try again |
| **The printer has 62 mm tape loaded, the settings say 50 mm** | The loaded media does not match **Loaded tape**: another width, continuous tape instead of die-cut labels or the other way round, or die-cut labels of another length. Change one of them |
| **Label printer not reachable at …** | Bambuddy cannot connect. See [Troubleshooting](../reference/troubleshooting.md#label-printer-issues) |

The test label shows "Bambuddy test label", the tape, the model and the date. It prints on the media you chose, using a short section of continuous tape or one fixed-size die-cut label.

!!! info "Who can change it"
    Changing the settings and the test print need the `settings:update` permission. Printing spool labels needs `inventory:update`, and project labels `projects:update`. The address is not shown to users without `settings:read`; they only learn that a printer is set up.

!!! warning "Use a trusted network"
    Port 9100 takes print data from anyone who can reach it. Keep the printer on your home or workshop network, not on the internet.

!!! note "Other printers"
    Brother QL is the first supported family. Others can be added without changes to how you print.

---

## :material-frequently-asked-questions: FAQ

### My material isn't in the dropdown (e.g., PCTG, PHA, PP)

Type the material name directly into the Material field. A green "Use custom material" option appears at the bottom of the dropdown. Custom materials work the same as built-in ones for all tracking features.

### Do I need to pick a filament profile for every spool?

No. Use **Quick Add (Stock)** mode to add spools with just a material type — no slicer preset, brand, or subtype required. Stock spools track weight, usage, and cost just like configured spools, but they aren't linked to a printer filament profile. You can filter stock spools on the inventory page, edit them later to assign a profile, or copy a similar spool and only adjust the fields that need to change.

When **adding** a spool in full mode, the Slicer Preset field is required. It links the spool to a filament profile ID that the printer understands. If you're just inventorying filament for tracking purposes, pick the closest available preset — for example, use a generic "PETG Basic" preset for a third-party PETG spool. Editing or copying an existing spool never requires it.

If you have custom slicer profiles (e.g., a PCTG profile in OrcaSlicer), import them via [Local Profiles](local-profiles.md) so they appear in the preset dropdown.

### I have different printers (P1S, H2D) and nozzles — do presets matter?

The spool inventory itself is **printer-agnostic**. You can add a spool once and assign it to any printer's AMS slot. Printer model filtering only applies when **configuring an AMS slot** (telling the printer which profile to use), not when adding spools to inventory.

When you configure an AMS slot, the preset list is automatically filtered by that printer's model — so you'll only see P1S-compatible presets when configuring a P1S slot, and H2D-compatible presets when configuring an H2D slot.

### Is inventory only for loaded filaments?

No. The inventory tracks **all your spools** — loaded and unloaded. You can add every spool you own to the inventory, even spools sitting on a shelf. The "In Printer" summary card shows how many are currently loaded in AMS slots, but unloaded spools are tracked just the same (weight remaining, usage history, cost, etc.). The print dialog can use this too: with **Show inventory colours** on, the [filament override](print-queue.md#two-groups) of a job for **Any [model]** offers the filaments in your inventory that are not loaded, with how many spools and how much filament are left.

### Where do the "Slicer Preset" profiles come from?

They come from three sources, checked in order:

1. **Your Bambu Cloud account** — if you've logged in via [Cloud Profiles](cloud-profiles.md), all your synced filament presets appear (including custom ones you've created in BambuStudio or OrcaSlicer and synced to cloud)
2. **Local OrcaSlicer imports** — if you've imported `.orca_filament`, `.bbscfg`, or `.bbsflmt` files via [Local Profiles](local-profiles.md)
3. **Built-in fallback table** — about 100 of Bambu's own filament presets, from Bambu Studio's profiles, always available, no login needed

If you're not logged into Bambu Cloud, you'll still see local imports and the built-in table.

### What's the difference between "Assign Spool" and "Configure Slot"?

| Action | What it does | Affects printer? |
|--------|-------------|-----------------|
| **Assign Spool** | Links an inventory spool to an AMS slot for tracking (weight, usage, cost) and auto-configures the slot with the spool's filament profile, color, and K-profile | Yes |
| **Configure Slot** | Manually sends a specific filament profile to the printer (temperatures, flow, pressure advance) | Yes |

Assigning a spool is the simplest workflow — it handles both tracking and printer configuration in one step. Use "Configure Slot" when you want to manually override settings or set up a slot without an inventory spool.

---

## :material-lightbulb: Tips

!!! tip "Weigh Your Spools"
    For the most accurate remaining weight, weigh the full spool on a kitchen scale and subtract the empty spool weight. Enter this as the remaining weight when adding a new spool.

!!! tip "Low Stock Alerts"
    Keep an eye on the "Low Stock" summary card. Spools below 20% remaining are flagged so you can reorder before running out. To be told instead, enable the **Low Filament** event on a [notification provider](notifications.md#printer-events); it covers spools assigned to a slot.

!!! tip "PA Profiles"
    Link K-factor profiles to your spools so the correct pressure advance settings are always associated with each filament.

!!! tip "Third-Party Filament Workflow"
    For non-Bambu filaments: **1)** Add the spool to inventory (pick the closest preset, type custom material/brand) → **2)** Load the spool in the AMS → **3)** Assign the spool to the slot on the printer card → **4)** Configure the slot with the correct filament profile. This gives you both accurate tracking and correct print settings.
