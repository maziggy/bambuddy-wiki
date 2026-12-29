---
search:
  exclude: true
title: Features
description: Explore all Bambuddy features
---

# Features

Bambuddy is packed with features to help you manage your 3D printing workflow. Explore them all below.

---

## :material-printer-3d: Printers & Monitoring

<div class="feature-grid" markdown>

<div class="feature-card" markdown>
### [:material-water-percent: AMS & Humidity](ams.md)
Monitor AMS slot status, humidity levels, and temperature. Remote manual drying, scheduled drying sessions, queue auto-drying, ambient drying, continue drying while printing on capable hardware (H2D / H2C / H2S / P2S / X2D / X1C / A2L / H2D Pro), configurable drying presets, and per-filament humidity thresholds (different trigger per material — e.g. Nylon at 20%, PLA at 60%).
</div>

<div class="feature-card" markdown>
### [:material-camera: Camera Streaming](camera.md)
MJPEG live video streaming and snapshots from your printer's built-in camera.
</div>

<div class="feature-card" markdown>
### [:material-update: Firmware Updates](firmware-updates.md)
Check and upload firmware updates for LAN-only printers.
</div>

<div class="feature-card" markdown>
### [:material-tools: Maintenance Tracker](maintenance.md)
Schedule and track maintenance tasks with interval reminders.
</div>

<div class="feature-card" markdown>
### [:material-tune-vertical: Printer Control](printer-control.md)
Print from printer cards via button or drag-and-drop, print speed presets, chamber temperature, light control, fan status monitoring, AI detection modules, and per-printer **Maintenance Mode** for taking units out of service without removing them.
</div>

<div class="feature-card" markdown>
### [:material-monitor-dashboard: Real-time Monitoring](monitoring.md)
Live printer status, temperatures, print progress, and HMS error tracking via WebSocket.
</div>

<div class="feature-card" markdown>
### [:material-printer-3d: Virtual Printer](virtual-printer.md)
Emulate a Bambu printer on your network to send prints directly from your slicer.
</div>

</div>

![Printers Page](../assets/printers.png){ .screenshot }

---

## :material-archive: Print Archive

<div class="feature-grid" markdown>

<div class="feature-card" markdown>
### [:material-compare: Archive Comparison](comparison.md)
Compare 2-5 archives side-by-side with highlighted setting differences.
</div>

<div class="feature-card" markdown>
### [:material-folder: File Manager](file-manager.md)
Browse and manage files on your printer's internal storage.
</div>

<div class="feature-card" markdown>
### [:material-magnify: Full-Text Search](search.md)
Fast FTS5 search across print names, filenames, tags, notes, designer, and filament.
</div>

<div class="feature-card" markdown>
### [:material-archive-outline: Print Archiving](archiving.md)
Automatic 3MF archiving with metadata extraction, 3D preview, and duplicate detection.
</div>

<div class="feature-card" markdown>
### [:material-clipboard-list: Print Log](print-log.md)
Chronological table of all print activity with filtering, search, and status tracking.
</div>

<div class="feature-card" markdown>
### [:material-folder-multiple: Projects](projects.md)
Group related prints into projects with progress tracking and color-coded badges.
</div>

</div>

![Archives Page](../assets/archives.png){ .screenshot }

---

## :material-printer-3d-nozzle: Queue & Slicing

<div class="feature-grid" markdown>

<div class="feature-card" markdown>
### [:material-earth: MakerWorld](makerworld.md)
Paste a MakerWorld URL, pick a plate, then slice and print it. No Bambu Handy app, browser extension or cookie paste.
</div>

<div class="feature-card" markdown>
### [:material-bookshelf: Manyfold](manyfold.md)
Browse and search your self-hosted Manyfold library and import its 3MF, STL and STEP files to slice and print them.
</div>

<div class="feature-card" markdown>
### [:material-printer-3d-nozzle: Print Queue](print-queue.md)
Queue prints with drag-and-drop ordering, a quantity per plate, batch orders that track what is still owed, timeline schedule view, scheduled start times, configurable default print options, and automation.
</div>

