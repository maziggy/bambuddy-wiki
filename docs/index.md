---
search:
  exclude: true
title: Home
description: Bambuddy - Self-hosted print archive and management system for Bambu Lab 3D printers
hide:
  - navigation
  - toc
---

# Your Printers.<br>No Cloud.<br>Your Rules. { .bb-hero-title }

<div class="hero" markdown>

<div markdown>

**Bambuddy** is a self-hosted command center for Bambu Lab 3D printers — from one A1 to an entire print farm. Monitor your fleet in real-time, archive every print automatically, slice and queue jobs locally, and take control of your 3D printing workflow.

<div class="stats-row" markdown>
  <span class="stat-badge" markdown>:material-printer-3d: Multi-Printer</span>
  <span class="stat-badge" markdown>:material-cloud-off-outline: Works Offline</span>
  <span class="stat-badge" markdown>:material-open-source-initiative: Open Source</span>
</div>

[:material-rocket-launch: Try the Live Demo](https://demo.bambuddy.cool){ .btn .btn-primary target=_blank }
[Get Started :material-arrow-right:](getting-started/index.md){ .btn .btn-secondary }
[View on GitHub :material-github:](https://github.com/maziggy/bambuddy){ .btn .btn-secondary }

!!! tip "Try Bambuddy in your browser"
    A fresh, fully working Bambuddy instance spawns in ~10 seconds at **[demo.bambuddy.cool](https://demo.bambuddy.cool)** — no install, no signup, 30-minute session. Pre-loaded with simulated printers, archives, queue items, and inventory so every page has something to explore.

</div>

<div markdown>
![Bambuddy Dashboard](assets/hero-screenshot.png){ .screenshot }
</div>

</div>

---

<div id="bb-latest-release" class="bb-latest" data-index="releases/index.json" data-releases="reference/releases/" markdown>

**Latest release:** see the [Release History](reference/releases.md) for everything that is new.

</div>

---

## :rocket: Quick Start

<div class="quick-start" markdown>

[:material-download: **Installation**<br><small>Get up and running in minutes</small>](getting-started/installation.md)

[:material-docker: **Docker**<br><small>One-command deployment</small>](getting-started/docker.md)

[:material-printer-3d: **Add Printer**<br><small>Connect your first printer</small>](getting-started/first-printer.md)

[:material-cellphone: **Mobile**<br><small>Access from anywhere</small>](getting-started/mobile.md)

</div>

---

## :sparkles: Features

<div class="feature-grid" markdown>

<div class="feature-card" markdown>
### :material-archive: Print Archive
Automatic 3MF archiving with metadata extraction, 3D model preview, duplicate detection, and full-text search. Never lose a print file again.
</div>

<div class="feature-card" markdown>
### :material-monitor-dashboard: Real-time Monitoring
Live printer status via WebSocket, MJPEG camera streaming, HMS error tracking, and AMS humidity/temperature monitoring with historical charts.
</div>

<div class="feature-card" markdown>
### :material-chart-line: Statistics & Analytics
Customizable drag-and-drop dashboard with success rates, filament usage trends, cost tracking, time accuracy analysis, and failure correlation.
</div>

<div class="feature-card" markdown>
### :material-clock-outline: Scheduling & Automation
Print queue with drag-and-drop ordering, scheduled prints, smart plug integration (Tasmota, Home Assistant), auto power-on/off, and energy consumption tracking.
</div>

<div class="feature-card" markdown>
### :material-bell-ring: Push Notifications
Multi-provider alerts via WhatsApp, Telegram, Discord, Email, Pushover, ntfy, and custom webhooks. Quiet hours and daily digest support.
</div>

<div class="feature-card" markdown>
### :material-puzzle: Integrations
Spoolman filament sync, Bambu Cloud profiles, K-profiles (pressure advance), external links, and a REST API with API key authentication.
</div>

</div>

[Explore All Features :material-arrow-right:](features/index.md){ .md-button }

---

## :printer: Supported Printers

| Series | Models |
|--------|--------|
| **X1 Series** | X1, X1 Carbon, X1E |
| **H2 Series** | H2D, H2D Pro, H2C, H2S |
| **H3 Series** | H3C |
| **P1 Series** | P1P, P1S |
| **P2 Series** | P2S |
| **P3 Series** | P3C |
| **A1 Series** | A1, A1 Mini |
| **A2 Series** | A2L |

---

## :wrench: Tech Stack

<div class="feature-grid" markdown>

<div class="feature-card" markdown>
### Backend
:material-language-python: Python
:material-api: FastAPI
:material-database: SQLAlchemy + SQLite
</div>

<div class="feature-card" markdown>
### Frontend
:material-react: React
:material-language-typescript: TypeScript
:material-tailwind: Tailwind CSS
</div>

<div class="feature-card" markdown>
### Communication
:material-transit-connection-variant: MQTT over TLS
:material-folder-network: FTPS
:material-web: WebSocket
</div>

</div>

---

## :people_holding_hands: Community

<div class="feature-grid" markdown>

<div class="feature-card" markdown>
### :material-chat: Join Discord
[discord.gg/aFS3ZfScHM](https://discord.gg/aFS3ZfScHM) &mdash; community chat, Q&A, and guides
</div>

<div class="feature-card" markdown>
### :material-bug: Found a Bug?
[Open an Issue](https://github.com/maziggy/bambuddy/issues/new)
</div>

<div class="feature-card" markdown>
### :material-lightbulb: Feature Request?
[Start a Discussion](https://github.com/maziggy/bambuddy/discussions)
</div>

<div class="feature-card" markdown>
### :material-code-tags: Want to Contribute?
[Read Contributing Guide](https://github.com/maziggy/bambuddy/blob/main/CONTRIBUTING.md)
</div>

<div class="feature-card" markdown>
### :material-file-document-edit: Help with Docs or the Forum?
[See Want to Contribute](#want-to-contribute) or email [martin@bambuddy.cool](mailto:martin@bambuddy.cool)
</div>

</div>

---

<div style="text-align: center; margin-top: 3rem;" markdown>
<span style="opacity: 0.6;">Made with :heart: for the 3D printing community</span>
<br><br>
![Wiki Visitors](https://api.visitorbadge.io/api/visitors?path=http%3A%2F%2Fwiki.bambuddy.cool&labelColor=%23555555&countColor=%2379C83D&label=visitors&style=flat-square)
</div>
