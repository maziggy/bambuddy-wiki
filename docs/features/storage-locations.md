---
title: Storage Locations
description: Manage shelves, drawers, and dryboxes as a structured catalog linked to your spools
---

# Storage Locations

Use **Storage Locations** to name the physical places where spools live when they are not loaded in the AMS — shelves, drawers, dryboxes, and similar spots. Bambuddy keeps a catalog you can manage from **Inventory → Locations**, compare on the inventory's **Storage** tab, assign from the spool form, and filter on the inventory page.

[:material-arrow-right: Spool Inventory overview](inventory.md)

---

## :material-map-marker: Location vs Storage Location

Bambuddy uses two different "location" concepts:

| UI label | Meaning |
|----------|---------|
| **Location** (inventory table column) | AMS slot or printer assignment (e.g. `H2D-1 B4`) |
| **Storage Location** | Physical shelf, drawer, or drybox where the spool is stored when not in the AMS |
| **Locations dialog** | Catalog of named storage spots with spool counts |
| **Storage tab** | One card per storage spot with its spools and free slots |

The **Locations** dialog and the **Storage** tab are only for physical storage. AMS/printer slot assignment is unchanged — see [AMS Slot Assignment](inventory.md#ams-slot-assignment) on the Spool Inventory page.

---

## :material-view-list: Locations Catalog

Open **Inventory → Locations** to view, add, rename, or delete storage spots.

![Storage Locations dialog](../assets/inventory-locations-page.png){ .screenshot }

Each row shows:

- **Name** — the label you chose (e.g. `4l drybox`, `Locker`, `Shelf A`), with the locations it sits in (e.g. `Garage / Rack 1 / Shelf 2`)
- **Sensors** — how many Home Assistant sensors are bound to it
- **Spools** — how many active spools are assigned to that spot, shown as `used / max` when it has a slot count
- **Actions** — edit or delete the location

Click **+ Add Location** to create a new entry. Names must be unique (case-insensitive — `Shelf A` and `shelf a` count as the same name).

### Locations inside locations

A location can sit inside another one: a shelf in a rack, a rack in a room. Pick it under **Inside** when you add or edit a location; **Not inside another location** keeps it at the top level. Bambuddy then shows it with its full path, for example `Garage / Rack 1 / Shelf 2`.

- Names stay unique across all locations, also inside different ones. Two racks can't both have a `Shelf 2`; name them `Rack 1 Shelf 2` and `Rack 2 Shelf 2`.
- A location can't sit inside itself or inside a location that is inside it.
- Renaming or moving a location changes the path of everything inside it.
- Deleting a location moves the ones inside it up, into the location it sat in. It still needs to be empty of spools first.
- Filtering the inventory by a location shows the spools in it and in every location inside it.

### Max. spools

A location can have an optional **Max. spools** value from 1 to 1000: the number of spools that fit on the shelf or in the drybox. Leave it empty for no limit.

The limit is shown, not enforced. A location that holds more spools than its limit is marked with a warning, and you can still assign spools to it.

!!! tip "Filter inventory from a location"
    Click a location **name** in the table to jump to the inventory page filtered to spools stored there, and in the locations inside it.

---

## :material-warehouse: Storage Tab

The inventory page has two tabs. **Inventory** is the spool table and card view, **Storage** shows one card per storage location, so you can see at a glance which spots are full and which still have room.

![Inventory page, Storage tab](../assets/inventory-storage-tab.png){ .screenshot }

Locations that sit inside another one are grouped under its path, with the top-level ones first. The search also finds a card by the path it sits in.

Each card shows:

- the location name, with `used / max` when it has a slot count and a warning when it is over the limit
- the readings of its Home Assistant sensors, if it has any
- its spools with colour, material and a bar for the remaining filament
- a dashed tile for each free slot. A card draws at most 12 of them and counts the rest
- a pencil button that edits this location

Spools without a location are collected in a **No location** card.

Use the search field to find a spool or a location, or tick **Sensor alerts only** or **Free slots only** to narrow the cards down.

### Moving spools

Pick a destination from **Move to…** under a spool. The list shows the free slots of each location, and **No location** removes the assignment. Moving spools and editing needs the `inventory:update` permission. Click a spool to open its edit form.

### Jumping to a spool's location

The storage location name in the inventory table (**Storage Location** column) and on the spool cards is a link. It opens the Storage tab, scrolls to the location and highlights the spool.

The tab has its own address, `/inventory?tab=storage`.

---

## :material-filter: Filter by Storage Location

On the **Spool Inventory** page, use the **Storage Location** filter chip to narrow the list to one shelf or drawer.

![Inventory filtered by storage location](../assets/inventory-location-filter.png){ .screenshot }

The dropdown lists every location in your catalog by its path, plus **No location set** for spools without an assignment. A location also shows the spools in the locations inside it: picking a rack lists the spools on all its shelves. The chip stays hidden until at least one spool has a storage location, so fresh installs are not cluttered.

You can also deep-link directly, for example: `/inventory?location_id=2`.

---

## :material-pencil: Assign a Storage Location

When adding or editing a spool, open the **Additional** section and pick a **Storage Location** from the dropdown. A location with a slot count shows how many slots are free, or that it is full. You can also type a new name, optionally with a **Max. spools** value, and click **Add** to create a location on the fly without leaving the form.

![Edit Spool — Storage Location dropdown](../assets/inventory-edit-storage-location.png){ .screenshot }

!!! info "Labels and QR codes"
    The storage location name can be printed on every label template (see [Printable Labels](inventory.md#printable-labels)). It is on by default; untick **Storage location** in the label picker to leave it off.

---

## :material-database-sync: Upgrade from Free-Text Locations

If you already used the free-text **Storage Location** field before this feature, Bambuddy imports those values into the catalog automatically on upgrade. Duplicate names are merged case-insensitively, and existing spools are linked to the matching catalog entry.

You do not need to re-enter locations manually after updating.

---

## :material-database-sync-outline: Spoolman Integration

When [Spoolman](spoolman.md) is enabled, Bambuddy still keeps a local storage-location catalog in the native inventory UI:

- Assigning a storage location writes the location **name** to Spoolman's `location` field for that spool, or its full path for a location inside another one (`Garage / Rack 1 / Shelf 2`). A spool that still has just the name is found too.
- Listing locations can sync distinct names from Spoolman into the catalog. A path Bambuddy wrote is not added as a new location, and a name with a slash in it stays one name.
- Renaming or moving a location in Bambuddy bulk-renames matching spools in Spoolman, also in every location inside it
- The Storage tab works on the Spoolman inventory too: moving a spool there updates it in Spoolman
- The **Max. spools** value is stored in Bambuddy only

!!! note "Two location fields in Spoolman"
    Spoolman's `location` field holds the **physical storage** location you set in Bambuddy. Loading a spool into an AMS or taking it out doesn't change it. Older Bambuddy versions wrote the AMS slot there (e.g. `Workshop X1C - AMS A1`); those strings aren't offered as storage locations.

---

## :material-gauge: Home Assistant Sensors

Bind a Home Assistant temperature, humidity, or battery sensor to this
location to show live readings on the filament card and in the inventory
table, with configurable alert thresholds and notifications — see
[Sensors → Storage Location Sensors](sensors.md#storage-location-sensors)
for the full guide.

---

## :material-lightbulb: Tips

!!! tip "Start with your real shelves"
    Add the places you actually use — `Drybox 1`, `Office shelf`, `Garage drawer` — then assign spools as you inventory them.

!!! tip "Find spools fast"
    Use the location filter before a print session to see everything stored in one drybox or drawer.

!!! tip "Keep names short"
    Shorter names fit better on printed labels and filter chips.