<div class="feature-card" markdown>
### [:material-cursor-pointer: Server-Side Slicing](slicer-api.md)
Slice STL, STEP and 3MF files without a desktop slicer. An optional sidecar runs OrcaSlicer or Bambu Studio headlessly; the **Slice** button in File Manager, Archives and MakerWorld puts a ready-to-print file in the library.
</div>

<div class="feature-card" markdown>
### [:material-pipe: Slicer Pipelines](slicer-pipelines.md)
Reusable preset bundles for one-click slicing and dispatch.
</div>

</div>

![Queue Page](../assets/print-queue.png){ .screenshot }

---

## :material-printer-3d-nozzle-outline: Filament & Profiles

<div class="feature-grid" markdown>

<div class="feature-card" markdown>
### [:material-barcode-scan: 3D Filament Profiles](3d-filament-profiles.md)
Look up spools on 3D Filament Profiles by barcode, with store prices and a Reorder link.
</div>

<div class="feature-card" markdown>
### [:material-cloud: Cloud Profiles (Bambu)](cloud-profiles.md)
Manage Bambu Cloud slicer presets and compare template differences.
</div>

<div class="feature-card" markdown>
### [:material-cloud-sync: Cloud Profiles (Orca)](orca-cloud-profiles.md)
Sync your OrcaSlicer Cloud profiles into Bambuddy for slicing.
</div>

<div class="feature-card" markdown>
### [:material-speedometer: K-Profiles](k-profiles.md)
Pressure advance settings management for optimal print quality.
</div>

<div class="feature-card" markdown>
### [:material-harddisk: Local Profiles](local-profiles.md)
Import OrcaSlicer presets without Bambu Cloud. Supports .orca_filament, .bbscfg, .bbsflmt, .zip, and .json exports.
</div>

<div class="feature-card" markdown>
### [:material-cylinder: Spool Inventory](inventory.md)
Built-in spool tracking with AMS slot assignment, automatic usage tracking, and remaining weight management.
</div>

<div class="feature-card" markdown>
### [:material-database-sync-outline: Spoolman](spoolman.md)
Sync filament inventory with Spoolman for complete spool tracking.
</div>

<div class="feature-card" markdown>
### [:material-map-marker: Storage Locations](storage-locations.md)
Catalog of shelves, drawers, and dryboxes — see their spools and free slots side by side, move spools between them, and filter inventory by location.
</div>

</div>

---

## :material-chart-line: Analytics & Costs

<div class="feature-grid" markdown>

<div class="feature-card" markdown>
### [:material-eye-check: AI Failure Detection](failure-detection.md)
Monitor camera snapshots with self-hosted Obico or optional OctoEverywhere cloud analysis. Configure notifications, pause actions, and which printers to monitor.
</div>

<div class="feature-card" markdown>
### [:material-cash-multiple: Billing & Cost Centers](billing.md)
Allocate print costs to teams, budgets and projects: cost centers, budgets, reservations and a full print ledger.
</div>

<div class="feature-card" markdown>
### [:material-lightning-bolt: Energy Tracking](energy.md)
Track power consumption per print or cumulative, with cost calculations.
</div>

<div class="feature-card" markdown>
### [:material-file-export: Export](export.md)
Export archives and statistics to CSV or Excel with filter support.
</div>

<div class="feature-card" markdown>
### [:material-alert-circle: Failure Analysis](failure-analysis.md)
Correlate failures with conditions to identify patterns and improve reliability.
</div>

<div class="feature-card" markdown>
### [:material-view-dashboard: Statistics Dashboard](statistics.md)
Customizable drag-and-drop widgets for success rates, filament usage, costs, and more.
</div>

</div>

![Statistics Page](../assets/statistics.png){ .screenshot }

---

## :material-home-automation: Smart Home & Devices

<div class="feature-grid" markdown>

<div class="feature-card" markdown>
### [:material-heat-wave: BIQU Panda Breath](panda-breath.md)
Show and control a BIQU Panda Breath chamber heater on the card of the printer it is bound to.
</div>

<div class="feature-card" markdown>
### [:material-home-assistant: Home Assistant Discovery](home-assistant-discovery.md)
Printers and AMS units appear in Home Assistant as devices with sensors, without any YAML.
</div>

