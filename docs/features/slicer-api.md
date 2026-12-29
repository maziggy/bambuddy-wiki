---
title: Server-Side Slicing
description: Slice STL/3MF files without a desktop slicer using the optional slicer-api sidecar
---

# Server-Side Slicing (Slicer API)

Bambuddy can slice STL and 3MF files server-side using OrcaSlicer or Bambu Studio running headlessly inside Docker. The **Slice** button in File Manager, Archives, and the MakerWorld page dispatches a background job that produces a ready-to-print `.gcode.3mf` in the same folder &mdash; no desktop slicer install required.

This is **opt-in**, and it changes what the **Slice** action *does* rather than whether it is there. Without the sidecar, Slice hands the file to your locally-installed slicer over the URI scheme, exactly as the **Open in Slicer** button always has. With the sidecar on, the same action opens Bambuddy's own slice modal instead and the work happens on the server. The icon tells you which you will get: a cog for server-side slicing, an external-link arrow for the desktop handoff.

---

## :material-information: When to use it

- You run Bambuddy on a headless box (NAS, mini-PC, RPi 5) and want one-click slicing without bouncing through a desktop machine.
- You want re-slice on existing archives (e.g. swap filament, change layer height) and have the result land back in Bambuddy automatically.
- You downloaded a model sliced for one printer (a MakerWorld import, a 3MF from a friend) and want to re-slice it for a **different** printer model &mdash; just pick the target printer in the slice modal.
- You want a "Print" button on MakerWorld imports that goes straight to the printer instead of opening Bambu Studio.

If you only slice from Bambu Studio / OrcaSlicer on your workstation and use Bambuddy as a print log, you don't need this.

---

## :material-cpu-64-bit: Platform requirements

Both sidecar images are published as **pre-built `linux/amd64` images** on GHCR and Docker Hub. No local build is required — `docker compose up -d` pulls the image and starts the service.

| Sidecar             | linux/amd64 | linux/arm64 (RPi 4 / 5, Apple Silicon Linux, ARM cloud VMs) |
|---------------------|:--------------:|:--------------------------------------------------------------:|
| `orca-slicer-api` (default profile) | yes &mdash; pre-built image | experimental &mdash; via amd64 emulation, see notes below |
| `bambu-studio-api` (`--profile bambu`) | yes &mdash; pre-built image | experimental &mdash; via amd64 emulation, see notes below |

Bambu Studio itself is x86_64-only on every platform (Linux, Windows, macOS Intel/Rosetta) and there is currently no public indication BambuLab plans to ship native ARM64 builds. OrcaSlicer's community ARM64 AppImage extraction fails under QEMU build emulation, and even when it works the OrcaSlicer CLI has known bugs blocking most Bambu-authored 3MFs (see [OrcaSlicer mid-2026 CLI breakage](#orcaslicer-mid-2026-cli-breakage)).

**The option that runs at full speed: run the sidecar on a separate x86_64 host** (mini-PC, NAS, old laptop, x86_64 cloud VM) and point Bambuddy at it via the **Sidecar URL** field. The sidecar does not need to run on the same machine as Bambuddy, and this stays the recommendation wherever a second machine is available.

