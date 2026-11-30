---
title: Bambuddy Cert Installer
description: macOS menu bar app that adds Bambuddy's Virtual Printer certificate to OrcaSlicer and Bambu Studio
---

# Bambuddy Cert Installer

A macOS menu bar app that adds Bambuddy's Virtual Printer certificate to OrcaSlicer and Bambu Studio. Both slicers then trust the virtual printer. It does the step the [Virtual Printer documentation](../features/virtual-printer.md#certificate-installation) describes as manual: appending the CA to the slicer's `printer.cer`.

It does not control Bambuddy or read printer data, and it uses no API key of its own. It makes one request, for the CA certificate from `/api/v1/virtual-printers/ca-certificate`. If Bambuddy Tray is installed, it reuses the address and API key Tray has saved. Everything else happens on your Mac.

**Author:** [Fermium Ltd](https://fermium.ltd.uk)
**Repository:** [github.com/Fermium/bambuddy-cert-installer](https://github.com/Fermium/bambuddy-cert-installer)
**Website:** [fermium.ltd.uk/apps/bambuddy-cert-installer](https://fermium.ltd.uk/apps/bambuddy-cert-installer)
**License:** MIT
**Status:** Independent community project, not affiliated with Bambu Lab

---

## What it does

- **Finds Bambuddy.** It sends the same printer search the slicers use (UDP 2021), which Bambuddy's virtual printer answers. If nothing answers, it tries Bambuddy Tray's address, then `bambuddy.lan` and `bambuddy.local`. You can also type an address.
- **Checks the certificate.** It must be a single certificate, match the fingerprint Bambuddy sends, and not have expired. The first time, you compare the fingerprint with the one on Bambuddy's **Settings &rarr; Virtual Printer** page and trust it. After that, the app refuses any other certificate until you trust the new one.
- **Adds it to each slicer.** The slicers read printer certificates only from a file inside their own app, and changing that file breaks the app's signature. So after adding the certificate, the app re-signs the slicer on your Mac and keeps its entitlements.
- **Can undo it.** Before its first change to a slicer, the app takes a snapshot of what re-signing touches, about 300 MB per slicer. **Undo** restores it, original signature included. If an add fails, the snapshot is restored for you.
- **Adds it again after updates.** A slicer update puts back the slicer's own file. For slicers you added the certificate to, the app adds it again once the update has finished and the slicer is closed. You can turn this off in Settings.

---

## What you need

- macOS 15 or later.
- OrcaSlicer and/or Bambu Studio in an Applications folder.
- A Bambuddy instance with a Virtual Printer set up, reachable from your Mac.

---

## Install

With Homebrew:

```bash
brew trust fermium/tap
brew install --cask fermium/tap/bambuddy-cert-installer
```

Or use the download link on the [project page](https://fermium.ltd.uk/apps/bambuddy-cert-installer). Releases are also on the [GitHub releases page](https://github.com/Fermium/bambuddy-cert-installer/releases).

---

## Use

1. Open the app. A shield appears in the menu bar. Click it.
2. Compare the fingerprint shown with the one on Bambuddy's **Settings &rarr; Virtual Printer** page, then trust it.
3. Quit the slicer, then click **Add** next to it. The first time, macOS may ask you to allow the app under **System Settings &rarr; Privacy & Security &rarr; App Management**.
4. Open the slicer. It now trusts Bambuddy's virtual printer.

Right-click the shield, or click the gear in the popover, for Settings: the Bambuddy address, the trusted fingerprint (with **Forget**), the automatic re-add, open at login, and the space the snapshots use.

---

## Things to know

- Re-signing makes the slicer ad hoc signed, so it is no longer notarized. Gatekeeper refuses a downloaded app in that state, so the app also removes the slicer's download (quarantine) flag. macOS may ask again for permissions such as local network access.
- Quit a slicer before changing it.
- Each Bambuddy install has its own CA. If you move to a new Bambuddy, trust the new certificate in the app and add it again.

---

## Support

Issues, feature requests and questions about the app belong on the [project's GitHub repository](https://github.com/Fermium/bambuddy-cert-installer/issues). The Bambuddy team doesn't maintain it.

For Bambuddy-side questions, the [Discord](https://discord.gg/aFS3ZfScHM) is the right place to ask.