<div class="feature-card" markdown>
### [:material-wifi: MQTT Publishing](mqtt.md)
Publish events to external MQTT brokers for Home Assistant and Node-RED.
</div>

<div class="feature-card" markdown>
### [:material-bell-ring: Notifications](notifications.md)
Multi-provider alerts via WhatsApp, Telegram, Discord, Email, and more.
</div>

<div class="feature-card" markdown>
### [:material-chart-line: Prometheus Metrics](prometheus.md)
Export printer telemetry for Grafana dashboards and monitoring systems.
</div>

<div class="feature-card" markdown>
### [:material-thermometer: Sensors](sensors.md)
Bind read-only Home Assistant sensors to printers or storage locations for alerts, notifications and live readings.
</div>

<div class="feature-card" markdown>
### [:material-power-plug: Smart Plugs](smart-plugs.md)
Tasmota, Home Assistant, REST/Webhook, and MQTT integration for auto power-on before print, power-off after cooldown, and energy monitoring.
</div>

<div class="feature-card" markdown>
### [:material-led-strip-variant: WLED](wled.md)
Show each printer's status on a WLED light strip and highlight matching filament spools on shelf strips during the inventory search.
</div>

</div>

---

## :material-api: API & AI

<div class="feature-grid" markdown>

<div class="feature-card" markdown>
### [:material-key: API Keys & Webhooks](api-keys.md)
REST API with granular permissions for external integrations.
</div>

<div class="feature-card" markdown>
### [:material-account-key: Connected Apps](connected-apps.md)
Let external applications sign people in with their Bambuddy account ("Sign in with Bambuddy").
</div>

<div class="feature-card" markdown>
### [:material-robot-outline: MCP Server (AI Assistants)](mcp.md)
Let AI assistants such as Claude or ChatGPT read status and, with your permission, control the printers.
</div>

</div>

---

## :material-shield-account: Administration

<div class="feature-grid" markdown>

<div class="feature-card" markdown>
### [:material-bullhorn: Announcements](announcements.md)
Messages from the Bambuddy maintainers, and exactly what Bambuddy fetches to show them.
</div>

<div class="feature-card" markdown>
### [:material-lock: Authentication](authentication.md)
Optional user authentication with role-based access control. Advanced Auth via Email for self-service password resets, LDAP / Active Directory integration, **Two-Factor Authentication** (TOTP + Email OTP with single-use backup codes), and **Single Sign-On (OIDC / SSO)** for PocketID, Authentik, Keycloak and any standards-compliant provider.
</div>

<div class="feature-card" markdown>
### [:material-backup-restore: Backup & Restore](backup.md)
Full database backup and restore for data protection. GitHub backup for automatic cloud profile sync.
</div>

<div class="feature-card" markdown>
### [:material-bug: Bug Report](bug-report.md)
Submit bug reports directly from the Bambuddy UI.
</div>

<div class="feature-card" markdown>
### [:material-elephant: PostgreSQL Support](postgresql.md)
Optional external PostgreSQL database for larger setups. SQLite remains the zero-config default.
</div>

<div class="feature-card" markdown>
### [:material-page-layout-sidebar-left: Sidebar Customization](external-links.md)
Show or hide Bambuddy pages, reorder navigation, and add custom links to external tools.
</div>

<div class="feature-card" markdown>
### [:material-information: System Info](system-info.md)
View database statistics, system resources, and generate support bundles.
</div>

</div>

---

## :material-lightbulb: Pro Tips

!!! tip "Keyboard Shortcuts"
    Press ++question++ anywhere to see available keyboard shortcuts. Navigate between pages with number keys ++1++ through ++5++.

!!! tip "Context Menus"
    Right-click (or long press on mobile) on cards for quick actions like re-print, compare, or delete.

!!! tip "Customizable Themes"
    Bambuddy offers extensive theme customization with separate settings for dark and light modes:

    - **Style**: Classic (clean shadows), Glow (accent-colored glow), Vibrant (dramatic shadows)
    - **Background**: Neutral, Warm, Cool + dark-only options (OLED, Slate, Forest)
    - **Accent Colors**: Green, Teal, Blue, Orange, Purple, Red

    Mix and match any combination in Settings → Appearance.
