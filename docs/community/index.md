---
title: Community Add-ons
description: Third-party hardware and software add-ons built by the Bambuddy community
---

# Community Add-ons

Third-party projects that extend Bambuddy, built by the community for the community. They run outside the main Bambuddy repository and talk to Bambuddy through its public [REST API](../reference/api.md), usually with an [API key](../features/api-keys.md).

!!! warning "Independent projects"
    Community add-ons are maintained by their authors, not by the Bambuddy team. Issues and feature requests for an add-on belong on its own repository.

<div class="addon-jump" markdown>
[At the Printer](#at-the-printer) ·
[Spool Scanning Hardware](#spool-hardware) ·
[Apps](#apps) ·
[Dashboards & Displays](#dashboards) ·
[Filament & Inventory](#filament) ·
[Slicing & Models](#slicing) ·
[Home Automation](#home-automation) ·
[Bots & Notifications](#bots) ·
[Deployment](#deployment) ·
[AI & Automation](#ai)
</div>

## :material-gesture-tap-button: At the Printer { #at-the-printer }

<div class="addon-grid" markdown>

<div class="addon-card" markdown>
[:material-radiobox-marked: **Bambutton**](bambutton.md)

ESP32-C3 button with an LED ring: one press marks the plate clear so the next queued job starts.

<span class="addon-meta">[EdwardChamberlain](https://github.com/EdwardChamberlain/Bambutton) · ESP32</span>
</div>

<div class="addon-card" markdown>
[:material-radiobox-marked: **Bambutton Better**](https://github.com/Thomansky/bambutton-better)

C++ take on the Bambutton: one ESP32-C3 serves two printers, set up and updated from the browser.

<span class="addon-meta">[Thomansky](https://github.com/Thomansky/bambutton-better) · ESP32</span>
</div>

<div class="addon-card" markdown>
[:material-gesture-tap: **ClearCue**](https://github.com/ThePrintBench/ClearCue)

Set Ready / Clear Plate button per printer, with a status light and no-code Wi-Fi setup.

<span class="addon-meta">[ThePrintBench](https://github.com/ThePrintBench/ClearCue) · ESP32</span>
</div>

<div class="addon-card" markdown>
[:material-dialpad: **Plate Box**](https://github.com/jomarx/bambuddyDone)

Box of up to 8 buttons with an OLED that shows which printers wait for a plate clear.

<span class="addon-meta">[jomarx](https://github.com/jomarx/bambuddyDone) · ESP8266</span>
</div>

<div class="addon-card" markdown>
[:material-keyboard-outline: **Bambuddy Keypad**](https://github.com/Bridawg/bambuddy-keypad)

Four buttons and an RGB LED for pause/resume, clear plate, clear HMS errors and reprint.

<span class="addon-meta">[Bridawg](https://github.com/Bridawg/bambuddy-keypad) · Pico W</span>
</div>

<div class="addon-card" markdown>
[:material-tablet: **Bambuddy Panel**](bambuddy-panel.md)

Touch panel next to a printer with its status and queue, plus plate clear, outcomes, maintenance and spools.

<span class="addon-meta">[loidolt](https://github.com/loidolt/bambuddy-panel) · ESP32 CYD</span>
</div>

<div class="addon-card" markdown>
[:material-tablet-dashboard: **ESP32-4848S040 Display**](https://github.com/rico001/bambuddy-screen-4848S040CI-esp32)

4" touch display with printer status, AMS, queue, archive, camera snapshot and smart plugs.

<span class="addon-meta">[rico001](https://github.com/rico001/bambuddy-screen-4848S040CI-esp32) · ESP32-S3</span>
</div>

<div class="addon-card" markdown>
[:material-led-strip-variant: **Enclosure Lights**](https://github.com/steth60/printer-enclosure-lights)

WS2812B enclosure lighting that follows print start, progress and faults.

<span class="addon-meta">[steth60](https://github.com/steth60/printer-enclosure-lights) · Pi Zero W</span>
</div>

</div>

## :material-nfc: Spool Scanning Hardware { #spool-hardware }

<div class="addon-grid" markdown>

<div class="addon-card" markdown>
[:material-nfc: **ESPHome Bambu Spool Reader**](https://github.com/bemble/esphome-bambuddy-reader)

NFC reader with a touchscreen that looks up Bambu spools by tag and registers new ones.

<span class="addon-meta">[bemble](https://github.com/bemble/esphome-bambuddy-reader) · ESP32-S3</span>
</div>

<div class="addon-card" markdown>
[:material-nfc-search-variant: **ESPoolBuddy**](https://github.com/CSchlipp/espoolbuddy)

[SpoolBuddy](../spoolbuddy/index.md)-style NFC station and optional scale on cheap ESP32 boards, no Pi needed.

<span class="addon-meta">[CSchlipp](https://github.com/CSchlipp/espoolbuddy) · ESP32-S3</span>
</div>

<div class="addon-card" markdown>
[:material-scale-balance: **BambuTagger - SpoolBuddy**](bambutagger-spoolbuddy.md)

ESPHome NFC console and scale on ESP32-S3 boards: scan, weigh and assign spools straight to Bambuddy, no Raspberry Pi needed.

<span class="addon-meta">[VID-PRO](https://github.com/VID-PRO/BambuTagger-SpoolBuddy) · ESP32-S3, ESPHome</span>
</div>

<div class="addon-card" markdown>
[:material-barcode-scan: **NFC Handheld Case**](https://makerworld.com/en/models/3043887)

Printable handheld enclosure for a SpoolBuddy, ESPoolBuddy or SpoolEase console, wired or battery.

<span class="addon-meta">[CSchlipp](https://github.com/CSchlipp) · MakerWorld model</span>
</div>

<div class="addon-card" markdown>
[:material-card-search-outline: **Bambuddy Spool Scanner**](https://github.com/greatmastix/bambuddy-spool-scanner)

RFID reader that adds a Bambu spool, or its unopened box, to the inventory with all fields filled in.

<span class="addon-meta">[greatmastix](https://github.com/greatmastix/bambuddy-spool-scanner) · ESP32</span>
</div>

</div>

## :material-cellphone: Apps { #apps }

<div class="addon-grid" markdown>

<div class="addon-card" markdown>
[:material-android: **BuddyDash**](https://github.com/ChronosWing/BuddyDash) <span class="addon-badge">Beta</span>

Android dashboard with fleet overview, archives, smart plugs and NFC tag quick actions.

<span class="addon-meta">[ChronosWing](https://github.com/ChronosWing/BuddyDash) · Android</span>
</div>

<div class="addon-card" markdown>
[:material-watch: **Bambuddy Mobile**](https://github.com/DoYouHost/bambuddy-mobile) <span class="addon-badge">Beta</span>

Phone and Wear OS app with live status, queue, inventory, alerts and home-screen widgets.

<span class="addon-meta">[DoYouHost](https://github.com/DoYouHost/bambuddy-mobile) · Android, Wear OS</span>
</div>

<div class="addon-card" markdown>
[:material-cellphone-link: **Bambuddy Companion**](https://github.com/jmassardo/bambuddy-mobile)

Phone and tablet app to monitor printers, manage queues and browse files.

<span class="addon-meta">[jmassardo](https://github.com/jmassardo/bambuddy-mobile) · Android, iOS</span>
</div>

<div class="addon-card" markdown>
[:material-apple-ios: **NozzleCast**](https://github.com/hibikipr/NozzleCast)

Local-first iOS app with fleet status, cameras, AMS slots, inventory, queue and Live Activities.

<span class="addon-meta">[hibikipr](https://github.com/hibikipr/NozzleCast) · iOS</span>
</div>

<div class="addon-card" markdown>
[:material-cellphone-nfc: **BambuddySpool**](https://github.com/Murzify/BambuddySpool)

Android app for working with Bambuddy spools over NFC.

<span class="addon-meta">[Murzify](https://github.com/Murzify/BambuddySpool) · Android</span>
</div>

<div class="addon-card" markdown>
[:material-apple: **BambuddyTray**](https://github.com/bcsutar/BambuddyTray)

macOS menu-bar status badge with progress, remaining time and optional notifications.

<span class="addon-meta">[bcsutar](https://github.com/bcsutar/BambuddyTray) · macOS</span>
</div>

<div class="addon-card" markdown>
[:material-certificate-outline: **Bambuddy Cert Installer**](bambuddy-cert-installer.md)

macOS menu-bar app that adds the Virtual Printer certificate to OrcaSlicer and Bambu Studio.

<span class="addon-meta">[Fermium Ltd](https://github.com/Fermium/bambuddy-cert-installer) · macOS</span>
</div>

</div>

## :material-monitor-dashboard: Dashboards &amp; Displays { #dashboards }

<div class="addon-grid" markdown>

<div class="addon-card" markdown>
[:material-mirror: **MMM-Bambuddy**](https://github.com/fbthpg/MMM-Bambuddy)

MagicMirror² module with each printer's status, progress and HMS errors with a snapshot.

<span class="addon-meta">[fbthpg](https://github.com/fbthpg/MMM-Bambuddy) · MagicMirror²</span>
</div>

<div class="addon-card" markdown>
[:material-palette-swatch-outline: **Digital Swatch Dashboard**](https://github.com/wolfrage76/Filaman-Digital-Swatches)

7" desk display that shows AMS trays as filament swatches next to live print status.

<span class="addon-meta">[wolfrage76](https://github.com/wolfrage76/Filaman-Digital-Swatches) · ESP32-S3</span>
</div>

<div class="addon-card" markdown>
[:material-gesture-tap-hold: **Bambuddy Touch**](https://github.com/finnleyben-spec/Bambuddy_Touch) <span class="addon-badge">DE</span>

Touch dashboard for an 800×480 Pi screen with status, smart plugs and plate clear.

<span class="addon-meta">[finnleyben-spec](https://github.com/finnleyben-spec/Bambuddy_Touch) · Raspberry Pi</span>
</div>

</div>

## :material-package-variant-closed: Filament &amp; Inventory { #filament }

<div class="addon-grid" markdown>

<div class="addon-card" markdown>
[:material-label-outline: **BamBuddy Label Printer**](https://github.com/superdschin/BamBuddy-Label-Printer)

Windows app that prints spool labels on NIIMBOT B1 Bluetooth printers.

<span class="addon-meta">[superdschin](https://github.com/superdschin/BamBuddy-Label-Printer) · Windows</span>
</div>

<div class="addon-card" markdown>
[:material-label-multiple-outline: **LabelBuddy**](https://github.com/flom89/LabelBuddy)

Prints filament spool labels from Bambuddy.

<span class="addon-meta">[flom89](https://github.com/flom89/LabelBuddy) · Web</span>
</div>

<div class="addon-card" markdown>
[:material-puzzle-outline: **FilaMan Plugin**](https://github.com/Fire-Devils/filaman-bambuddy-plugin)

Connects [FilaMan](https://www.filaman.app) to Bambuddy: live AMS slots, spool assignment, inventory sync.

<span class="addon-meta">[Fire-Devils](https://github.com/Fire-Devils/filaman-bambuddy-plugin) · FilaMan</span>
</div>

<div class="addon-card" markdown>
[:material-database-import-outline: **CSV Spool Import**](https://github.com/bsaunder/bambuddy_spoolimport)

Bulk-imports spools from CSV and prints QR-code labels.

<span class="addon-meta">[bsaunder](https://github.com/bsaunder/bambuddy_spoolimport) · Python</span>
</div>

<div class="addon-card" markdown>
[:material-cash-sync: **Spoolman Cost Sync**](https://github.com/ojimpo/bambuddy-spoolman-cost-sync)

Copies per-spool prices from Spoolman into Bambuddy for accurate print costs.

<span class="addon-meta">[ojimpo](https://github.com/ojimpo/bambuddy-spoolman-cost-sync) · Sidecar</span>
</div>

<div class="addon-card" markdown>
[:material-nfc-variant: **BambuMan**](https://github.com/bambuman/BambuMan.App)

Reads Bambu spool tags and imports them into the inventory with the matching preset.

<span class="addon-meta">[bambuman](https://github.com/bambuman/BambuMan.App) · Android, Windows</span>
</div>

<div class="addon-card" markdown>
[:material-nfc-tap: **SpoolTap**](https://github.com/wizdumb23/spooltap)

Phone-NFC spool tracking through Home Assistant: tap a spool, tap a slot, done.

<span class="addon-meta">[wizdumb23](https://github.com/wizdumb23/spooltap) · Home Assistant</span>
</div>

<div class="addon-card" markdown>
[:material-barcode-scan: **Filament Box Scanner**](https://github.com/hibikipr/filament_to_bambuddy)

Web app that adds third-party spools by scanning the box barcode or label.

<span class="addon-meta">[hibikipr](https://github.com/hibikipr/filament_to_bambuddy) · PWA</span>
</div>

<div class="addon-card" markdown>
[:material-console-line: **bambuddy-cli**](https://github.com/mailletf/bambuddy-cli)

Terminal tool to assign spools to AMS (Lite) slots and edit archive metadata.

<span class="addon-meta">[mailletf](https://github.com/mailletf/bambuddy-cli) · Python</span>
</div>

<div class="addon-card" markdown>
[:material-store-outline: **Meldsy Bridge**](https://github.com/meldsy/meldsy-bambuddy-bridge)

Outbound-only bridge that syncs filament stock and print history with Meldsy.

<span class="addon-meta">[meldsy](https://github.com/meldsy/meldsy-bambuddy-bridge) · Docker</span>
</div>

</div>

## :material-layers-triple-outline: Slicing &amp; Models { #slicing }

<div class="addon-grid" markdown>

<div class="addon-card" markdown>
[:material-send-outline: **Bambuddy for OrcaSlicer**](https://github.com/nobodyguy/orca-bambuddy)

OrcaSlicer plugin: Print and Send hand the plate to Bambuddy to print, queue or store.

<span class="addon-meta">[nobodyguy](https://github.com/nobodyguy/orca-bambuddy) · OrcaSlicer</span>
</div>

<div class="addon-card" markdown>
[:material-printer-3d-nozzle-outline: **PrusaSlicer to Bambu**](https://github.com/mjparme/prusaslicer-to-bambu)

PrusaSlicer profiles and G-code for the A1 (no AMS) with upload to Bambuddy.

<span class="addon-meta">[mjparme](https://github.com/mjparme/prusaslicer-to-bambu) · PrusaSlicer</span>
</div>

<div class="addon-card" markdown>
[:material-cube-scan: **ScadBuddy**](https://github.com/eh-homelab/ScadBuddy)

Self-hosted OpenSCAD customizer: parameters in, multi-colour 3MF out, sent to library or queue.

<span class="addon-meta">[eh-homelab](https://github.com/eh-homelab/ScadBuddy) · Docker</span>
</div>

<div class="addon-card" markdown>
[:material-vector-polyline: **os2slice**](https://github.com/saftysquints/os2slice)

Slice and queue Onshape parts on Bambu printers through Bambuddy, from inside Onshape.

<span class="addon-meta">[saftysquints](https://github.com/saftysquints/os2slice) · Onshape</span>
</div>

<div class="addon-card" markdown>
[:material-server-plus-outline: **Slicer Helper**](https://github.com/matthew-palmer/bambuddy-slicer-helper)

Proxmox helper script that runs the slicer sidecar in its own LXC.

<span class="addon-meta">[matthew-palmer](https://github.com/matthew-palmer/bambuddy-slicer-helper) · Proxmox</span>
</div>

<div class="addon-card" markdown>
[:material-chip: **ESP Virtual Printer**](https://github.com/mengxyz/ESP_VP)

ESP32 that appears as a printer to the slicer and streams uploads straight into Bambuddy.

<span class="addon-meta">[mengxyz](https://github.com/mengxyz/ESP_VP) · ESP32-S3</span>
</div>

<div class="addon-card" markdown>
[:material-puzzle: **Bambuddy Browser Import**](bambuddy-browser-import.md)

Imports MakerWorld profiles into your library from the model page, several plates at once.

<span class="addon-meta">[rojosinalma](https://github.com/rojosinalma/bambuddy-browser-import) · Chrome, Firefox</span>
</div>

<div class="addon-card" markdown>
[:material-google-chrome: **MakerWorld Import Extension**](https://github.com/wolfrage76/Bambuddy-Extension)

One-click import of MakerWorld profiles, with a badge for models already in your library.

<span class="addon-meta">[wolfrage76](https://github.com/wolfrage76/Bambuddy-Extension) · Chrome</span>
</div>

<div class="addon-card" markdown>
[:material-folder-sync-outline: **Manyfold Sync**](https://github.com/hibikipr/bambuddy_to_manyfold)

Syncs archives and the file manager into [Manyfold](https://manyfold.app) collections.

<span class="addon-meta">[hibikipr](https://github.com/hibikipr/bambuddy_to_manyfold) · Python</span>
</div>

</div>

## :material-home-automation: Home Automation { #home-automation }

<div class="addon-grid" markdown>

<div class="addon-card" markdown>
[:material-puzzle-outline: **HACS Integration**](https://github.com/Spegeli/hacs_bambuddy) <span class="addon-badge">Beta</span>

Each printer as a Home Assistant device with sensors, camera, controls and print speed.

<span class="addon-meta">[Spegeli](https://github.com/Spegeli/hacs_bambuddy) · Home Assistant</span>
</div>

<div class="addon-card" markdown>
[:material-home-assistant: **Home Assistant App**](https://github.com/Spegeli/homeassistant-app-bambuddy)

Runs Bambuddy itself as a Home Assistant App, in stable, beta and daily flavours.

<span class="addon-meta">[Spegeli](https://github.com/Spegeli/homeassistant-app-bambuddy) · Home Assistant</span>
</div>

<div class="addon-card" markdown>
[:material-home-assistant: **Home Assistant Sidecar Apps**](https://github.com/tzimpel/homeassistant-bambuddy-sidecar-apps)

Bambuddy's slicer sidecars as one-click Home Assistant apps.

<span class="addon-meta">[tzimpel](https://github.com/tzimpel/homeassistant-bambuddy-sidecar-apps) · Home Assistant</span>
</div>

<div class="addon-card" markdown>
[:material-toggle-switch-outline: **Hubitat Driver**](https://github.com/jc21/hubitat-bambuddy)

Printer state and commands for Hubitat rules and buttons.

<span class="addon-meta">[jc21](https://github.com/jc21/hubitat-bambuddy) · Hubitat</span>
</div>

</div>

## :material-message-text-outline: Bots &amp; Notifications { #bots }

<div class="addon-grid" markdown>

<div class="addon-card" markdown>
[:material-discord: **Discord Print Queue Bot**](https://github.com/CrazyClone55/bambuddy-discord-bot)

Turns a Discord forum channel into a print queue with approvals and start/finish pings.

<span class="addon-meta">[CrazyClone55](https://github.com/CrazyClone55/bambuddy-discord-bot) · Discord</span>
</div>

<div class="addon-card" markdown>
[:material-message-processing-outline: **Signal Print Queue Bot**](https://github.com/phieb/bambu-bot)

Send a MakerWorld link over Signal and the bot slices and queues it.

<span class="addon-meta">[phieb](https://github.com/phieb/bambu-bot) · Signal</span>
</div>

<div class="addon-card" markdown>
[:material-printer-pos: **PrinterPrinter**](https://github.com/FirstBuild/PrinterPrinter)

Prints a job label on a Brother QL printer whenever a print starts.

<span class="addon-meta">[FirstBuild](https://github.com/FirstBuild/PrinterPrinter) · Python</span>
</div>

<div class="addon-card" markdown>
[:material-bell-ring-outline: **Bambark**](https://github.com/rogernolan/Bambark)

Forwards Bambuddy webhooks to the Bark iOS push app.

<span class="addon-meta">[rogernolan](https://github.com/rogernolan/Bambark) · Go</span>
</div>

</div>

## :material-server-network: Deployment { #deployment }

<div class="addon-grid" markdown>

<div class="addon-card" markdown>
[:material-script-text-outline: **Ansible Collection**](https://github.com/nils-ost/ansible-collection-bambuddy)

Installs and configures Bambuddy, its printers and virtual printers with Ansible.

<span class="addon-meta">[nils-ost](https://github.com/nils-ost/ansible-collection-bambuddy) · Ansible</span>
</div>

<div class="addon-card" markdown>
[:material-kubernetes: **Helm Chart**](https://github.com/npelikan/bambuddy-helm)

Runs Bambuddy on Kubernetes, with SQLite or external PostgreSQL.

<span class="addon-meta">[npelikan](https://github.com/npelikan/bambuddy-helm) · Kubernetes</span>
</div>

<div class="addon-card" markdown>
[:material-umbrella-outline: **Umbrel Community Store**](https://github.com/marcinbauer-ohf/bambuddy-umbrel-store)

Installs Bambuddy as an umbrelOS app from a community app store.

<span class="addon-meta">[marcinbauer-ohf](https://github.com/marcinbauer-ohf/bambuddy-umbrel-store) · umbrelOS</span>
</div>

</div>

## :material-robot-outline: AI &amp; Automation { #ai }

<div class="addon-grid" markdown>

<div class="addon-card" markdown>
[:material-cog-outline: **Bambuddy MCP Server**](bambuddy-mcp.md)

Exposes the full REST API as tools for AI assistants such as Claude.

<span class="addon-meta">[MrMebelMan](https://github.com/MrMebelMan/bambuddy-mcp) · MCP</span>
</div>

<div class="addon-card" markdown>
[:material-shield-key-outline: **Print Concierge**](https://github.com/dpdev69/print-concierge)

Safety layer for AI agents: curated tools and human-confirmed queueing.

<span class="addon-meta">[dpdev69](https://github.com/dpdev69/print-concierge) · MCP, CLI</span>
</div>

<div class="addon-card" markdown>
[:material-head-cog-outline: **Bambuddy Skill**](https://github.com/mpapierski/bambuddy-skill)

Agent skill for printer status, camera checks, uploads, slicing and the queue.

<span class="addon-meta">[mpapierski](https://github.com/mpapierski/bambuddy-skill) · AI agents</span>
</div>

<div class="addon-card" markdown>
[:material-shield-check-outline: **Plate Guard**](https://github.com/jeremyjacob/PrintFarming)

Webhook service that checks first layers and cleared plates with AI before the next job starts.

<span class="addon-meta">[jeremyjacob](https://github.com/jeremyjacob/PrintFarming) · Go</span>
</div>

</div>

---

## Contributing an add-on

Built something that works with Bambuddy? Open a PR on the [wiki repository](https://github.com/maziggy/bambuddy-wiki) that adds a card to this page.

- The project has a public repository with a README and a license.
- It uses Bambuddy's public API and doesn't replace or patch Bambuddy's own files.
- The card has one sentence of at most 25 words, your name, the platform, and the category it belongs in. Details go in your README.
- Add a <span class="addon-badge">Beta</span> badge while the project is in beta.

Questions? Drop into the [Discord](https://discord.gg/aFS3ZfScHM).
