---
title: Projects
description: Group related prints into projects with progress tracking
---

# Projects

Group related prints into projects to track multi-part builds, gift sets, or any collection of related prints.

![Projects Page](../assets/projects.png){ .screenshot }

---

## :material-folder-multiple: What Are Projects?

Projects let you:

- **Group prints** - Organize related archives together
- **Track progress** - See completion status
- **Set targets** - Define how many items needed
- **Track quantities** - Count items per print for batch printing
- **Bill of materials** - Track sourced parts (screws, electronics)
- **Cost tracking** - Budget and expense tracking
- **Color code** - Visual identification
- **Add notes** - Document the project

### Use Cases

| Project | Description |
|---------|-------------|
| **Voron Build** | All parts for a Voron printer |
| **Gift Set** | Prints for a birthday gift |
| **Home Organizers** | Kitchen and bathroom organizers |
| **Prototypes** | Iterations of a design |
| **Commission** | Client order tracking |

---

## :material-plus-circle: Creating a Project

1. Go to the **Projects** page
2. Click **New Project**
3. Fill in the details:

| Field | Description |
|-------|-------------|
| **Name** | Project name (required) |
| **Description** | What the project is for |
| **Color** | Badge color for identification |
| **Target Plates** | Number of print jobs needed |
| **Target Parts** | Total number of parts/objects needed |
| **Copies per File** | How many times each printable file should be printed (enables per-file progress and the Complete Sets bar) |
| **Parent Project** | Nest this project under another one — see [Sub-Projects](#sub-projects) |

4. Click **Create**

!!! tip "Plates vs Parts"
    - **Plates** = Number of print jobs (each time you click print)
    - **Parts** = Total objects printed (can be multiple per plate)

    Example: A Voron build might need 25 plates to print 150 parts total.

---

## :material-folder-arrow-down: Adding Archives to Projects

### From Archive Card

1. Right-click an archive card
2. Select **Add to Project**
3. Choose the project
4. Archive is linked

### From Archive Details

1. Open an archive
2. Click the **Project** dropdown
3. Select a project
4. Changes save automatically

### Bulk Assignment

Assign multiple archives at once using the multi-select toolbar:

1. Click **Select** button (or Shift+click / Ctrl+click archives)
2. Select the archives you want to assign
3. Click the **Project** button in the bottom toolbar
4. Choose a project from the list
5. All selected archives are assigned instantly

!!! tip "Remove from Project"
    The same modal has a "Remove from project" option to unassign archives in bulk.

### Shared Projects, Your Own Prints

Projects are shared by everyone who can open them, but the archives and queue jobs in them stay their owners'. A project shows you the archives and queue jobs, and the timeline events, that you can see on the Archives and Queue pages: everyone's if you may see everyone's, otherwise your own, on the printers you can see. The same goes for the archive previews on the project cards and for the archives a BOM item or a File Manager folder is linked to: a link to an archive you cannot see reads as no link. You add, and remove, only the archives and jobs you could edit there. The project's progress and totals still count every print in it.

---

## :material-progress-check: Progress Tracking

Track how close you are to completing a project with separate progress for plates and parts:

### Dual Progress Bars

When you set both target plates and target parts, you'll see two progress bars:

```
Plates Progress
[████████░░░░░░░░░░░░] 40%
2 of 5 print jobs

Parts Progress
[████████░░░░░░░░░░░░] 40%
10 of 25 parts
```

### Progress States

| State | Description |
|:-----:|-------------|
| :material-circle-outline: | Not started (0%) |
| :material-circle-half-full: | In progress |
| :material-check-circle:{ style="color: #4caf50" } | Complete (100%) |

### Plates Progress

Tracks the number of print jobs completed:

- **Plates Target: 5** with **2 prints done** = **40%**
- Based on archive count (not quantities)

### Parts Progress

Tracks the total number of parts/objects printed:

- **Parts Target: 25** with **10 parts printed** = **40%**
- Sum of all archive quantities

### Per-File Progress & Complete Sets

For projects made of many distinct files that each need to be printed N times (e.g. 13 plates, 10 copies each), set the optional **Copies per File** target in the project dialog.

![Per-file print status on a project page](../assets/project-file-status.png){ .screenshot }

#### The file badge

Every printable file in the project's linked folders shows a badge with its counts, out of the target, and a bar:

| Count | Meaning |
|-------|---------|
| ⏱ | Jobs waiting in the **queue** |
| ▶ | Prints **running** now |
| ✗ (red) | Prints that gave no part: **failed** and **rejected** ones together |
| ✓ | **Completed** prints |

The counts come in the order of the filters above the list, with the completed count last, next to the target. The queued, printing and red counts only appear when they are not zero. The bar shows the completed part in full colour and the printing and queued part in a lighter shade, so you can see whether the jobs already launched will reach the target.

The colour of the badge tells what is happening to the file:

| Badge | Colour | Meaning |
|-------|--------|---------|
| ![Done](../assets/project-badge-done.png){ width="158" } | Green | Completed prints reached the target |
| ![Printing](../assets/project-badge-printing.png){ width="158" } | Blue | A print of the file is running, whatever else is queued |
| ![Queued](../assets/project-badge-queued.png){ width="158" } | Violet | Nothing running, but jobs wait in the queue |
| ![In progress](../assets/project-badge-in-progress.png){ width="158" } | Amber | Started, short of the target, and nothing running or queued |
| ![Not started](../assets/project-badge-not-started.png){ width="158" } | Gray | Nothing printed, printing or queued yet |
| ![Failed](../assets/project-badge-failed.png){ width="158" } | Gray with a red count | Every print so far failed or was rejected |

A file that reached its target stays green even while an extra copy prints. The completed count is not capped: a file printed five times for a target of four shows **5 / 4**.

Hover the badge to see every count on its own line: queued, printing, **failed** (failed, aborted, cancelled and stopped prints), **rejected** (prints that finished but that you marked as rejected) and completed.

Without a **Copies per File** target, printable files show the same counts in a neutral badge, with no bar and no colour:

![File badges on a project without a target](../assets/project-file-status-no-target.png){ .screenshot }

#### Filtering the file list

The buttons above the file list filter it by print status, each with the number of files it matches:

| Filter | Shows the files |
|--------|-----------------|
| **All** | Every file, printable or not |
| **Not started** | With nothing printed, printing, queued, failed or rejected |
| **Queued** | With at least one job waiting in the queue |
| **Printing** | With a print running |
| **Failed** | With at least one failed or rejected print |
| **Done** | Whose completed prints reached the target (or, without a target, printed at least once) |
| **Remaining** | Still short of the target once the printing and queued jobs are counted: the ones left to queue |

A file can match several filters, e.g. **Done** and **Printing** while an extra copy runs. **Remaining** is only offered when the project has a target. With a filter on, files that cannot be printed (`.stl`, `.step`, ...) are hidden.

![File list filtered to the files that remain to be queued](../assets/project-file-filter.png){ .screenshot }

#### Complete Sets

The progress card gains a **Complete Sets** bar: the *minimum* per-file completed count across all printable files, the number of finished assemblies you can ship right now. If 12 of 13 plates are at 3 copies but one is at 2, you have 2 complete sets.

When printing and queued jobs will complete more sets, the bar also shows a **planned** segment, with how many sets you'll have once they finish:

![Complete Sets bar with a planned segment](../assets/project-planned-sets.png){ .screenshot }

#### What counts

- **Completed** counts finished prints. A print you marked as rejected is counted as rejected instead, and a deleted archive counts for nothing.
- **Failed** counts prints that failed, were aborted, cancelled or stopped.
- **Printing** and **queued** count the jobs of the project in the print queue, and jobs of a file in a project-linked folder even if they were queued without the project. Each plate of a multi-plate file queued on its own is one print. You only see the jobs you can see in the project's queue.
- Prints started from the project page or queued from a project-linked File Manager folder are attributed to their file automatically.

The counts update when a print starts or ends and when a queued job is sent to a printer. While anything is queued or printing, the page also checks again every 30 seconds, so jobs added or removed on another page show up too.

### Auto-Detection from 3MF

When a print is archived, BamBuddy automatically detects how many parts/objects were on the plate:

- Reads `slice_info.config` from the 3MF file
- Counts non-skipped objects
- Sets the archive quantity automatically

!!! example "Auto-Detection Example"
    You print a plate with 4 copies of a bracket:

    - BamBuddy detects 4 objects in the 3MF
    - Archive quantity is set to 4 automatically
    - Project parts count increases by 4

### Manual Quantity Override

You can still manually adjust the quantity:

1. Open the archive in edit mode
2. Set **Items Printed** to the correct number
3. Project progress updates automatically

Set it to **0** when a print finished but nothing on the plate was usable - a jam
that the printer still reported as a success, for example. The job then counts as
producing no items towards the project.

### Updating Existing Archives

If you have existing archives with quantity=1, run the migration script:

```bash
# Preview changes
python scripts/update_archive_quantities.py --dry-run

# Apply changes
python scripts/update_archive_quantities.py
```

This re-parses all 3MF files to extract the correct object counts.

---

## :material-palette: Color Coding

Each project has a color-coded badge:

### Available Colors

- :material-circle:{ style="color: #f44336" } Red
- :material-circle:{ style="color: #ff9800" } Orange
- :material-circle:{ style="color: #ffeb3b" } Yellow
- :material-circle:{ style="color: #4caf50" } Green
- :material-circle:{ style="color: #2196f3" } Blue
- :material-circle:{ style="color: #9c27b0" } Purple
- :material-circle:{ style="color: #607d8b" } Gray

### Badge Display

Project badges appear on:

- Archive cards
- Archive list view
- Project overview

---

## :material-view-dashboard: Project Cards

Each project displays as a card with plates and parts stats:

```
┌────────────────────────────────────────┐
│  [Color] Voron Build          150/200  │
│                                parts   │
│  Building a Voron 2.4r2 printer       │
│                                        │
│  Plates [████████░░░░] 40%            │
│  20/50 print jobs                      │
│                                        │
│  Parts  [████████████░░░] 75%         │
│  150/200 parts                         │
│                                        │
│  📦 20 plates  🎯 150 parts            │
└────────────────────────────────────────┘
```

### Card Information

- **Color badge** - Visual identification
- **Name** - Project title
- **Progress badge** - Parts completed / target
- **Plates progress** - Print jobs completed
- **Parts progress** - Objects printed
- **Stats footer** - Quick view of plates and parts count
- **Sub-project count** - How many projects sit directly beneath this one
- **Part of ...** - Which project this one belongs to, when it is a sub-project

---

## :material-file-tree: Sub-Projects

A large build usually is not one flat list. Set a **Parent Project** on the
project dialog and it becomes a sub-project of that one; nesting goes as deep
as the work needs, so an assembly can sit under a section which sits under the
whole build.

### On the Projects Page

Sub-projects are not scattered through the grid. A project that has them takes
the full width of the row and its sub-projects are drawn inside it, indented
behind a rule in the project's own colour:

```
┌──────────────────────────────────────────────────────────┐
│  [Color] Voron Build                        🗂 2  150/200 │
│  Building a Voron 2.4r2 printer                          │
└──────────────────────────────────────────────────────────┘
   │  ▼ SUB-PROJECTS OF VORON BUILD  2
   │  ┌───────────────────────┐  ┌───────────────────────┐
   │  │ [Color] Frame         │  │ [Color] Toolhead      │
   │  └───────────────────────┘  └───────────────────────┘
```

The nesting repeats at every level, so a sub-project that has its own
sub-projects gets its own rule and its own group.

!!! note "When the status filter hides a parent"
    Filtering to **Active** can hide a completed parent while its sub-projects
    are still active. Those sub-projects stay on the page as ordinary cards and
    carry a **Part of ...** caption instead, so nothing disappears just because
    its parent did.

### Folding Sub-Projects Away

A deep hierarchy over a few hundred archives turns the page into one long
scroll, so every group can be shut:

- **One group** - click its **Sub-projects of ...** caption. The caption stays
  where it is with the chevron pointing right, so you can see what is folded
  and click it again to unfold.
- **The whole page** - the **Collapse** button next to the status filter tabs
  sets the default for every group and is remembered across reloads. Press it
  again to go back to everything expanded.

The number on the caption counts the sub-projects that are actually in that
group, which is not always the number on the parent card's badge: the badge
counts sub-projects in every status, so a parent with one active and one
archived sub-project shows **2** on its badge and **1** on its caption while
the **Active** filter is on.

!!! note "Folding one group is a passing choice"
    Shutting or opening a single group applies until you press **Collapse**,
    which resets every group to the new default. Only the **Collapse** setting
    itself is remembered across reloads.

### The Master Project View

Open a project that has sub-projects and it gains a second card covering the
whole tree:

- Print jobs and parts
- Print time
- Filament used
- Total cost (filament, energy, printer wear and BOM)
- Progress against every target in the tree added together

!!! important "Two sets of numbers, and they mean different things"
    The stats at the top of the page are still **this project's own prints**.
    The roll-up card below them is **this project plus everything nested under
    it**. A project with no sub-projects shows only the first set — there is
    nothing to add, so there is no second card.

Each sub-project listed on the page carries its own branch's totals, not just
its own prints. So a sub-project that is itself a parent reports what its whole
branch did, and the listed rows add up to the roll-up card minus the master's
own prints.

### Rules

- A project cannot be its own parent, and cannot be moved underneath one of its
  own sub-projects — that is a loop, not a hierarchy. The parent picker leaves
  those options out rather than letting you pick one and fail.
- Deleting a project in the middle of a tree lifts its sub-projects up to its
  own parent. Deleting a top-level project leaves its sub-projects as top-level
  projects. Nothing beneath a deleted project is deleted with it.
- Archives, queue items and BOM entries belong to the project they were assigned
  to. Nesting does not move them; it only decides what the roll-up adds together.

---

## :material-pencil: Editing Projects

1. Open the three-dot menu (:material-dots-vertical:) in the top-right corner of
   a project card and choose **Edit**. On a mouse the menu button appears when
   you hover the card; on a phone or tablet it is simply always there.
2. Modify any field
3. Click **Save**

**Delete** lives in the same menu.

### Editable Fields

- Name
- Description
- Color
- Target Plates (print jobs)
- Target Parts (objects)
- Parent Project

---

## :material-filter: Filtering by Project

Filter archives to show only those in a project:

1. Go to **Archives** page
2. Click the **Project** filter
3. Select a project
4. Only linked archives are shown

---

## :material-printer: Printing Files from a Project

If a project has one or more linked library folders, the project detail page lists the printable files from every folder inline — no need to detour through the File Manager to reprint.

### What Shows Up

Under each linked folder header you'll see a row per file with:

- A thumbnail (if one is available)
- The file name and a type badge (3MF, GCODE, STL, …)
- **Print** button — only on sliced files (`.gcode` and `.gcode.3mf`)

Files that can't be printed directly (`.stl`, `.step`, etc.) still appear in the list but without action buttons.

### Workflow

1. Open the project detail page
2. Find the file under the linked folder you want
3. Click **Print**
4. Pick your printer, plate, dispatch option, and print options
5. Start the print

### Auto-Linking

Prints triggered from the project detail page are automatically associated with the originating project. The resulting archive shows up under the project's archive list as soon as the print completes — no manual "Assign to project" step required.

!!! note "Prints Started from Elsewhere"
    If you print the same file from the File Manager, Archives page, or a link that wasn't launched from the project view, the archive is **not** auto-linked. Only prints launched from the project detail page get the implicit project association.

---

## :material-tag: Project Labels

Open **Label** from the project page header or the **⋮** menu on a project card. Use it to label a bag or box of finished parts. Scanning the QR code opens the project.

| Field | What to enter |
|---|---|
| **Quantity in the bag** | A whole number from 1 to 100,000. Leave it blank to omit the quantity. |
| **Note** | Up to 200 characters, such as *Order #1042* or *Bag 2 of 3*. |
| **Number of labels** | From 1 to 100 identical copies. |

Choose a label size, custom sheet or saved template. The live preview shows one label. On a sheet you can choose the first unused position. PDF, PNG, resolution and monochrome work as described in the [spool label picker](inventory.md#printable-labels).

With a [label printer](inventory.md#label-printer) set up, choose **IPP / CUPS** with the configured dimensions or **Roll (label printer tape)** for a Brother QL. Click **Print on label printer**. It works as for [spool labels](inventory.md#printing-on-a-label-printer): one label per copy, at most 4000 mm of tape in one print. Printing needs **Projects: update**, and the button is not shown without it.

### What can go on the label

| Line | Printed as |
|---|---|
| **Parent project** | The parent's name, above the project name (sub-projects only). |
| **Project name** | In bold. Long names and notes wrap as space allows and end with an ellipsis if shortened. |
| **Note** | The text you entered for this bag. |
| **Parts printed** | Completed parts for this project, e.g. `7/10` with a target or `7` without one. Rejected runs and deleted archives are excluded. |
| **Due date** | The calendar date entered for the project. |
| **Last printed** | The most recent completed, non-rejected run in a current project archive you can read, on a printer you can see. The date uses the Bambuddy server's time zone. |
| **Project colour** | A stripe down the left edge. Monochrome omits the stripe. |
| **QR code** | A link to the project page, using **External URL** from Settings when set. |
| **Quantity** | The count for this bag, e.g. `× 12`. |
| **Project ID** | The project number, e.g. `#42`, at the bottom right. |

By default the label includes the project name, note, due date, colour, QR code and quantity. Dates print as `2026-12-05`. Text scales down on short stock to fit the selected lines. The dialog remembers project and spool fields separately for each size. Both share label stock, monochrome and output settings.

**Projects: read** lets you download project labels and use saved templates. Printing them on a label printer needs **Projects: update**. Saving, editing or deleting a shared template requires **Inventory: update**.

!!! tip "Different bags on the same sheet"
    Send up to 500 labels to `POST /api/v1/projects/labels`. Supply a `template` and an `items` list in print order. Each item has a `project_id` and optional `quantity` and `note`. Repeat a project for several bags. The optional `starting_position` counts from 1 on the first sheet. PNG sheet exports allow up to 25 pages at 600 dpi, 50 at 300 dpi or 73 at 203 dpi.

    For example, to start two bags on the second label of an Avery 5160 sheet, send this body to the batch endpoint.

    ```json
    {
      "template": "avery_5160",
      "starting_position": 2,
      "items": [
        {"project_id": 42, "quantity": 12, "note": "Bag 1 of 2"},
        {"project_id": 42, "quantity": 6, "note": "Bag 2 of 2"}
      ]
    }
    ```

    For a single PNG preview, send `template`, `project_id` and any optional bag details directly to `POST /api/v1/projects/labels/preview`. Both endpoints accept `fields`, `monochrome` and a `layout` for a custom sheet, or `template: "roll"` with a `roll` (`tape`, `length_mm`) for label printer tape.

    To print on the label printer, send the batch body without `format`, `dpi` and `starting_position`, with 1 to 100 `items` and either `template: "roll"` with `roll` or `template: "ipp"` with `ipp_size`, to `POST /api/v1/projects/labels/print`. It needs `projects:update` and answers like the [spool label print](../reference/api.md#print-labels-on-a-label-printer).

---

## :material-delete: Deleting Projects

Deleting a project:

1. Click the **delete** icon on a project card
2. Confirm deletion

!!! note "Archives Preserved"
    Deleting a project does NOT delete the archives. They remain in your archive but are no longer linked to a project.

---

## :material-export: Import & Export

Share projects between Bambuddy instances or backup your project data.

### Exporting a Single Project (ZIP)

Export a complete project bundle including all files from linked library folders:

1. Open the project detail page
2. Click the **Export** button
3. A ZIP file is downloaded containing:
   - `project.json` - Project settings, BOM items, and folder metadata
   - `files/` - All files from linked library folders

The export carries the linked folders and files you can open in the File Manager: everything with **library:read_all**, your own files in the folders you see with **library:read_own**, and no folders or files without library access.

!!! tip "Complete Bundles"
    ZIP export includes the actual 3MF/gcode files from linked folders, making it easy to share complete project bundles.

### Exporting All Projects (JSON)

Export all projects as metadata only (no files):

1. Go to the **Projects** page
2. Click the **Export** button in the header
3. A JSON file is downloaded with all project metadata

!!! info "Metadata Only"
    Bulk export is JSON format without files. Use single-project ZIP export if you need the files.

### Importing Projects

Import projects from ZIP or JSON files:

1. Go to the **Projects** page
2. Click the **Import** button
3. Select a `.zip` or `.json` file

**ZIP Import:**

- Creates the project with all settings
- Creates linked library folders
- Extracts and stores all files from the ZIP
- Files are available in File Manager

**JSON Import:**

- Creates the project with all settings
- Creates empty linked folders (names only)
- Supports single project or batch import (array of projects)

**Existing folders:** a folder of the same name at the top of the library is linked to the imported project only if you have **library:update_all**, the permission that links folders by hand. Otherwise the import creates a new folder of that name.

!!! example "Use Cases"
    - **Share project templates** - Export a project setup for others to use
    - **Migrate instances** - Move projects between Bambuddy servers
    - **Backup projects** - Archive important project bundles with all files
    - **Collaborate** - Share complete project bundles with team members

---

## :material-archive-arrow-up: Project Archives View

Click a project card to see all its archives:

![Project Detail View](../assets/project-detail-1.png){ .screenshot }

- Grid view of all linked prints
- Same filtering and sorting as main Archives
- Quick access to add more prints

---

## :material-clipboard-list: Bill of Materials

Track non-printed parts needed for your project (screws, electronics, hardware):

### Adding BOM Items

1. Open a project
2. Scroll to **Bill of Materials**
3. Click **Add Item**
4. Fill in the details:

| Field | Description |
|-------|-------------|
| **Name** | Part name (e.g., "M3x8 SHCS") |
| **Quantity** | How many needed |
| **Unit Price** | Cost per item |
| **Sourcing URL** | Where to buy |
| **Remarks** | Additional notes |

### Tracking Acquisition

- Check the box when a part is acquired
- Progress bar shows acquired/total items
- Use **Hide done** to focus on remaining items

---

## :material-currency-usd: Cost Tracking

Track project expenses:

### Cost Categories

- **Parts cost** - Sum of BOM item prices
- **Additional costs** - Manual entries for other expenses
- **Printer wear** - Wear of the project's prints on printers that have a [wear cost per printing hour](statistics.md#printer-wear-cost). Counts toward the total cost and the budget

### Currency

Uses your configured currency from Settings → General.

---

## :material-lightbulb: Project Ideas

!!! tip "Multi-Part Prints"
    Create a project for complex models that print in multiple pieces. Track which parts are done.

!!! tip "Gift Planning"
    Start a project before a birthday or holiday. Add prints as you complete them.

!!! tip "Printer Builds"
    Building a Voron, Trident, or other kit? Track every printed part.

!!! tip "Iterative Design"
    Group prototypes of the same design to see your progression.

!!! tip "Client Orders"
    Track prints for commission work or client requests.