If that is not an option, the amd64 sidecar images can be run on the ARM64 host itself under emulation. This is experimental: expect a **3 to 6 times slowdown** depending on model complexity, and that figure was measured on an RK3588 board, which is at the fast end of ARM hardware — a typical ARM NAS will be slower still. Treat it as a stopgap until native ARM64 images ship, not as a replacement for the x86_64 host above. Additional setup to enable emulation is required and described below. **These steps are only required for ARM64 hosts.**
Once this setup is completed, check the [relevant quick start section](#quick-start-differences-for-arm64-hosts) for the next steps.

### Additional requirements for linux/arm64 hosts (experimental)

The commands below will install two new components:

- `qemu-user-static` &mdash; QEMU user-mode emulation binaries
- `binfmt-support` &mdash; kernel support for running foreign binaries

Similar commands are available for distributions not listed here, but the package names may differ.
The installation requires root privileges (prefix commands with `sudo` if necessary).

| Distribution | Command |
|-------------------------|---------|
| Ubuntu/Debian           | `apt-get update` and `apt-get install qemu-user-static binfmt-support` |
| Fedora / RHEL / CentOS  | `dnf install qemu-user-static qemu-user-binfmt` |

A reboot may be required after installing the packages on some systems.

On appliance NAS platforms (Synology DSM, QNAP Container Station) there is usually no package manager to do this with. Docker can register the handlers itself instead, which works anywhere Docker runs:

```bash
docker run --privileged --rm tonistiigi/binfmt --install amd64
```

This does not survive a reboot on every platform, so if the sidecars come back with `exec format error` after restarting the host, run it again.

Whichever route you took, confirm it worked before going further:

```bash
docker run --rm --platform linux/amd64 alpine uname -m
```

That must print `x86_64`. If it prints `exec format error` or fails to start, emulation is not registered and the sidecars will not start either.

### Additional requirements for Apple Silicon hosts

Docker Desktop for Mac runs amd64 images out of the box, so no extra setup is normally required. It does that through either Rosetta or its bundled QEMU depending on your settings — both work for the sidecars, and Rosetta is the faster of the two.

Troubleshooting:

- Ensure Docker Desktop is up to date and running
- Ensure that the "Use Rosetta for x86/amd64 emulation on Apple Silicon" option is enabled in Docker Desktop settings
- Run the verification command above &mdash; it must print `x86_64`

Linux running natively on Apple Silicon (Asahi and similar) is not Docker Desktop; follow the linux/arm64 instructions above instead.

---

## :material-rocket-launch: Quick start

The sidecar lives in the optional `slicer-api/` folder of the Bambuddy repo. It is a self-contained Docker Compose stack that pulls pre-built images from GHCR:

```bash
cd slicer-api/
cp .env.example .env       # adjust ports if you like

# OrcaSlicer only (default profile):
docker compose up -d
curl http://localhost:3003/health

# Both slicers:
docker compose --profile bambu up -d
curl http://localhost:3001/health   # bambu-studio-api
curl http://localhost:3003/health   # orca-slicer-api
```

First start pulls pre-built images from GHCR (~110 MB OrcaSlicer, ~220 MB Bambu Studio). No local build, no git in the BuildKit worker &mdash; works on **QNAP Container Station, Synology DSM**, and any other Docker environment without git pre-installed.

On an ARM64 host, set up emulation first and add one line to `.env` before running the commands above &mdash; see [Quick start differences for ARM64 hosts](#quick-start-differences-for-arm64-hosts) at the end of this section.

!!! info "Sidecar image channel"
    The Compose file defaults to `SIDECAR_TAG=latest` (current stable). To pin to a specific version, set `SIDECAR_TAG=bambuddy-X.Y.Z` in `.env` &mdash; each Bambuddy stable release publishes a matching sidecar image tag (e.g. `bambuddy-0.2.5`).

Then in Bambuddy:

1. **Settings &rarr; Workflow &rarr; Slicer & Pipelines &rarr; Slicer**
2. Pick your **Preferred Slicer** (OrcaSlicer or Bambu Studio) &mdash; this drives the API sidecar.
3. Toggle **Use Slicer API** on
4. Paste the **Sidecar URL** for the chosen slicer (defaults to `http://localhost:3003` for OrcaSlicer, `http://localhost:3001` for Bambu Studio)

The Slice action on file cards now opens Bambuddy's slice modal instead of handing the file to your desktop slicer. See [File Manager &rarr; Slice a file](file-manager.md#slice-a-file) for what the action looks like in each mode.

!!! info "Pairing the API slicer with a different desktop slicer"
    The **Open in Slicer** dropdown right below **Preferred Slicer** controls only the desktop URI handoff (the button that hands a file off to your locally-installed slicer GUI). It defaults to **Same as API slicer** &mdash; pick **Bambu Studio** or **OrcaSlicer** there if you want them to differ. Common case: slice via the Bambu Studio sidecar (more reliable on Bambu-authored 3MFs) while keeping your local "Open in Slicer" button on OrcaSlicer.

### Quick start differences for ARM64 hosts

Only the Compose commands change; the Bambuddy settings above are the same. ARM64 needs the `docker-compose.arm64.yml` override, which pins both sidecars to the amd64 images so they run under the emulation registered in [Platform requirements](#additional-requirements-for-linuxarm64-hosts-experimental). Put it in `.env` rather than on the command line, so every later `docker compose` command keeps it:

```bash
cd slicer-api/
cp .env.example .env       # adjust ports if you like

# Make every later `docker compose` command use the ARM64 override:
echo 'COMPOSE_FILE=docker-compose.yml:docker-compose.arm64.yml' >> .env

# OrcaSlicer only (default profile):
docker compose up -d
curl http://localhost:3003/health

# Both slicers:
docker compose --profile bambu up -d
curl http://localhost:3001/health   # bambu-studio-api
curl http://localhost:3003/health   # orca-slicer-api
```

With that line in `.env`, every other instruction on this page works unchanged &mdash; the **Updating** section further down included. The alternative is to name both files on every single command (`docker compose -f docker-compose.yml -f docker-compose.arm64.yml ...`); the first bare `docker compose pull` or `up -d` after that silently drops the override, and the containers fail to start.

---

## :material-numeric-3-circle: Ports

| Service          | Default host port | Notes                                                                                       |
|------------------|------------------:|---------------------------------------------------------------------------------------------|
| `orca-slicer-api`  | **3003**          | Bambuddy's [virtual-printer](virtual-printer.md) feature reserves 3000 and 3002             |
| `bambu-studio-api` | **3001**          | First free port in that range                                                              |

Override with `ORCA_API_PORT` / `BAMBU_API_PORT` in `slicer-api/.env`.

!!! warning "Port conflicts with virtual printers"
    Don't change `ORCA_API_PORT` to 3000 or 3002. Those ports are owned by Bambuddy's virtual-printer listener and changing the slicer-api port to either will cause `address already in use` at startup.

---

## :material-tune: Sidecar settings

Set these in `slicer-api/.env` and re-run `docker compose up -d`.

| Variable | Default | What it does |
|----------|--------:|--------------|
| `SIDECAR_TAG` | `latest` | Image channel &mdash; `latest`, `daily`, or `bambuddy-X.Y.Z` to pin |
| `ORCA_API_PORT` | `3003` | Host port for the OrcaSlicer sidecar |
| `BAMBU_API_PORT` | `3001` | Host port for the Bambu Studio sidecar |
| `SIDECAR_BIND` | *(all interfaces)* | Address the ports are published on. The sidecars have no login, so anyone who can reach the ports can use them. Set `127.0.0.1` when Bambuddy runs on the same host with `network_mode: host` (its default compose file). Leave it unset when Bambuddy runs in bridge mode or on another host |
| `MAX_MODEL_UPLOAD_MB` | `512` | Largest model accepted for a slice. Raise it for very large multi-colour projects &mdash; see [the upload-limit entry](#file-too-large-the-model-exceeds-the-sidecars-upload-limit) |

---

## :material-cog: How it works

The Slice flow runs server-side in the background:

```
Click Slice
    │
    ▼
Bambuddy enqueues a job and returns 202 + job_id
    │
    ├─► Modal closes immediately
    ├─► Toast tracker polls /api/v1/slice-jobs/{job_id}
    │
    ▼
Background task forwards source file + presets to the sidecar
    │   (plus any designer settings you chose to keep, patched onto the process preset)
    │
    ├─► Sidecar runs `OrcaSlicer-Soft --slice 1 --load-settings ... --load-filaments ... --outputdir ...`
    │
    ▼
Resulting .gcode.3mf saved to Bambuddy library / archives
    │
    ▼
Toast: "Sliced …" with Add to queue + library/archives list refreshes automatically
```

**Add to queue** on that toast opens the normal print dialog for the new file (see [From a Finished Slice](print-queue.md#from-a-finished-slice)); it works for slice-all too, which produces one multi-plate file.

Jobs survive the lifetime of the Bambuddy process (kept in-memory for 30 minutes after completion). Restart Bambuddy and in-flight jobs are lost.

---

## :material-account-cog: Picking presets

Slice opens a modal with **Printer**, **Process**, and one or more **Filament** dropdowns &mdash; populated from your imported [Local Profiles](local-profiles.md), [Cloud Profiles](cloud-profiles.md), and the slicer-bundled standard tier. The **Filament** rows render dynamically based on the picked plate's actual AMS slot usage:

- **Single-color plate** &rarr; one filament dropdown.
- **Multi-color plate** &rarr; one dropdown per AMS slot the print uses, each labeled `Filament N (PLA)`.

Every filament row carries a **colour control** to the right of its dropdown &mdash; a swatch and its hex value, styled like the dropdown itself. Click it to set the colour that slot prints in.

Pre-pick is automatic and tries to match what the file was prepared with:

- **Printer** and **Process** default to the preset names embedded in the source 3MF's `project_settings.config` (what Bambu Studio / OrcaSlicer recorded when the project was saved), as long as those presets exist in one of your tiers. Files with no embedded slicer config &mdash; an STL, a plain model 3MF &mdash; fall back to a preset compatible with the selected printer. Among presets that are equally valid for that printer, the one nearest a **0.2&nbsp;mm layer height** wins &mdash; `0.20mm Standard` where it exists, the closest thing to it otherwise. Without that rule the list's alphabetical order decided it, and Bambu's naming puts the finest, slowest height first. When the file was prepared for another printer, its process does not fit the selected one; the same process for the selected printer is picked instead (`0.16mm High Quality @BBL X1C` becomes `0.16mm High Quality @BBL H3C`), or, if that printer names its presets differently, the one nearest the file's layer height.
- Each **Filament** dropdown auto-selects against your imported / cloud / standard presets by `(filament_type, filament_colour)` match, biased toward presets compatible with the selected printer. **Material is a hard filter, not a preference**: a preset that states a different material than the plate asks for is never auto-picked while any alternative exists, so a PLA plate does not draw a PETG profile because the colour happened to line up. A preset that states *no* material stays eligible &mdash; unknown is not the same as wrong.

You can override any pick before slicing.

### Finding a profile in a long list

Each dropdown is split into sections &mdash; **Imported**, **Orca Cloud**, **Bambu Cloud**, **Standard** &mdash; and every section is listed in the same order as the slicer's bundled profiles: Bambu, then Generic, then other brands, alphabetical within each, and in a filament list all real filaments before the support materials (Support, PVA, BVOH, HIPS). Names compare without regard to case and read numbers by value, decimals included, so `0.08mm` comes before `0.2mm` and `PA6` before `PA12`.

**Bambu Cloud** lists your own cloud profiles and Bambu's stock ones. While you're signed in, a stock cloud profile that the sidecar also bundles appears once, under **Bambu Cloud**: the cloud copy is Bambu's current profile, while **Standard** is your preferred slicer's own bundle (with OrcaSlicer preferred, Orca's re-authored `@BBL` profiles). Bambuddy drops the **Standard** copy when it builds the preset list, so the automatic pick and **Only loaded spools** see one copy, and a pipeline or AMS slot saved with the **Standard** copy uses the cloud one, from the Slice dialog and from **Run with pipeline** alike. The one exception is a run started with an API key without the cloud scope: no one can fetch the cloud copy for it, so it keeps the stored **Standard** copy. Signed out, nothing is hidden.

Every dropdown carries a :material-magnify: **search** button next to its label. It opens a box that narrows that dropdown as you type: a profile stays when every word you type appears somewhere in its name, in any order, so `meta sunlu x1` finds *SUNLU PLA Meta @Bambu Lab X1 Carbon 0.4 nozzle*. Open the dropdown to see the matches: the closed dropdown keeps showing the selected profile. The section headings stay, and the profile currently selected is always listed, even when it doesn't match. The search also looks through the profiles held back behind **Show all** (other printers, spools that aren't loaded), which show up under their own heading. If nothing matches, the box says so. Press ++escape++ or click the button again to close the box and see the whole list.

Sorting and search only change what the dropdown shows. The automatic pick still works through the lists in [tier order](#tier-priority).

### Filament colour

Neither Bambu Studio nor OrcaSlicer stores a colour on a *filament preset* &mdash; colour is a property of the project, which their GUIs set from the plate, not of "Generic PLA Silk". So when Bambuddy hands the slicer a preset by name there is no colour attached to it, and the slicer falls back to its own built-in default, Bambu green (`#00AE42`).

That default used to end up in every internal-slicer result: a green plate thumbnail whatever filament you picked, `filament_colour = #00AE42` in the G-code 3MF, and a **Color mismatch** warning in the Print dialog against the AMS slot the job had just been correctly mapped to.

The swatch on each filament row is where the colour now comes from. It is pre-filled with:

1. The colour that slot was **designed** with, read from the source 3MF's own `project_settings.config`. A project file saved by Bambu Studio, OrcaSlicer or downloaded from MakerWorld carries one per slot.
2. The preset's own `default_filament_colour`, for imported OrcaSlicer profiles that define one. (Bambu's bundled profiles do not &mdash; none of them.)
3. Bambu green, for a source that has no colour anywhere: an **STL**, or a mesh-only 3MF exported from CAD. These are the cases where the swatch is the *only* place a colour can come from, which is why it is offered on single-filament sources too.

Click anywhere on the control to change it. Setting it to the colour you actually have loaded is what clears the Print dialog's colour mismatch, and it drives the plate thumbnail the slicer renders.

!!! note "Where to look on an STL"
    An STL has one filament row, labelled simply **Filament**. The colour control is at the right-hand end of that row, beside the dropdown, reading `#00AE42` &mdash; the slicer's own green. That is not a placeholder: it is exactly the colour the file would be sliced with if you changed nothing.

!!! tip "Slicing for a spool that isn't the designer's choice"
    The pre-fill preserves the model author's intent, which is the right default for a multi-colour print. If you are printing someone's two-tone model in the two colours *you* own, set both swatches before slicing &mdash; the mapping in the Print dialog then matches on the first try instead of asking you to confirm a mismatch.

[Slicer Pipelines](slicer-pipelines.md) have no swatch of their own; a pipeline slice picks up the source file's designed colours, or the preset's default, through the same chain.

### Profiles filtered by the selected printer

The **Process** and **Filament** dropdowns are filtered by the printer you pick. With a printer selected, presets that belong to a *different* Bambu model are left out of the list, and the label says how many &mdash; *"3 hidden"* &mdash; next to a **Show all** link that brings them back for that dropdown only. **Show fewer** collapses them again. Compatibility comes from a preset's own `compatible_printers` list &mdash; imported profiles, Orca Cloud profiles, and the sidecar's bundled profiles all carry one &mdash; falling back to the `@BBL <model>` suffix in its name for presets that don't. The nozzle size is compared too, so a 0.6-nozzle process doesn't appear for a 0.4-nozzle printer.

!!! note "Why the declared list matters more than the name"

    Several Bambu printers have no preset named after them anywhere in the bundle. All ten of the **P1S**'s process presets are named `@BBL X1C` and name the P1S only in `compatible_printers`; the **X1**, **X1E** and **H2D Pro** are in the same position. Reading the printer out of a preset's *name* alone therefore concludes a P1S has no usable process at all. Bambuddy reads the declared list from the sidecar's bundled listing, which needs a **sidecar image from v1.2.6 or later** &mdash; an older one doesn't report it, and Bambuddy falls back to the name.

Three things are never hidden:

- **A preset with no detectable printer** &mdash; a custom or renamed profile &mdash; stays in the main list. Absence of evidence isn't evidence of incompatibility, and hiding these would make your own imported profiles disappear.
- **Whatever is currently selected.** If you deliberately pick a preset from another printer and then collapse the list, it stays visible and selected rather than being silently dropped.
- **Everything, when the filter would leave nothing.** If no preset at all reads as compatible with the selected printer, the dropdown shows the full unfiltered list rather than an empty one. A visible preset for the wrong printer can be changed; an empty dropdown gives you nothing to act on.

Switching the printer re-filters both dropdowns immediately and re-picks any selection the change left incompatible. [Re-slicing for a different printer](#re-slicing-for-a-different-printer) is fully supported, so the filter is a default view rather than a restriction &mdash; **Show all** is always one click away.

### Only online printers and loaded spools

When you slice away from the printer, the useful choices are the spools that are already in it. Two checkboxes above the **Printer profile** dropdown narrow the lists to that. Both are off until you turn them on, and your browser remembers them.

- **Only printers that are online** &mdash; the **Printer profile** dropdown lists the models that are connected right now, at every nozzle size. If the profile Bambuddy picked for you is for a model that isn't online, it moves to one that is: the file's own printer when that model is online, otherwise the 0.4&nbsp;mm profile of an online model. A printer you picked yourself stays.
- **Only spools that are loaded** &mdash; each **Filament profile** dropdown lists the profiles of the spools loaded in the online printers of the selected model. The automatic pick for each slot is made from those spools. A profile you picked yourself stays.

Profiles the checkboxes hold back sit behind the same **Show all** link, in a **Not online** or **Not loaded** group. Bambuddy never filters down to an empty list. A printer profile whose model it can't read from the name, such as a renamed custom printer, always stays. When no printer is online, or no loaded spool matches a profile for the selected printer, the dialog says so and shows the full lists.

Each filament row also has a **Pick** button. It opens a **Loaded spools** screen with one section per online printer of the selected model:

- Each AMS is shown as its four slots, empty ones included, so it matches the unit.
- AMS-HT units follow, then an external spool when one is in the holder.
- Clicking a spool sets that row's profile and its colour, so the preview matches the spool.
- A spool with no profile for the selected printer is shown greyed out and can't be picked.

How a spool finds its profile, strongest first:

1. **The profile set for the slot in Bambuddy**, the one shown on the printer card, when the slot hasn't been changed since and the profile is for the selected printer.
2. **The same profile for the selected printer.** A profile set for an X1C finds the H2D copy with the same name when you slice for an H2D.
3. **A spool set up from the slicer or the printer's screen.** Its brand text is used, so a Bambu "PLA Basic" spool finds **Bambu PLA Basic**, and a spool with no brand finds **Generic &lt;material&gt;**.

A profile that states a different material from the spool is never matched. Spools are matched by their profile, not by material alone, so a loaded PLA doesn't bring in every PLA profile.

Which printers you see here follows [printer access](authentication.md#printer-access), and the checkboxes only appear for users who may see printer status.

### Adding a filament

**Add filament**, below the filament rows, adds a slot the file doesn't have, with its own profile, colour and **Pick** button like any other row. Use it, for example, to print a single-filament PETG model with a PLA support interface without opening a desktop slicer first. It works for 3MF, STL and STEP files, up to 16 filaments, and is hidden with [Slice as designed](#slice-as-designed-keep-the-files-embedded-settings).

To print with an added slot, pick it under **Process settings**, as the **Support/raft base** or **Support/raft interface** filament, or in a filament picker on the **Multimaterial** page; the process preset can set these too. In a 3MF, an added slot that nothing prints with is left out of the slice, and its row says it won't be included. A slot below one that is used stays, so slot numbers don't shift. An STL or STEP file keeps every slot. On an H2D or X2D an added slot gets a **Nozzle** choice like the file's own slots.

Only the last added slot can be removed, and not while a process setting prints with it: change that setting first.

When slicing, Bambuddy adds the new slots to the 3MF's project settings, since the slicer crashes when it is given more filament profiles than the project has. The slicer then works out the purge volumes from the slot colours, as Bambu Studio and OrcaSlicer do when you add a filament there. [Pipelines](slicer-pipelines.md) keep added slots, but not the dialog's process settings. To reuse a setup such as a PLA interface on a PETG print, save a process preset that sets the interface filament and use it in the pipeline.

### Mixed colours (P3C/H3C)

A Bambu Studio project with [mixed colours](print-queue.md) slices in Bambuddy too, from the library or an archive, sliced or not, with the **Bambu Studio** sidecar ([#3919](https://github.com/maziggy/bambuddy/issues/3919)). The filament rows are the project's physical filaments only; its mixed colours are listed under them as in the print dialog, and print from those rows.

- **Tune** opens a mixed colour's shares for this slice: a slider for two filaments, a field per filament for three or more (the last one takes the rest), or the start and end of a gradient. Every share stays at 1% or more. The new colour shows next to the old one, worked out the way Bambu Studio works it out. Use it to tone down a colour that printed too strong, without going back to Bambu Studio
- Change a filament's colour in its row and every mixed colour made from it changes with it, as in Bambu Studio
- The changes go into the copy that is sliced. The library file or archive keeps its own mix, and closing the dialog or picking another plate drops them. [Pipelines](slicer-pipelines.md) don't keep them
- With **mixed-colour sublayers** off, a gradient prints as alternating 50/50 layers. The dialog says so above the mixes when a plate prints a gradient, and **Turn it on** switches the setting on for this slice. The setting is **Mixed-color sublayer** under Multimaterial › Advanced in the process settings: a project's own value starts ticked, because the slicer keeps it anyway, and unticking it slices with the preset's value. With sublayers on and a variable layer height in the project, it repeats Bambu Studio's warning that print quality may suffer
- **Add filament** puts the new filament after the project's physical ones, and the mixed colours move up one slot, as in Bambu Studio. The slicer's own remap renumbers every object, part and painted area, which needs a Bambu Studio sidecar from the same release as this change; an older one is refused with a message
- OrcaSlicer has no mixed colours: with OrcaSlicer picked in Settings, the dialog says so and won't slice the project
- With **Use the file's built-in settings**, the slice uses the project's own filaments and settings: a colour picked in a row doesn't change the mixed colours, **Tune** still works, and there is no **Turn it on**, since the project's own sublayer value applies

### Re-slicing for a different printer

The **Printer** dropdown defaults to the printer the source 3MF was prepared for, but is not constrained to it. A 3MF sliced for an X1C can be re-sliced for an H2D (or any other model), and vice versa &mdash; pick the target printer and slice as normal. The slicer regenerates the G-code from scratch using the target printer's bed size, kinematics, nozzle count, and start/end G-code; only the model geometry and paint/colour assignments carry over from the source file.

This makes [MakerWorld](makerworld.md) imports work regardless of which printer the model's creator used.

#### Cross-class re-slice (single-nozzle ↔ H2D)

Re-slicing between a single-nozzle printer (X1C, P1S, A1, P2S, …) and a dual-nozzle printer (H2D / H2D Pro) used to fail with cryptic slicer errors &mdash; *"G-code in unprintable area of multi-extruder printers"* when objects fell into the H2D's per-nozzle dead zones, or a hard slicer crash on multi-color projects. Bambuddy now detects the class change and auto-enables the slicer's **arrange** pass so objects laid out for the source bed are repositioned safely on the target. No extra setting; just pick the new printer and slice. (You can also request that pass yourself on any slice &mdash; see [Auto-orient and auto-arrange](#auto-orient-and-auto-arrange).)

One related behaviour comes along for the ride:

- **The re-sliced archive's card shows a sensible cover image.** With `--arrange` on, the slicer doesn't always regenerate the per-plate preview; Bambuddy falls back to the source archive's `plate_N.png` (a render of what the same plate looked like on the source printer) so the card shows the model rather than a blank slot or MakerWorld marketing art.

#### Filament slots your plate doesn't use

In a multi-plate project each plate usually paints with only some of the project's filament slots. The slice dialog labels the others **"— not used by this plate"** and greys out their dropdowns &mdash; but the slicer still wants a profile for every slot, and it validates all of them.

So before slicing a single plate, Bambuddy replaces every unused slot's profile with the one from the plate's **first used slot**. That keeps the slot count (and the file's per-slot references) intact while making the loaded set both materially homogeneous and scoped to the target printer, so neither validator fires on a slot the G-code never touches:

- *"the temperature difference of the filaments used is too large"* &mdash; an ABS default sitting next to the PLA the plate actually prints with.
- *"filament preset (slot N) is not compatible with printer …"* &mdash; a profile saved for another printer (e.g. an `@Bambu Lab H2D` filament baked into the source file) sitting in a slot your plate ignores.

A slot the slice prints supports or a region with counts as used, even when no object on the plate is painted with it: the **Support/raft base** and **Support/raft interface** filaments while supports are on, and the wall, surface and infill filaments of the **Multimaterial** page. These are read from the settings the slice really runs with, so a slot you pick in the dialog's **Process settings** is kept and its dropdown opens, and a slot you set back to **Default**, or supports you switch off, no longer count ([#3736](https://github.com/maziggy/bambuddy/issues/3736)). On a dual-nozzle printer the same slots decide which filaments are planned onto the second nozzle.

This applies to every single-plate slice, not just cross-class re-slices. Slicing **all plates** skips it: across the whole project every defined slot is used by some plate, so each one's profile is honoured as picked. With [One file per plate](#one-file-per-plate) each plate is sliced on its own, so it applies again, plate by plate.

A slot the slice requests beyond the file's own, from [Add filament](#adding-a-filament), a pipeline or the API, is left out when nothing prints with it. Slots below one that is used stay, so slot numbers don't shift; an STL or STEP file keeps every slot.

### Multi-colour slices on dual-nozzle printers

By default the slicer CLI puts every filament of a multi-colour job on one nozzle, so an H2D or X2D swaps filament at every colour change while the other nozzle stays cold. Bambuddy checks the spools loaded on the second nozzle, and if one of them is the same material and colour as one of the job's filaments, that filament is sliced on the second nozzle. On one two-colour plate this took the print from 2h29m to 1h54m.

The spools are read from the printers you may use. An archive re-slice, or a pipeline aimed at one printer, reads only that printer; any other slice reads every printer of that model you may use.

Material and colour both have to match, so set the [colour swatch](#filament-colour) to the spool you have loaded. A clear spool does not match black, and a support filament only matches a support spool. Nothing changes for single-colour jobs, single-nozzle printers, the H2C, when none of the job's filaments is loaded on the second nozzle, or when you use [the file's built-in settings](#slice-as-designed-keep-the-files-embedded-settings). If the slicer refuses the map (the second nozzle cannot reach the whole bed), the slice is retried once without it, unless the map put a filament on the [nozzle of the right size](#two-nozzle-sizes-on-a-dual-nozzle-printer).

A project saved by Bambu Studio 2.x also gets the map in its plate settings, which Bambu Studio reads before the command line. A plate you already mapped by hand in Bambu Studio (Manual) keeps your map.

The map is saved into the sliced file. If you print that file later with other spools loaded, or you have more than one printer of the same model and the map came from a spool that is only loaded on another one, dispatch waits for that filament instead of printing the wrong colours.

The slice endpoints also accept an optional `filament_map`, one extruder per entry in `filament_presets`: 1 (left), 2 (right), or 0 to let Bambuddy pick that filament's side (for example `[1, 2]` or `[0, 2]`). A side you send as 1 or 2 is used as given; all 0 is the same as no map. The map needs a sidecar image that supports it; an older one ignores it and slices as before.

### Two nozzle sizes on a dual-nozzle printer

An H2D or X2D can carry two nozzle sizes, say 0.2 mm on the left and 0.4 mm on the right. Unless it is told otherwise, Bambu Studio prints every filament from the left nozzle and OrcaSlicer spreads them over both, so a slice with `Bambu Lab H2D 0.4 nozzle` used to come out as G-code for a 0.4 mm nozzle printed through the 0.2 mm one ([#3814](https://github.com/maziggy/bambuddy/issues/3814)).

Bambuddy now reads the nozzle sizes of the printer the slice is for: the target printer when there is one (an archive re-slice, a pipeline aimed at one printer), otherwise every online printer of that model you may use. A filament that would print on a nozzle of another size than the printer profile's is moved to the other side when that one has the right size, and when only one side has the right size, every filament is sent for that side, also when it is the left one ([#4054](https://github.com/maziggy/bambuddy/issues/4054)). This applies to single-colour slices too, and to a plate mapped by hand in Bambu Studio: only the filaments on a nozzle of the wrong size move, the rest of that map stays. When neither nozzle has the profile's size, nothing moves, and the start check below stops the print. When several printers of the model call for different sides (one has 0.2 mm on the left, another on the right), nothing moves either: no one file suits both, and a job queued for **Any H2D** goes to the printer whose nozzles fit it. A printer with the profile's size on both sides suits either side and doesn't count here.

When the sizes leave the side open (both nozzles 0.4 mm, say), a plate that prints **one filament** goes to the nozzle that has that filament loaded, matched on material and colour, on every printer the slice reads. Without that it stayed on the slicer's default, the left nozzle, and with the AMS feeding the right one the job waited for filament on the left. A plate a designer mapped by hand to a side without the filament moves the same way. A filament loaded on both sides, on neither, or on different sides of different printers keeps the left nozzle, and a side you pick yourself is never moved. Plates with several filaments are spread by the loaded spools as described above. This includes the H2C: a one-filament plate whose filament is loaded only on the rack side (right) is sliced for that side, and the rack hotend is picked when the print is sent. Plates with several filaments are not spread on the H2C.

The Slice modal shows a **Nozzle** choice under each filament on an H2D or X2D:

- **Auto** (the default) leaves it to Bambuddy. When the nozzle sizes decide the side, it shows it, for example `Auto: Right · 0.4 mm`; otherwise it reads just **Auto**, and Bambuddy keeps the side it plans from the loaded spools.
- **Left** or **Right** prints that filament from that nozzle. A side you pick also replaces a map saved by hand in a Bambu Studio project.

The sizes come from the same printers the slice reads: an archive's own printer for a re-slice, otherwise the online printers of the model. The modal warns when a filament's side has a nozzle of another size than the printer profile's on one of them, for example `Left: Farm H2D has a 0.2 mm nozzle there, the printer profile is for 0.4 mm.` Nothing is shown on the H2C, which fetches the nozzle each part needs from its rack. [Pipelines](slicer-pipelines.md) keep the choice.

Printing checks each nozzle too: a sliced file that prints from a nozzle of another size than it was sliced for there is stopped before the upload, and a job queued for **Any H2D** only goes to a printer whose nozzles fit the sides the file prints from. See [Nozzle Size](print-queue.md#nozzle-size).

### Nozzle flow (Standard or High Flow)

Most Bambu printers take a Standard or a High Flow nozzle, and the P2S and H2 series an E3D High Flow nozzle too; the A1, A1 Mini and A2L come with one kind only. The slicer has to know which one is fitted: a file sliced for the other kind prints with the wrong speeds, and the printer warns at the start that the nozzle setting does not match the slicing file.

The Slice modal shows a **Nozzle flow** choice below the printer profile, with one choice per nozzle on an H2D. It is preset from the first online printer of that model, by name, that reports its nozzle flow at the profile's nozzle size, and says which printer that was. H2-series printers and the P2S report it; an X1 or P1 does not, so pick the flow yourself there. Change it if you slice for a printer that is offline or has another nozzle fitted.

A slice that does not name a flow (a pipeline run, or an API call) reads it the same way, from the target printer when there is one, and slices for Standard when no printer reports it. Only the nozzles the slice prints from need the profile's size: on an H2D with 0.2 mm on the left and 0.4 mm on the right, a 0.4 mm slice on the right takes the right nozzle's flow, and the left one keeps its own. [The file's built-in settings](#slice-as-designed-keep-the-files-embedded-settings) keep the flow the file was saved with. The H2C changes nozzles during a print, so its rack nozzle is read as the whole rack: when every nozzle of the profile's size, on the carriage and in the dock, has the same flow, that is the flow; when they mix Standard and High Flow, pick it yourself. Its fixed left nozzle is read like any other.

The H3C holds a rack of hotends that each take their own filament, and TPU 2.85 mm prints only on the TPU hotend. With Bambu Studio as the slicer, Bambuddy reads every hotend's type and size from the printer and slices for that rack, as Bambu Studio does, so the TPU lands on the TPU hotend ([#3987](https://github.com/maziggy/bambuddy/issues/3987)). The rack then decides the nozzle flow, and the flow picked in the Slice dialog is not used. The P3C is read the same way. This needs the printer online and a sidecar image that supports it; otherwise the slice is for a single Standard hotend, and the printer refuses a TPU 2.85 mm file.

The slice endpoints also accept an optional `nozzle_volume_type`, one entry per nozzle of the printer profile, `Standard`, `High Flow` or `E3D High Flow` (for example `["High Flow"]`, or `["High Flow", "Standard"]` for the left and right nozzle of an H2D). The flow needs a sidecar image that supports it; an older one ignores it and slices for Standard. E3D High Flow needs a newer sidecar image again ([#4152](https://github.com/maziggy/bambuddy/issues/4152)): with an older one the slice fails with *"The slicer sidecar is too old for E3D High Flow nozzles"*. Update the sidecar image, or pick another flow in the Slice dialog.

A file whose flow does not match the printer's nozzle is not started: see [Nozzle Size](print-queue.md#nozzle-size).

### Slice as designed (keep the file's embedded settings)

Normally the slice applies your picked **Printer / Process / Filament** presets, which *override* whatever the file's author baked into its embedded `project_settings.config`. That's what makes [re-slicing for a different printer](#re-slicing-for-a-different-printer) work &mdash; but it also means a [MakerWorld](makerworld.md) model set up for, say, five walls comes out at your process preset's default instead.

When the source 3MF carries embedded settings **and** the printer you've picked matches the printer the file was designed for, the modal shows a **Use the file's built-in settings** checkbox. Tick it and Bambuddy slices with no preset override, so the designer's own wall count, infill, filament and other process settings drive the result:

- **All four preset dropdowns grey out** &mdash; printer, process, filament and bed type. They're bypassed on this path, so they're locked to make that obvious (and so changing the printer can't silently pull you off the design and hide the checkbox).
- **Filament comes from the file too**, not your AMS picks. If the file's filaments don't match what's loaded, map them on the printer or leave the checkbox off and pick your own.
- **It's offered only when your printer matches the design's target model.** Honouring embedded settings for a *different* model would place the object on the wrong bed &mdash; that's exactly the case the preset path is for &mdash; so the checkbox simply isn't shown when the printer differs.

!!! note "All-or-nothing &mdash; for a merge, see below"
    "Use the file's built-in settings" gives you the designer's complete profile or yours, never a blend, and it is only offered when your printer matches the design's target. To keep *some* of the author's settings while slicing for **your** printer with **your** filament, use [Settings the file's designer changed](#settings-the-files-designer-changed) instead.

### Process settings

Below the preset pickers, **Process settings** opens the full print-parameter tree &mdash; the same pages, groups and ordering Bambu Studio and OrcaSlicer show under Print Settings, because the structure, labels, tooltips, bounds and defaults are all extracted from the slicer's own sources rather than hand-picked.

Every field starts from what your picked process preset actually sets &mdash; Bambuddy asks the sidecar to flatten the preset's inheritance chain, so the values shown are the ones the slice will really use. If the sidecar is offline or too old to answer, the panel falls back to the slicer's built-in defaults and says which of those it is at the top. An older sidecar is the common case &mdash; the sidecar image is pulled as `latest` independently of your Bambuddy version, so a current Bambuddy can be talking to a sidecar that predates this feature. Pull a newer sidecar image and the real values appear.

Use it to adjust the preset you picked for one slice: bump the wall count, drop the infill, switch on supports, change a speed. Anything you don't touch stays exactly as the preset defines it, so a slice with an untouched panel is identical to one from before the panel existed.

On a reasonably wide screen the dialog splits into two columns &mdash; presets, filaments, bed type and layout passes on the left, the settings panel open in a column of its own on the right. On a narrow screen or a phone it stays a single column and the panel folds away behind its heading, so it doesn't bury the preset pickers.

- **Simple / Advanced / Expert** mirrors the slicer's own visibility tiers. Simple shows the settings most prints need; Expert shows everything.
- **Search** looks across every page at once, matching parameter names, labels and tooltip text.
- **Changed settings are marked** with a dot, and the header shows how many differ from the preset. Each row has a revert arrow, and the header has a **Reset** that clears the lot.
- **Filament pickers show your actual filaments.** Options that choose which filament prints a feature &mdash; support base and interface, and the per-region pickers on the Multimaterial page &mdash; list the filaments selected on the left by name and slot, instead of asking for a slot number. "Default" keeps the slicer's own behaviour of using whatever filament the region already uses.
- **Greyed-out settings** are ones the slicer itself disables in your current configuration &mdash; infill options with infill at 0%, ironing options with ironing off. Bambuddy evaluates the slicer's own enable rules, so the panel greys out the same fields the desktop app does. Where a rule can't be evaluated with certainty the setting stays editable rather than being hidden.

#### Notes

- **Your settings win.** They are applied after the source file's support configuration and after any [designer's settings](#settings-the-files-designer-changed) you carried, so an explicit choice here is never overridden.
- **A 3MF that wants supports can keep them.** Bambu's shipped process presets all have supports off, because that is a decision per print rather than per quality level. So when a 3MF's own settings switch supports on, that choice &mdash; along with its support and interface filament slots, and tree versus normal &mdash; can be carried onto the preset you picked, and a file exported with PVA in the interface slot still slices that way. Tick **Enable support** where it is marked *from file*, or use **Use the file's built-in settings** above the panel. The carry only ever switches supports **on**: a file that has them off leaves your preset's own support settings alone, so a preset that deliberately enables them is not overruled by a download that does not use them. Where a file records no deviations for you to tick at all &mdash; an OrcaSlicer export, for instance &mdash; its support configuration is carried without asking, as it always was. Either way an explicit choice in this panel wins, and the slice log names any setting that was carried.
- **Settings are per slice.** They are not saved to a preset or a [pipeline](#tier-priority); pick a different file and the panel starts from the preset defaults again.
- **Mutually exclusive with "Slice as designed".** That path sends no process preset for these to patch, so the panel greys out while it is on &mdash; still visible, but nothing in it applies.
#### Settings the file's designer changed

A 3MF published by someone else often carries deliberate deviations from the stock preset &mdash; 5 walls, 100% infill, a 0.1mm first layer. BambuStudio records exactly which keys those are inside the file, so Bambuddy can carry them onto the preset you picked instead of losing them to a re-slice.

They appear **in this panel, against the options they belong to**, each marked *from file* with a tick box for whether to use it.

**Nothing is ticked for you.** These ticks follow the **Use the file's built-in settings** checkbox above them: with it off, no setting comes out of the file unless you ask for it by name; with it on, the file drives the whole slice and every one of them shows ticked. A line at the top of the panel says how many settings the file changed and offers to take them in one click. Two groups it leaves for you to decide individually:

- Settings tuned to the designer's machine &mdash; speeds, accelerations, prime-tower geometry &mdash; marked *designer's printer*, because they can be plain wrong or out of range on yours.
- **Layer height** and **first layer height**, marked *overrides preset*. These are what the process preset you picked *is*: carrying a file's 0.2mm onto a preset you chose for its 0.08mm would slice at 0.2mm while the dropdown still read 0.08mm. Their tooltip shows the file's value next to your preset's, so ticking one is a deliberate choice.

Typing your own value into any option always wins over the file's.

Settings the file changed that this panel has no entry for are listed by name under **Other settings from this file** &mdash; they still apply, so they are shown rather than quietly dropped.

Only the process slot is carried here; your filament picks are honoured as chosen. What the file changed on its filaments is offered under [Filament settings](#filament-settings) instead. The whole thing is hidden on the "Slice as designed" path, which uses the file's embedded settings wholesale instead.

- **Parameter names and descriptions are in English**, even when the rest of Bambuddy is not. They come verbatim from the slicer's source, and there are several hundred of them; translating them is a separate job from translating Bambuddy's own interface.

### Filament settings

The settings button on each filament row, next to **Pick**, sets a few values of that filament for one slice, without making a filament preset of your own. It is for a filament no preset describes &mdash; a TPU that wants 260 &deg;C, a flow ratio of 0.58, no retraction and 3.2 mm&sup3;/s &mdash; sliced for a printer the file wasn't made for ([#3878](https://github.com/maziggy/bambuddy/issues/3878)).

Every filament the plate prints with has the button, an [added filament](#adding-a-filament) included. It opens the slot's settings right under its row, and closes them again. A number on the button shows how many values the slot changes, also while it is closed, and a red **!** a value that holds up **Slice**. The settings have five fields:

| Field | Unit | Range |
|---|---|---|
| **Nozzle temperature** | &deg;C | 165 to 360, whole degrees |
| **Nozzle temperature, first layer** | &deg;C | 165 to 360, whole degrees |
| **Flow ratio** | | more than 0, up to 2 |
| **Retraction length** | mm | 0 to 20 (0 is no retraction) |
| **Max volumetric speed** | mm&sup3;/s | more than 0, up to 200 |

The temperature limits are Bambu Studio's own: its slicer refuses a whole slice with a nozzle temperature outside them.

- **An empty field keeps the preset's value.** Only the fields you fill in are sent, so a slice with nothing set here is the same as one from before this section existed.
- **A value out of range is shown on its field**, and **Slice** waits until it is fixed or cleared.
- **A typed value applies to every nozzle type.** A filament preset for a dual-nozzle printer keeps a value per nozzle type (Standard, High Flow, TPU High Flow); the one you type replaces all of them.
- **A value from the file keeps its nozzle type.** A dual-nozzle project can hold a different value per nozzle type, such as 240 &deg;C for Standard and 260 &deg;C for High Flow. Carried from the file, each goes to the same nozzle type in the profile you picked; a nozzle type the file has no value for gets the file's first one. The field shows the first. A bundled preset, which Bambuddy sends by name without its nozzle types, gets the file's first value for all of them.
- **The file's own filament settings are offered.** When the source 3MF's filament in that slot changed any of these five from its preset, each such field is marked *from file* with a tick box, and **Use the file's filament settings** ticks them all. Only the settings the file's filament changed are offered, and only for its own slot. One the file leaves to the printer profile (`nil`), or sets outside the range above, is not offered. Nothing is ticked for you: like the designer's speeds and temperatures under [Settings the file's designer changed](#settings-the-files-designer-changed), they were tuned for the printer the file was made for.
- **Your value wins.** The file's ticked values are written into the slot's filament profile after the preset, and a value you type after both. Empty a field with the file's value ticked and the file's value is used again; the field shows it greyed.
- **Kept when Bambu Studio opens the result.** For a stock filament preset, the sliced 3MF lists the settings as changed from it, as it does for process settings.
- **Per slice, like process settings.** They are not saved to a preset or a pipeline. Picking another plate, or switching **Slice all plates** on or off, gives a new slot list and clears them; adding or removing a filament keeps the other slots' values.
- **Mutually exclusive with "Slice as designed"**, which loads no filament profiles. The fields grey out while it is on.

From the API, the two parts travel as they do for process settings, on `POST /library/files/{id}/slice` or `POST /archives/{id}/slice`, one entry per slot in the order of `filament_presets`:

- `design_filament_setting_keys` names the settings to carry from the file, for example `[[], ["nozzle_temperature", "filament_flow_ratio"]]`. Like `design_overrides`, only keys are sent: Bambuddy reads the values from the file, and applies a key only where the file changed it for that slot. A slot the file does not have carries nothing.
- `filament_setting_overrides` holds your own values, for example `[{}, {"nozzle_temperature": 260, "filament_flow_ratio": 0.58}]`, and wins over the file's. The keys are `nozzle_temperature`, `nozzle_temperature_initial_layer`, `filament_flow_ratio`, `filament_retraction_length` and `filament_max_volumetric_speed`. As with `process_overrides`, any other key, a value out of range, or a map past the last filament is left out with a warning in the log, and the slice runs with the rest. The dialog checks the ranges itself and holds **Slice** until a value fits.

The plates endpoints return what the file's filaments changed as `design_filament_setting_overrides`, one map per slot.

### Auto-orient and auto-arrange

Two checkboxes below the bed-type dropdown run the same layout passes as Bambu Studio's **Auto orient** and **Auto arrange** buttons, before the slice starts:

- **Auto-orient objects** turns each object onto the side that prints best. The slicer scores candidate rotations on overhang area, contour and unprintability, then rotates the object onto the winner. Typically the payoff is fewer supports and a shorter print &mdash; a test part here came out 8% faster with nothing else changed.
- **Auto-arrange on the plate** lays the objects out so they no longer overlap. This is the fix for a plate whose parts were dropped in on top of each other, and for a source file whose coordinates land off the edge of a smaller target bed.

Both are **off by default and set per slice** &mdash; they are not saved to your presets or [pipelines](#tier-priority). Both rewrite placement the file came with, so an author who laid a model flat on purpose keeps that unless you ask otherwise.

A few things worth knowing:

- **They also apply on the "Slice as designed" path.** Unlike the preset dropdowns and bed type, these act on the geometry rather than the print config, so they stay available whichever settings drive the slice.
- **Auto-arrange is project-wide in the slicer.** Combined with **Slice all plates** that would collapse every plate's objects onto a single bed, so Bambuddy slices each plate separately and merges the results &mdash; see the ["Slice all plates" toggle](#slice-all-plates-toggle) below. Auto-orient has no such problem: it rotates objects where they stand and never moves one between plates.
- **Cross-class re-slices arrange regardless.** [That case](#cross-class-re-slice-single-nozzle-h2d) needs the arrange pass to avoid the H2D's dead zones, so leaving the box unticked doesn't switch it off there.
- **Several STLs on one plate.** The sidecar takes one model per slice; to slice separate STLs (or copies of one) together, [combine them into one 3MF](file-manager.md#combine-stls-onto-one-plate-2999) first. The slice modal then opens with auto-arrange already ticked.

### Rotate and move single objects

Below the two checkboxes, the collapsed **Orientation & placement** row lets you turn or move single objects for this slice, as in a desktop slicer. Expand it to load the 3D preview, pick an object in the view or in the object list, and choose **Rotate** or **Move**:

- **Rotate** with the handles in the view, or type exact X, Y and Z angles in degrees. The **&minus;90&deg;** and **+90&deg;** buttons turn the object a quarter at a time.
- **Move** drags the object across the plate, or takes exact X and Y offsets in millimetres. The height can't be changed, so an object never sinks into the bed or floats above it.

**Reset object** undoes one object's changes, **Reset all changes** undoes all of them. The row shows how many objects you edited, and the edits stay when you collapse it.

- **Every copy is its own object**, also copies of one mesh in a 3MF and copies of an STL [combined onto one plate](file-manager.md#combine-stls-onto-one-plate-2999). A multipart object turns as one piece.
- **The edits are for this slice only.** The library file or archive is never changed. They work with your presets and with [Slice as designed](#slice-as-designed-keep-the-files-embedded-settings), and **Slice all plates** includes every plate's edits.
- **Each checkbox locks its own controls.** With **Auto-orient objects** on, the rotation controls are locked; with **Auto-arrange on the plate** on, the move controls are. Your edits stay and come back when you untick the box. A [cross-class re-slice](#cross-class-re-slice-single-nozzle-h2d) arranges anyway, so moves don't apply there either. Nor do they with [copies of the plate](#copies-of-a-plate), which the slicer lays out.
- **An archive needs its un-sliced source.** An archive that only has the sliced file can't be edited here; Auto-orient and Auto-arrange still work for it.
- **A sliced 3MF can't be edited.** If the 3MF already contains G-code, edit its original model instead.

With the row open, ticking Auto-orient or Auto-arrange shows what the slicer will make of the plate. The preview comes from your slicer sidecar, so it is the real result, not a guess, and it updates when you change the plate, the presets or your edits. If the sidecar fails, the dialog says so.

#### Checks before slicing

With Auto-arrange off, Bambuddy checks the edited objects before anything goes to the slicer:

- An edited object must stay inside the selected printer's bed.
- It must not overlap another object. The check compares outlines as boxes, so it is a little stricter than the real shapes; touching edges is fine.
- Objects you didn't edit are left alone. A layout the file already had stays allowed, even where Bambu Studio packed objects closer than their boxes, as long as an edit doesn't push them further into each other.

If the check refuses, move the object or tick **Auto-arrange**, which skips these checks. An object larger than the bed needs turning, scaling down or a larger printer. The check takes the bed size from the printer profile, or from the file with Slice as designed, and never guesses one. A project too large to check (more than 2,000 objects, or millions of vertices around the edited ones) needs splitting or Auto-arrange. The slicer still runs its own checks afterwards.

#### From the API

The slice endpoints, `POST /library/files/{id}/slice` and `POST /archives/{id}/slice`, take an optional `object_rotations` list:

```json
{
  "object_rotations": [
    { "instance_index": 0, "x": 0, "y": 90, "z": 0 },
    { "instance_index": 1, "x": 15, "y": 0, "z": 45, "translate_x_mm": 10, "translate_y_mm": -4 }
  ]
}
```

`instance_index` is the zero-based position in the 3MF's `<build>` list, not the object id; an STL has one instance, `0`. Angles are in degrees, in printer space, applied X, then Y, then Z, on top of the file's orientation. `translate_x_mm` and `translate_y_mm` move the object from where it is in the file. Fields you leave out stay unchanged. `auto_orient` ignores the angles and `auto_arrange` the moves.

The previews are `POST /library/files/{id}/geometry-preview` and `POST /archives/{id}/geometry-preview`. They take the same body and permissions as the slice endpoints and return the sliced 3MF. Nothing is saved: no file, archive or slice job. Identical requests made at the same time share one slicer run, marked `X-Geometry-Preview-Cache: hit`.

### Copies of a plate

For a 3MF, a **Copies of the plate** field below the two checkboxes prints the plate that many times on one bed &mdash; ten sets of a part without opening the project in a desktop slicer to clone and arrange it.

- **Each copy is another instance of the same object.** Bambuddy repeats every object on the plate in the file it sends to the slicer, so the painting, the modifier and negative parts and the per-object settings come with every copy. Your library file is not changed.
- **The slicer lays the copies out.** Auto-arrange is on for such a slice whatever the checkbox said, and the box shows as ticked while there is more than one copy.
- **Rotations apply to every copy, moves to none.** A turn made in [Orientation & placement](#rotate-and-move-single-objects) is made on each copy. The move controls are locked while there is more than one copy, and the 3D preview there shows the plate's own objects, without the copies.
- **Copies always need the arrange.** On a [cross-class re-slice](#cross-class-re-slice-single-nozzle-h2d) too, copies the slicer cannot arrange fail the slice rather than being sliced where they are, on top of each other.
- **Only the plate you picked is repeated** on a multi-plate project. The field is switched off while **Slice all plates** is ticked.
- **When the copies do not all fit** the slicer refuses to arrange them, and the slice fails with *"The slicer could not arrange N copies on the plate: they may not all fit. Try fewer copies."* The slicer arranges with its own spacing, so a plate its designer packed tight by hand may not take even a second copy.
- **Limits:** 1 to 100 copies, and at most 400 objects on the plate with the copies counted (40 copies of a 10-object plate).
- **STL files** have no copies field here: [combine them into one 3MF](file-manager.md#combine-stls-onto-one-plate-2999), which takes a copies count per model.

Through the API it is the `copies` field of `POST /library/files/{id}/slice` and `POST /archives/{id}/slice`. A request with `plate=0` is refused. An STL, or more than 400 objects with the copies, is accepted and the slice job then fails saying so. `object_rotations` name the plate's own objects and apply to every copy; their moves are ignored.

### Plate picker

For multi-plate 3MFs the modal shows a plate picker first; pick the plate you want to slice, then the preset dropdowns appear for that plate's filament needs.

### "Slice all plates" toggle

Multi-plate projects &mdash; parted statues, multi-part kits, calibration stacks &mdash; get a **Slice all N plates** checkbox in the action bar. With it on:

- Filament dropdowns expand to the *union* of every plate's slot needs (a slot a plate-2 part paints with but plate 1 doesn't is now selectable; without the toggle the modal only showed the picked plate's slots).
- The action button label flips to "Slice all N plates".
- The slicer produces a **single `.gcode.3mf`** with every plate's G-code inside (one Bambuddy archive, all plates), unless [One file per plate](#one-file-per-plate) is ticked.
- Whenever the arrange pass is on &mdash; because you ticked [auto-arrange](#auto-orient-and-auto-arrange), or because this is a cross-class re-slice &mdash; Bambuddy loops per plate behind the scenes (the slicer's `--arrange` is project-wide and would otherwise consolidate every plate's objects onto one bed) and merges the per-plate outputs into one multi-plate 3MF locally. The progress toast shows "Plate 2 of 5 &mdash; Generating G-code (47%)" through the loop. Wall-clock cost is roughly N × the per-plate slice time.

The toggle is hidden on STL / single-plate sources where it'd be meaningless.

#### One file per plate

With **Slice all N plates** on, a second checkbox, **One file per plate**, appears under it ([#2818](https://github.com/maziggy/bambuddy/issues/2818)). Ticked, the plates are sliced one after another and each is saved as its own `.gcode.3mf` instead of one file holding them all:

- The files are named after the source and the plate, e.g. `Project - plate 2.gcode.3mf`, and each holds only that plate's G-code, so each can be queued or printed on its own. A plate that has a name in the project gets it after its number, e.g. `Project - plate 1 - Left rail.gcode.3mf` ([#4146](https://github.com/maziggy/bambuddy/issues/4146)). The number stays first, so the files sort in plate order. A character a file name can't hold, such as `/`, is replaced with `-`.
- From a library file they go to the library, next to the source; from an archive each becomes its own archive, named after the source archive and the plate (`Project - plate 2 (re-sliced)`).
- A plate with nothing on it is skipped, so the files keep the source's plate numbers.
- The action button reads "Slice N plates as separate files". While it runs, the progress toast names the plate ("Plate 2 of 3"), and the finished toast says how many files were made. It has no **Add to queue** button then; queue the files from the library or the archives.
- A failed plate stops the run. The error names the plate ("Plate 2 of 3 failed: ...") and says how many earlier plates were saved; those files are complete and stay.
- A source with a single plate, and a slice of one chosen plate, make one file as before.

Over the API it is `"one_file_per_plate": true` next to `"plate": 0` in the slice request; the finished job's result lists the files in `library_file_ids` (or `archive_ids` for an archive).

### How Bambuddy knows the per-plate filament list

| Source              | When                                       | Speed            |
|---------------------|--------------------------------------------|------------------|
| `slice_info.config` | The 3MF was already sliced by Bambu Studio | Instant          |
| Preview-slice       | Unsliced project file                      | 3&ndash;30 s first time, instant on repeat |
| Painted-face data   | Sidecar unreachable (fallback)             | Instant          |

For unsliced project files Bambuddy runs a fast **preview-slice** via the sidecar to discover the canonical filament list (the slicer's own logic determines which painted regions the print actually uses). Results are cached per `(file, plate)` keyed on file content, so opening the modal a second time on the same plate is instant. If the sidecar can't be reached, Bambuddy falls back to scanning the painted-face quadtree data with a noise threshold &mdash; less precise but better than zero filaments.

For 3MF inputs that already carry embedded settings (e.g. exports from Bambu Studio or OrcaSlicer), Bambuddy still applies your selected presets &mdash; but if the sidecar's CLI rejects that combination (see the OrcaSlicer caveat in [Troubleshooting](#orcaslicer-mid-2026-cli-breakage)), it retries using the 3MF's *embedded* settings instead. It does that only when the file was made for the printer you picked: embedded settings for another printer would produce G-code for that printer, so for any other target, or when either printer is unknown, the slice fails with the slicer's error. When the retry runs, the result is flagged with `used_embedded_settings: true` in the job state so you can tell which path won &mdash; this is the same flag set when you deliberately choose [Slice as designed](#slice-as-designed-keep-the-files-embedded-settings).

### Tier priority

Inside the SliceModal, dropdown sections are ordered **Imported &rarr; Orca Cloud &rarr; Bambu Cloud &rarr; Standard**, with auto-pick respecting the same priority when no metadata-aware match is found. Imported profiles win over cloud because they ship with parsed type / colour metadata, while cloud entries are listed by name only (Bambu Cloud rate-limits per-preset content fetches at the scale most users have). When a preset name appears in multiple tiers, Bambuddy backfills the cloud entry's metadata from the imported entry so cross-listed profiles still get auto-picked correctly. A bundled profile is left out of **Standard** when Bambu's stock cloud list has the same name, for auto-pick as well as the dropdowns, so it is picked and shown from **Bambu Cloud** (see [Finding a profile in a long list](#finding-a-profile-in-a-long-list)). The standard tier is the slicer sidecar's stock bundled profiles &mdash; the unconditional fallback if nothing else resolves.

The standard tier carries full metadata of its own. A bundled preset states its material and its compatible printers on an *ancestor* rather than on the preset itself &mdash; `Bambu ABS @BBL A1` inherits `Bambu ABS @base`, which inherits `fdm_filament_abs`, and only the last of those says `ABS` &mdash; so the sidecar resolves both through the inheritance chain before listing them. A profile whose parent can't be found is listed with no material rather than dropped, and stays eligible for auto-pick.

The standard tier lists every preset the slicer itself offers for a Bambu printer:

- **Third-party filaments for Bambu printers**, such as *COEX PLA @BBL X1C* or *SUNLU PLA Matte @BBL X1C*. The slicer keeps these in per-brand folders.
- **OrcaSlicer's filament library** (OrcaSlicer sidecar only): filaments such as *Elegoo PLA @System* that suit any printer. As in OrcaSlicer, one is offered on every Bambu printer except those where a filament made for that printer replaces it, so *Generic PLA @System* doesn't show on an X1 Carbon, which has *Generic PLA @BBL X1C*. Bambu Studio has no such library.

The order of the list matters: when several presets fit a plate equally well, the automatic pick takes the first. Within the slicer's own presets, and again within the library, real filaments come before support materials, then Bambu Lab, then Generic, then other brands, alphabetical within each. A PLA plate therefore gets *Bambu PLA Basic* rather than a brand that merely sorts earlier, and a PA plate gets *Generic PA* rather than *Bambu Support For PA/PET*. The library comes after all of the slicer's own presets. **Colour is never among the resolved fields**: no bundled profile carries one at any depth, because colour belongs to the project rather than to the preset &mdash; see [Filament colour](#filament-colour).

---

## :material-package-variant-closed-remove: Slicer Bundles (removed in 0.2.4.7)

Bundle import as a managed unit &mdash; the old **Settings &rarr; Slicer &rarr; Slicer Bundles** panel that let you upload a `.bbscfg` and pick its printer + process + filament triplet from a single dropdown &mdash; was removed in 0.2.5. The panel itself was left in place as a notice for one release cycle and is now gone from Settings entirely.

**Why:** Bambu Studio's `.bbscfg` export strips the system process and filament presets it relies on, so an imported bundle left users without working process presets and slicing silently fell back to the 3MF's embedded settings on STL inputs. Bundle mode also hid the standard tier behind a constrained dropdown.

**Use these instead:**

- **Individual preset imports** &mdash; the same `.bbscfg` / `.bbsflmt` / `.orca_filament` / `.zip` / `.json` files still import their contained presets through [Local Profiles](local-profiles.md) (each preset lands in its own slot and is picked through the normal Printer / Process / Filament dropdowns)
- **[Orca Cloud Profiles](orca-cloud-profiles.md)** &mdash; sync OrcaSlicer's cloud-synced triplets directly
- **[Cloud Profiles](cloud-profiles.md)** &mdash; Bambu Cloud presets, when you have the account

Slice-time lookup order is **Imported &rarr; Orca Cloud &rarr; Bambu Cloud &rarr; Standard** (see [Tier priority](#tier-priority) above), unchanged across cloud and standard paths.

---

## :material-folder-arrow-right-outline: Where slice results land

| Source kind   | Destination                                                                              |
|---------------|------------------------------------------------------------------------------------------|
| Library file  | New `.gcode.3mf` in the **same folder** as the source                                    |
| Archive       | New archive with the printer/project metadata copied from the source, name suffixed `(re-sliced)` |
| MakerWorld    | After import, behaves like a Library file slice                                          |

Sliced output is always exported as `.gcode.3mf` (not plain `.gcode`) so File Manager can pull the embedded thumbnail. The badge shows `GCODE` (blue), and the displayed filename matches the source's print name when set.

---

## :material-bug: Troubleshooting

### "Failed to slice the model"
The sidecar wraps the CLI's stderr but doesn't surface it on the API by default. Re-run inside the container to see the underlying error:

```bash
docker exec orca-slicer-api /app/squashfs-root/AppRun --slice 1 \
    --load-settings "/path/to/printer.json;/path/to/preset.json" \
    --load-filaments /path/to/filament.json \
    --allow-newer-file --outputdir /tmp/out /path/to/model.3mf
```

### `/health` reports `version: "unknown"`
Cosmetic. The bundled binary works fine; the wrapper just couldn't parse the version string from the slicer's `--help` output. Bambu Studio uses a different `--help` format than OrcaSlicer (which is what the wrapper was originally tuned for).

The same wrapper bug also reports the `checks` field as `orcaslicer` for *both* sidecars (including `bambu-studio-api`). Both are cosmetic and don't indicate the wrong image &mdash; use the steps in the next section to confirm freshness.

### "input preset file invalid" / CLI returns `-5` when slicing via a Cloud preset
Some Bambu Cloud and Orca Cloud filament presets ship with `type` set to "printer" / "print" and a routinely-empty `from` field; the Bambu Studio CLI's `--load-settings` parser rejects both as invalid. From 0.2.5, Bambuddy normalises both fields per slot before sending the payload to the sidecar &mdash; `type` is forced to match the slot (filament / process / printer) and `from` is pinned to `"system"`. Pull the current Bambuddy image to pick up the fix; no sidecar action required.

### A big model fails partway through slicing
From 1.2.6 a slice is only abandoned when the slicer goes **quiet**, not when it
takes a long time. Bambuddy polls the sidecar for progress once a second, so a
heavy model that keeps reporting is left alone however long it needs; the clock
only runs while nothing is being reported.

**Slicer stall timeout** under **Settings > Workflow > Slicer & Pipelines > Slicer** sets how long
that silence may last, defaulting to 15 minutes. Raise it if you slice models
that go quiet for long stretches between progress updates.

If a slice does time out, the message says so and points at this setting. That
is a different failure from *"Slicer sidecar unreachable"*, which means the
sidecar could not be contacted at all &mdash; see the entry below.

!!! note "Sidecars that do not report progress"
    Older sidecars have no progress endpoint, so there is no way to tell a slow
    slice from a stalled one. For those the same setting bounds **total**
    slicing time instead. Updating the sidecar restores the distinction.

!!! warning "Before 1.2.6"
    The limit was a fixed five minutes of total slicing time, and hitting it was
    reported as `Slicer sidecar unreachable` &mdash; the same message as a real
    connection failure. If you chased a sidecar problem that turned out not to
    exist, this was why.

### Slice job stays "queued" forever
Check the Bambuddy logs for connection errors to the sidecar URL. Common causes:

- Sidecar container not running (`docker compose ps` to verify)
- `Sidecar URL` field in Settings doesn't match the actual host/port
- Bambuddy is running in Docker on a different network than the sidecar &mdash; use the host's LAN IP instead of `localhost`

### The slicer CLI rejects a field as "not in range"

```
Param values in 3mf/config error:
wall_filament: 0 not in range [1.000000,...]
```

Bambu Studio writes "inherit / unset" markers into a project's embedded settings: `-1` on a handful of process fields, and `0` on the three feature-filament indices (`wall_filament`, `sparse_infill_filament`, `solid_infill_filament`, meaning "use whichever filament the object is set to"). Whether a slicer CLI accepts them depends on its build &mdash; OrcaSlicer 2.3 and earlier counted the filament indices from 1 and reject `0`, while 2.4 and Bambu Studio accept it. The check runs on the embedded settings *before* the profiles Bambuddy passes are applied, so a rejected marker fails the slice no matter what you picked in the modal.

From 1.2.6 Bambuddy removes those markers from the copy it hands the sidecar, on the real slice and on the automatic plate preview alike, and the slicer falls back to its own default for the field. If you still see this error, the field is not in the allowlist yet &mdash; open an issue quoting the line, which names it. Pinning a current sidecar image is worth doing anyway: the tags are versioned, so an install set up long ago can still be running an old slicer.

### A STEP file has no Slice button
Server-side slicing takes **STL and 3MF only**. Neither slicer can load a STEP from its command line &mdash; OrcaSlicer 2.4.2 and Bambu Studio 02.07.01.62 both answer `Unknown file format. Input file must have .stl, .obj, .amf(.xml) extension.` &mdash; so from 1.2.6 the button is hidden rather than offered and then failing after the upload.

**Open in Slicer** still works on STEP files **when the handoff targets OrcaSlicer**. Open the STEP there, export it as STL or 3MF, and the exported file slices server-side as normal.

With **Bambu Studio** as the desktop target the button is not offered on a STEP, or on an STL. That is a limit of Bambu Studio's URI handler, not of the application: it loads only `.3mf` from a link and refuses anything else with `Download failed, unknown file format.` before it even fetches the file. Until 1.2.6 Bambuddy offered the handoff anyway and the failure looked like a broken model. If you want the handoff for STL or STEP, set **Open in Slicer** to OrcaSlicer &mdash; it can stay on Bambu Studio for **Preferred Slicer**, the two are separate settings. Otherwise, open the file in Bambu Studio yourself and save it as a 3MF.

### "File too large" / the model exceeds the sidecar's upload limit
The sidecar caps the size of a model it will accept. From the 1.2.6 images that cap is **512 MB** and configurable; older images were fixed at **100 MB** and reported the rejection as a bare `HTTP 500 File too large`, which looks like a slicer crash and is what [#2802](https://github.com/maziggy/bambuddy/issues/2802) was.

!!! warning "This is not a proxy setting"
    No reverse-proxy body limit affects it, and neither do `MAX_FILE_SIZE`, `BODY_PARSER_LIMIT` or `EXPRESS_PAYLOAD_LIMIT` &mdash; the sidecar reads none of those. The cap is enforced inside the sidecar container. See the entry below for the *proxy* case, which is a genuinely different failure with a different fix.

To raise it, set `MAX_MODEL_UPLOAD_MB` in `slicer-api/.env` and restart the stack:

```bash
cd slicer-api/
echo "MAX_MODEL_UPLOAD_MB=1024" >> .env
docker compose up -d          # add --profile bambu if you run the Bambu Studio sidecar
```

If Bambuddy tells you the sidecar image predates the configurable cap, update it first &mdash; there is no variable to set on those:

```bash
cd slicer-api/
docker compose pull orca-slicer-api
docker compose up -d orca-slicer-api
```

!!! warning "Name the service, or the Bambu Studio sidecar is skipped"
    Substitute `bambu-studio-api` in both commands if that is the sidecar you
    slice with. Naming it is not optional: `bambu-studio-api` sits behind a
    compose profile, and a bare `docker compose pull` skips profile-gated
    services without saying so. You get "up to date", `restart: unless-stopped`
    keeps the old container running, and nothing changes.

    `docker compose --profile bambu pull` works too, but on an OrcaSlicer-only
    host it downloads the 220 MB Bambu image and the following `up -d` starts a
    sidecar you never wanted.

Each slice now logs the model's size (`Slicing <file> (142.7 MB) plate=1 …`), so a support package shows at a glance whether a failure was a size rejection.

### "413 Request Entity Too Large" when slicing
The slice request bundles your model **plus** the printer / process / filament profiles into one upload, so the body is several MB. If you put the sidecar behind a reverse proxy, that proxy &mdash; **not** the sidecar &mdash; rejects the upload with **413** when its request-body limit is too low. Bambuddy surfaces this as a failed slice job with a message pointing you here.

Bambuddy tells the two apart for you: a rejection from the sidecar's own cap names `MAX_MODEL_UPLOAD_MB` (see the entry above), while this one names `client_max_body_size` and the proxy.

Fix it on the proxy that sits **directly in front of the sidecar** (a common mistake is raising the limit on the proxy in front of *Bambuddy* instead &mdash; that one never sees the slice upload):

- **nginx / SWAG / Nginx Proxy Manager:** set `client_max_body_size 512M;` in the sidecar's `server` (or `location`) block, then reload nginx. NPM: *Advanced &rarr; Custom Nginx Configuration*.
- **Traefik:** the default has no body cap; if you added a `buffering` middleware, raise `maxRequestBodyBytes`.
- **Cloudflare / other CDN in front:** note the platform's own request-size cap (Cloudflare's free plan is 100 MB) &mdash; and prefer **not** proxying the sidecar through a public CDN at all; point Bambuddy straight at the sidecar's LAN address instead.

The simplest setup avoids the problem entirely: run the sidecar on the LAN and put its `http://host:port` directly in the **Sidecar URL** field &mdash; no reverse proxy needed.

### Sliced file is tiny / "not a valid 3MF" / prints nothing
A symptom of a **broken or misconfigured sidecar**: the slice "succeeds" but produces a tiny file (e.g. 28 bytes) that does nothing, or fails at print time. This happens when the sidecar &mdash; or a proxy in front of it &mdash; returns `HTTP 200` with a body that isn't a real 3MF (a stock/wrong sidecar image, a proxy error page, a truncated response, or an OrcaSlicer/Bambu Studio CLI crash that emitted no output). From 1.2.6 Bambuddy validates the slicer's output and **fails the job with a clear error** instead of storing that blob and letting it reach the printer. If you hit it:

- Confirm the **Sidecar URL** points at a real slicer sidecar and `curl <url>/health` returns JSON (not an HTML error / login page).
- Use the recommended **Bambu Studio** sidecar image (see [Sidecar source](#sidecar-source)); a `/profiles/bundled → 404` in the logs means the image predates the Bambuddy fork's endpoints.
- If reverse-proxied, check the proxy isn't returning an error page or buffering/truncating the response &mdash; and see the 413 entry above.

### The print starts but nothing extrudes / no preparation stage is shown
The job dispatches, the bed reaches temperature and the toolhead moves, but the layer counter stays at `0`, the AMS never loads, and the printer shows no preparation step. **Update the sidecar image** &mdash; this is a resolver defect fixed on the sidecar side, so updating Bambuddy alone does not clear it:

```bash
cd slicer-api/
docker compose pull
docker compose up -d
```

Most of a Bambu printer's setup lives in its **start G-code**: the `M620` commands that ask the AMS to load a filament, and the `M1002 gcode_claim_action` calls that tell the printer which preparation step to report. Bundled Bambu presets keep that block in a companion profile the preset itself does not reference, and sidecars before this fix did not read it &mdash; so a slice came out with a short generic block instead, and a print with no start G-code heats up and moves without ever loading filament. The `ams_mapping` Bambuddy sends is unaffected and cannot compensate: it names which tray backs which slot, but something still has to ask the AMS to load it.

It affected every Bambu model when slicing through Bambuddy, not one printer. **Multi-colour plates masked it** &mdash; their tool-change macros come from a different setting and are emitted per filament change &mdash; so a single-filament plate is the reliable way to tell.

From 1.2.6 Bambuddy refuses such a slice outright rather than saving it, with an error naming the printer preset and pointing at the sidecar. If you see that message, the update above is the fix.

### A PETG (or ABS, or TPU) slice came out at PLA temperatures
The slice succeeds, the file looks normal, but the filament reads as PLA and the nozzle temperature is 200&nbsp;&deg;C regardless of the profile picked.

This happens when the sidecar's bundled profile tree does not contain the filament preset by the name it was picked under. Nothing rejects it: the slicer inherits nothing, falls back to its compiled-in defaults for every field, and returns a perfectly well-formed file. The giveaway inside the resulting G-code 3MF is `filament_vendor: ["(Undefined)"]` alongside an empty `filament_ids`.

From 1.2.6 Bambuddy spots this and writes a warning to the log naming the slot and the preset:

```
The slicer could not resolve the filament preset for slot 1 (Creality PETG DBA), so those
slots were sliced with its built-in defaults (PLA, 200 C) instead of the preset's own settings.
```

The file is kept rather than refused &mdash; it prints, it is just wrong &mdash; so **check the temperatures before printing it**. The fix is to update the sidecar image (see above) so its bundle carries the preset, or to pick a preset from the sidecar's own standard tier.

### Idle nozzles pre-heat too hot on a multi-nozzle printer
On a P3C, H2C, X2D or another printer with more than one nozzle, a slice with a built-in Bambu filament preset pre-heats idle nozzles to the print temperature instead of 10&nbsp;&deg;C below it, and the retraction on a nozzle change is 0. **Update the sidecar image**, as above.

Bambu's filament presets keep these settings in shared files they name under `include`, and sidecars before this fix ([#4157](https://github.com/maziggy/bambuddy/issues/4157)) did not read them. The slice used the generic value instead. The newer sidecar applies them as Bambu Studio does: after the preset's parents, before its own settings. Filament presets you imported with the values written in are unaffected.

### Profile resolver errors ("not compatible with printer")
The fork's profile resolver walks OrcaSlicer's `inherits:` chain to a root system profile and rewrites `from: "User"` &rarr; `from: "system"`. If you exported your preset from a non-stock OrcaSlicer build, the chain may not resolve cleanly. Workaround: re-export the preset from a stock OrcaSlicer install, or open an issue with the upstream profile bundled.

The same wording also appears when a picked **filament** profile simply belongs to another printer &mdash; the message names the slot: *"filament preset X (slot 1) is not compatible with printer Bambu Lab A1 0.4 nozzle"*. Profiles you saved for a specific printer carry it in their name (`… @Bambu Lab H2D 0.4 nozzle`, `… @BBL H2D`); the slice dialog groups those under **Other printers** so they aren't picked by accident. For slots your plate doesn't use, see [Filament slots your plate doesn't use](#filament-slots-your-plate-doesnt-use).

### OrcaSlicer mid-2026 CLI breakage
OrcaSlicer 2.3.2 / 2.4.0-dev have known CLI bugs that block slicing many Bambu-authored 3MFs &mdash; see upstream [SoftFever/OrcaSlicer#12426](https://github.com/SoftFever/OrcaSlicer/issues/12426) (segfault on painted multi-extruder files) and [#13386](https://github.com/SoftFever/OrcaSlicer/issues/13386) (parameter-range strict-validation reject). **Bambu Studio is recommended** until the upstream fixes land &mdash; the `bambu-studio-api` service is a drop-in replacement with the same API surface. Switch via **Settings &rarr; Workflow &rarr; Slicer & Pipelines &rarr; Preferred Slicer**.

For 3MF inputs that hit the CLI bugs anyway, Bambuddy automatically retries without `--load-settings` (using the file's embedded settings). The job still completes with `used_embedded_settings: true` flagged in the result.

---

## :material-source-fork: Sidecar source

Both sidecar images are published to two registries:

- GHCR: `ghcr.io/maziggy/orca-slicer-api` and `ghcr.io/maziggy/bambu-studio-api`
- Docker Hub: `docker.io/maziggy/orca-slicer-api` and `docker.io/maziggy/bambu-studio-api`

Each stable Bambuddy release publishes two tags per image: `:latest` (current stable) and `:bambuddy-X.Y.Z` (immutable pin matching the Bambuddy version).

Both images are built from the [`maziggy/orca-slicer-api`](https://github.com/maziggy/orca-slicer-api) fork, branch `bambuddy/profile-resolver`. The fork patches:

- **`inherits:` chain resolver** &mdash; walks user-cloned profiles to a root system profile
- **`from: "User"` &rarr; `"system"` rewrite** &mdash; OrcaSlicer CLI's compatibility check rejects user-marked profiles
- **`# ` clone-prefix strip** &mdash; OrcaSlicer GUI prefixes user clones with `# `, which the CLI doesn't accept
- **Sentinel-value strip** &mdash; removes `-1` and `""` placeholders that the CLI rejects as "not in range"

These patches are empirically required to slice real GUI exports without segfaulting the CLI. Once they land upstream, the Compose file can be flipped back to `ghcr.io/afkfelix/orca-slicer-api`.

### Building from source (advanced)

If you want to roll your own sidecar image &mdash; tweaking the resolver, testing a newer slicer AppImage, etc. &mdash; clone the fork and use Docker's git build context:

```yaml
# In docker-compose.yml, replace the `image:` line with:
build:
  context: https://github.com/maziggy/orca-slicer-api.git#bambuddy/profile-resolver
  dockerfile: Dockerfile          # or Dockerfile.bambu-studio
```

This requires `git` in your Docker BuildKit worker. QNAP Container Station and Synology DSM do not ship git by default &mdash; on those platforms, stick with the pre-built images.

---

## :material-update: Updating

If you run **OrcaSlicer only** (the default):

```bash
cd slicer-api/
docker compose pull
docker compose up -d
```

If you run the **Bambu Studio sidecar** (with or without OrcaSlicer alongside it), the profile flag belongs on *both* commands:

```bash
cd slicer-api/
docker compose --profile bambu pull
docker compose --profile bambu up -d
```

!!! warning "`docker compose pull` on its own never updates the Bambu Studio sidecar"
    `bambu-studio-api` is declared with `profiles: [bambu]`, and Compose skips
    profile-gated services unless the profile is enabled or the service is named
    &mdash; without a word of warning. The pull reports success, `restart:
    unless-stopped` keeps the old container running, and you stay on the old
    image however many times you repeat it.

    To update one sidecar only, name it instead: `docker compose pull
    bambu-studio-api && docker compose up -d bambu-studio-api`. Naming a service
    enables its profile implicitly.

Compose pulls the current `:latest` (or whatever `SIDECAR_TAG` you've pinned to in `.env`) and recreates the containers.

To roll back to the sidecar that shipped with a previous Bambuddy release, set `SIDECAR_TAG=bambuddy-X.Y.Z` in `.env` and re-run the two commands above.

To confirm which image is actually running, ask Docker rather than the support package:

```bash
docker inspect --format '{{.Image}} {{.Created}}' bambu-studio-api
```

The support package (Bambuddy 0.2.5+) has `integrations.slicer_api.bambu_studio_version` / `orcaslicer_version`, but these carry the *slicer CLI* version as the sidecar reports it, and the Bambu Studio sidecar usually reports nothing at all &mdash; an empty value there says nothing about the image's age.

### Orphan containers after a rebuild

If `docker compose up -d` errors with

```
Error response from daemon: Conflict. The container name "/bambu-studio-api" is already
in use by container "..."
```

the existing container was created from an older `slicer-api/docker-compose.yml` whose image tags didn't carry the `bambuddy-` prefix (the rename happened when the bundle-import branch landed). Compose tracks containers by project labels &mdash; the old containers' labels don't match the current project, so `docker compose down` doesn't see them, but `container_name:` still pins the name.

One-time cleanup:

```bash
docker rm -f bambu-studio-api orca-slicer-api
docker compose --profile bambu up -d
```

Optionally clear the now-unreferenced old images:

```bash
docker image rm bambu-studio-api:bambu02.06.00.51 orca-slicer-api:resolver-orca2.3.2
```

Only required once &mdash; the next `up -d` cycle creates containers under the correct project labels and `docker compose down` works normally from then on.
