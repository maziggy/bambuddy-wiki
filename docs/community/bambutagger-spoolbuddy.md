---
title: BambuTagger - SpoolBuddy
description: ESP32-S3 ESPHome NFC console and scale for Bambuddy — scan, weigh and assign filament spools without a Raspberry Pi
---

A community ESP32-S3 alternative to the Raspberry Pi [SpoolBuddy](../spoolbuddy/index.md), built on the open-source [ESPoolBuddy](https://github.com/CSchlipp/espoolbuddy) project. Instead of a Pi, a Linux image and a browser kiosk, it runs ESPHome firmware on a touchscreen board: hold a spool's NFC tag near the reader to identify it, load the spool into the AMS, and Bambuddy assigns and configures the slot automatically. Weighing comes from a load cell on the console or from a separate scale box.

![BambuTagger - SpoolBuddy console showing the AMS tab](/assets/bambutagger-spoolbuddy.png)

**Author:** [VID-PRO](https://github.com/VID-PRO)
**Repository:** [github.com/VID-PRO/BambuTagger-SpoolBuddy](https://github.com/VID-PRO/BambuTagger-SpoolBuddy)
**Website:** [bambutagger.de](https://www.bambutagger.de)
**License:** AGPL-3.0
**Status:** Independent community project, based on [ESPoolBuddy](https://github.com/CSchlipp/espoolbuddy)

---

## What it does

- **Scan and auto-assign** &mdash; scanning a tag linked to a known spool starts a 60-second window; load that spool into any AMS slot and the console assigns and configures it in Bambuddy. Removing a spool from an AMS slot is treated like a fresh scan.
- **Weigh and record** &mdash; a settled scale reading shows on the console; **Quick Weight** writes the remaining weight to the spool in Bambuddy and offers to archive an empty spool.
- **Add spools from tags** &mdash; unknown Bambu Lab RFID tags and OpenTag3D NTAGs are decoded into a new inventory spool; a newer Bambuddy backend also decodes OpenSpool and FilaMan tags.
- **Write NTAG tags** &mdash; writes OpenTag3D (v1 or v2) to NTAG213/215/216 stickers, optionally to two tags, and can offer a spool label afterwards.
- **Browse and manage** &mdash; inventory, AMS status and slot assignment, storage-location tags, smart-plug toggles, plate-clear prompts, WLED spool-search highlighting, and an embedded web UI.
- **Optional label printing** &mdash; prints spool labels to a Phomemo M220, Clabel CT221B or network Brother QL when the label printer package is configured.
- **ESPHome and Home Assistant** &mdash; appears as a normal ESPHome device with OTA updates from ESPHome or the web UI.

---

## Consoles

| Console | Screen | NFC reader | Scale |
|---|---|---|---|
| [WT32-SC01 Plus](https://github.com/VID-PRO/BambuTagger-SpoolBuddy/blob/main/docs/console-wt32sc01.md) | 3.5″ 480×320 | PN532 on SPI | HX711 or NAU7802 built in, or separate Scale |
| [Panda Touch](https://github.com/VID-PRO/BambuTagger-SpoolBuddy/blob/main/docs/console-pandatouch.md) | 5″ 800×480 | PN532 on I²C | NAU7802 built in, or separate Scale |
| [Sunton ESP32-8048S043](https://github.com/VID-PRO/BambuTagger-SpoolBuddy/blob/main/docs/console-esp32-8048s043.md) | 4.3″ 800×480 | PN532 on I²C | NAU7802 built in, or separate Scale |
| [Sunton ESP32-8048S070](https://github.com/VID-PRO/BambuTagger-SpoolBuddy/blob/main/docs/console-esp32-8048s070.md) | 7″ 800×480 | PN532 on I²C | NAU7802 built in, or separate Scale |
| [Lite](https://github.com/VID-PRO/BambuTagger-SpoolBuddy/blob/main/docs/console-lite.md) (Waveshare ESP32-S3-Touch-LCD-1.47) | 1.47″ 172×320 | PN532 on I²C | Separate Scale only |

The optional **[Scale](https://github.com/VID-PRO/BambuTagger-SpoolBuddy/blob/main/docs/scale.md)** is a separate ESP32-S3, HX711 and PN532 build with no display or direct Bambuddy connection. It pushes readings to one or more consoles by URL, so one weighing station can feed several displays. The WT32-SC01 Plus, Panda Touch and Sunton consoles run the same tabbed UI; the Lite runs a compact single-screen UI for scanning, weighing and assigning with almost no tapping.

---

## What you need

- A running Bambuddy instance reachable on your LAN.
- A Bambuddy [API key](../features/api-keys.md) with **Read Status** and **Manage Inventory**; add **Control Printer** for smart-plug toggles and plate-clear confirmation.
- A supported console board or the Scale build, plus a PN532 NFC module and, for weighing, a load cell with an HX711 or NAU7802 ADC.
- [ESPHome](https://esphome.io/guides/getting_started_command_line/) to build and flash the firmware. No repository clone is needed: each device YAML pulls the components and UI over the network at build time.

---

## Setup

1. Download your device's entry-point YAML from the repository: `espoolbuddy_console.yaml`, `espoolbuddy_console_pandatouch.yaml`, `espoolbuddy_console_esp32-8048s043.yaml`, `espoolbuddy_console_esp32-8048s070.yaml`, `espoolbuddy_console_lite.yaml`, or `espoolbuddy_scale.yaml`.
2. Create a `secrets.yaml` beside it with `wifi_ssid`, `wifi_password`, `bambuddy_backend_url`, `bambuddy_api_key` and `api_encryption_key` (generate one with `openssl rand -base64 32`).
3. Wire the board for your build, connect it over USB and run:

    ```bash
    esphome run <your-device-file>.yaml
    ```

4. Later updates can go over WiFi through ESPHome OTA or the embedded web UI's **System** page (GitHub release or a local `.ota.bin` upload).

The project's [setup guide](https://github.com/VID-PRO/BambuTagger-SpoolBuddy/blob/main/docs/setup.md) and [configuration reference](https://github.com/VID-PRO/BambuTagger-SpoolBuddy/blob/main/docs/configuration.md) cover wiring, pinouts, flashing and every tunable option. The README also includes an honest [comparison with the official SpoolBuddy](../spoolbuddy/index.md) (or see the [project's comparison page](https://github.com/VID-PRO/BambuTagger-SpoolBuddy/blob/main/docs/comparison.md)).

---

## How it talks to Bambuddy

BambuTagger - SpoolBuddy uses Bambuddy's public [REST API](../reference/api.md) with an `X-API-Key` header and registers itself as a SpoolBuddy device under **Settings → SpoolBuddy**. It calls the `/api/v1/spoolbuddy/*` device, NFC and scale endpoints, along with the inventory, printer-status, smart-plug and WLED spool-search routes. No server-side changes or internal endpoints are needed, and it works with either Bambuddy's built-in inventory or Spoolman (proxied by Bambuddy).

As an ESP32 device it does not accept SSH, so Bambuddy's SSH-based remote management and real NFC/scale diagnostics do not apply; updates go through ESPHome or the web UI instead. The full list of endpoints it calls is in the project's [API reference](https://github.com/VID-PRO/BambuTagger-SpoolBuddy/blob/main/docs/api-reference.md).

---

## Support

Issues, feature requests and build questions belong on the [project's GitHub repository](https://github.com/VID-PRO/BambuTagger-SpoolBuddy/issues). The Bambuddy team doesn't maintain it.

For Bambuddy-side questions (API keys, SpoolBuddy settings, inventory, Spoolman), the [Discord](https://discord.gg/aFS3ZfScHM) is the right place to ask.
