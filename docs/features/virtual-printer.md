---
title: Virtual Printer
description: Bambuddy poses as a Bambu Lab printer on your network so Bambu Studio / OrcaSlicer can send prints to it. Modes — File Manager, Review, Queue (with optional auto-dispatch, force-color-match, save-AMS-mapping, and G-code injection), and Proxy. Personal access codes per user.
keywords:
  - virtual printer
  - bambu studio
  - orca slicer
  - send to printer
  - print queue
  - queue mode
  - auto dispatch
  - force color match
  - save ams mapping
  - ams slot
  - gcode injection
  - g-code injection
  - filament color
  - colour match
  - proxy mode
  - tailscale
  - ssdp
  - setup check
  - diagnostic
  - ca certificate
  - file manager
  - personal access code
  - certificate script
---

# Virtual Printer

> Send prints to Bambuddy directly from Bambu Studio or OrcaSlicer — even when your real printer is busy, offline, or doesn't exist yet.

<div class="grid cards" markdown>

-   :material-folder-upload: **Collect Files**

    Send prints to Bambuddy's File Manager without starting them.

-   :material-playlist-plus: **Queue Building**

    Build up a print queue before your printer is available.

-   :material-printer-3d: **Print Farm Prep**

    Prepare jobs to distribute across multiple printers.

-   :material-wan: **Remote Slicing**

    Slice on one computer, send to Bambuddy running elsewhere.

-   :material-cloud-print: **Remote Printing**

    Print from anywhere via Proxy Mode.

</div>

[Install Bambuddy :material-arrow-right:](../getting-started/installation.md){ .md-button .md-button--primary }
[How it works :material-arrow-down:](#overview){ .md-button }

![Virtual Printer Settings](../assets/settings-virtual-printer.png){ .screenshot }

## Overview

The Virtual Printer feature allows Bambuddy to emulate one or more Bambu Lab printers on your network. This enables you to send prints directly from Bambu Studio or OrcaSlicer to Bambuddy, even without a physical printer connected.

You can create **multiple virtual printers**, each with its own dedicated IP address, mode, printer model, and access code. Each virtual printer runs completely independent services (FTP, MQTT, SSDP, Bind).

When enabled, each virtual printer:

- Can be discovered automatically via SSDP (same LAN) or added manually by IP (VPN, remote, Docker bridge)
- Accepts print jobs over secure TLS connections (MQTT + FTP)
- Stores files in the File Manager, holds them for review first, or adds them to the print queue
- Works with the same workflow as sending to a real Bambu Lab printer
- Runs on its own dedicated bind IP with independent services

## Modes

The virtual printer supports four modes:

| Mode | Description |
|------|-------------|
| **File Manager** | Files are stored in the virtual printer's [File Manager folder](#where-files-go). Nothing is archived until a file is printed. |
| **Review** | Files wait as **pending uploads** on the File Manager page until someone adds them to the File Manager or discards them. |
| **Queue** | Files are stored in the File Manager and a print queue job is made from each. The job goes to the **Target Printer**, or with **Any available &lt;model&gt;** to the first free printer of that model; the archive is made when the job prints. Four optional toggles:<ul><li>**Auto-dispatch** (on by default) — incoming prints start automatically when a printer is free; turn it off to require manual dispatch.</li><li>**Force color match** (off by default) — the scheduler refuses to dispatch onto a printer that does not have the exact filament type and colour loaded. Without it, the queue uses model-only matching and may pick a printer with the wrong colour.</li><li>**Save AMS mapping** (off by default) — keeps the AMS slots the slicer itself resolved, instead of letting Bambuddy re-derive them from the file's filament type and colour. See [below](#queue-mode-save-ams-mapping).</li><li>**G-code injection** (off by default) — opts this VP's incoming Send / Print jobs into the per-model [auto-print G-code injection](print-queue.md#auto-print-g-code-injection), applying the start/end snippets configured for the target printer's model.</li></ul> |
| **Proxy** | Forwards traffic directly to a real printer (remote printing) |

![A Queue mode virtual printer showing the Auto-dispatch, Force color match, and G-code injection toggles](../assets/virtual-printer-queue-mode.png){ .screenshot .centered }

Older versions called these modes **Immediate** (or **Archive**) and **Print Queue**; existing virtual printers were switched to File Manager and Queue mode on upgrade, and archives made before stay where they are.

The first three are **server modes** — Bambuddy runs its own FTP/MQTT servers and receives files locally. **Proxy mode** is different — Bambuddy uses transparent TCP proxying to forward traffic to a real printer, with end-to-end TLS between the slicer and printer for most protocols.

### Where files go

Each server-mode virtual printer has a **File Manager folder** setting on its card. By default it is the shared top-level folder **Virtual Printer** (listed as *Virtual Printer (shared)*); pick another File Manager folder to keep one virtual printer's files apart. External folders are not offered: a mounted folder refuses a second file of the same name, and slicers send the same name again and again. If the chosen folder is deleted, files go to the shared folder. In Review mode, approved files land there.

In Queue mode one more switch decides what happens to the file:

- **Remove from File Manager once it prints** (off by default) — the file leaves the File Manager when its print starts; the archive keeps its own copy. Off, the job prints the File Manager file and it stays there.

See [Files from a Virtual Printer](file-manager.md#files-from-a-virtual-printer) for the pending uploads and who may approve them.

### Target Printer in Queue mode

In Queue mode the **Target Printer** decides where jobs go:

- a printer — every job goes to that printer
- **Any available &lt;model&gt;** (the first entry) — each job goes to the first free printer of the virtual printer's model. There is no fixed printer then, so there is no [live mirror](#live-target-printer-mirror); the access code stays as it was

In File Manager and Review mode the first entry is **None**.

!!! tip "Server modes with a target printer mirror its live state to the slicer"
    When you set a **target printer** on a File Manager / Review / Queue VP, the slicer sees the target's live AMS slots, FTS / dual-extruder routing, k-profiles, nozzle / temperature state, the camera stream, and the progress of whatever it is currently printing — same view a direct slicer connection would get, but with Bambuddy's queue / archive / review workflow on the receiving end, and with the **Send** button still available while the printer is busy. AMS load / dry / calibration commands from the slicer pass through to the real printer too. See [Live target-printer mirror](#live-target-printer-mirror) for setup and the access-code rule (Bambuddy auto-derives the VP's access code from the target so the bridge can authenticate; the field becomes read-only in the card once a target is picked). If you don't set a target, the VP behaves as a pure file receiver with no live data — which is fine if you only need to collect files.

    Deleting the target printer deletes the VP with it.

## Connecting a slicer as a user

With [user authentication](authentication.md) on, every user has a **personal access code**. Entered in the slicer instead of a virtual printer's own access code, it signs the user in, and Bambuddy knows that what arrives was sent by them: the File Manager file, the pending upload and the queue job belong to that user, and [jobs that wait for review](authentication.md#jobs-that-wait-for-review) wait for theirs too. A file approved from review stays the sender's.

The virtual printer checks at every sign-in whether the user may send to it, so deactivating someone, removing a permission or replacing a code takes effect at the next sign-in:

| Needed | When |
|---|---|
| an active account | always |
| **library:upload** | every server mode |
| **queue:create** | Queue mode |
| **printers:read**, and the printer in the user's [printer access](authentication.md#printer-access) | the virtual printer has a target printer |

Through the [live mirror](#live-target-printer-mirror), a slicer signed in with a personal code sees the target printer, but its commands (stop, pause, G-code, AMS) only reach the real printer if the user has **printers:control** for it, and the camera view needs **camera:view**.

A personal code has 8 digits, like a printer's, and is never the same as another user's, a virtual printer's or a printer's code. You see and change your own in the **Slicer access code** card at the top of **Settings → Virtual Printer** (**Show code**, **Copy code**, **New code**), or on the [Connect slicer](#the-connect-slicer-page) page. A new code replaces the old one at once: bind the virtual printer in your slicer again with it.

Personal codes don't work in Proxy mode, whose sign-in goes to the real printer. Five wrong codes within a minute from one address block further sign-ins from it for the rest of that minute (FTP, MQTT and the camera alike).

### The Connect slicer page

Users don't need Settings access to set up their slicer. The **Connect slicer** page has everything they enter there:

- their personal access code, which they can show, copy or replace with a new one
- the enabled virtual printers they may send to with it, each with its **address**, **serial number** and **model** (in case the slicer asks), where their files go (File Manager, review, a printer's queue, or the first free printer of a model) and whether the slicer shows a printer's live status
- the slicer certificate and its installer (see [Certificate Installation](#certificate-installation))
- instructions from the administrator, if any

Open it from the person icon at the bottom of the sidebar (**Connect slicer**; the same menu holds **Change password**), or send users its link: `http://<your-bambuddy>/connect-slicer`. The page lists exactly the virtual printers the sign-in accepts the user's code for.

To add instructions, for example "connect to the VPN first", go to **Settings → Virtual Printer** and write them in the **Connect slicer** card, in Markdown. They appear at the top of the page for every user.

With authentication off there are no personal codes: the page says so, and the slicer uses a virtual printer's own access code from **Settings → Virtual Printer**.

---

## Required Ports

!!! tip "You don't usually need to configure these"
    The installer and UI handle port setup automatically. This table is reference for advanced setups, firewall rules, or Docker networking — safe to skim on a first read.

Each virtual printer uses these ports on its dedicated bind IP:

| Service | Port | Protocol | Purpose |
|---------|------|----------|---------|
| Bind | 3000, 3002 | TCP | Slicer bind/detect handshake (required for all modes) |
| SSDP | 2021 | UDP | Printer discovery (same LAN only, not needed for VPN/remote) |
| MQTT | 8883 | TCP/TLS | Printer communication |
| File Transfer / Camera | 6000 | TCP/TLS | Proxy mode: verify job & file upload tunnel. Server modes with an A1 / P1 target printer: the slicer's camera view (chamber image), through the camera bridge described below. |
| RTSP Camera | 322 | TCP/TLS | Camera streaming for X1/X2/H2/P2 series. In proxy mode the RTSPS session is passed through to the real printer. In server modes with a target printer, a **camera bridge** answers instead: it ends the slicer's TLS with the virtual printer's certificate, opens its own TLS connection to the printer and signs in there with the printer's access code. That is what lets the camera work with a [personal access code](#connecting-a-slicer-as-a-user). |
| FTPS | 990 | TCP/TLS | File transfer control |
| FTP Data | 10 ports per VP, from 50000 | TCP | File transfer passive data — a non-overlapping slice per VP ([#1646](https://github.com/maziggy/bambuddy/issues/1646)). The slice follows the virtual printer's internal id, not its position in the list: id 1 → 50000-50009, id 2 → 50010-50019, and so on up to 50999. After deleting and re-creating virtual printers, a VP's slice can lie above 50029: open the ranges for the ids you have. Proxy mode still uses 50000-50100. |
| Auxiliary | 2024-2026 | TCP | Proxy mode only: proprietary ports some models use (Bambu Studio needs 2024 to print, OrcaSlicer also 2025). |

!!! note "Dual Bind Ports"
    Different versions of BambuStudio and OrcaSlicer use different ports for the bind/detect handshake. Bambuddy listens on **both 3000 and 3002** to support all slicer versions.

!!! note "Port 990"
    The FTP server binds directly to port 990 (the standard FTPS port). This requires the `CAP_NET_BIND_SERVICE` capability for the process, or running as root.

    The Docker image and the install scripts set this up for you. **A hand-written systemd unit does not** — if you created `/etc/systemd/system/bambuddy.service` yourself, check it contains `AmbientCapabilities=CAP_NET_BIND_SERVICE`. Without it the virtual printer's sockets never open and the slicer never finds it, while the rest of Bambuddy works normally. Bambuddy's own **Diagnose** button on the virtual printer card reports this directly.

---

## Certificate Installation

!!! info "Required Step"
    Bambu Studio and OrcaSlicer require that printers use TLS encryption, with a certificate that matches what's listed in a `printer.cer` file.
    Bambuddy virtual printers use TLS encryption with a self-signed CA certificate, which must be appended to `printer.cer`.
    If the Bambuddy certificate isn't present in `printer.cer`, the slicer may show an error like `Connect <printer name> failed! [SN:<###>, code=-1]` when attempting to connect to Bambuddy virtual printers.
    The location of `printer.cer` varies by platform and install method but the process is otherwise similar.
    Upgrading or reinstalling the slicer will likely overwrite any changes to `printer.cer`. On Windows the certificate script below adds it again by itself; elsewhere, run the script (or the manual steps) again.

### The easy way: the certificate script

Bambuddy builds a script with its certificate written into it, for Bambu Studio and OrcaSlicer. It needs no connection to Bambuddy and no API key.

1. Go to **Settings → Virtual Printer**, or, without Settings access, to the [Connect slicer](#the-connect-slicer-page) page
2. In the **Slicer certificate** card, under **Add it to the slicer automatically**, click **Windows** or **Linux / macOS**
3. Run it:
    - **Windows** — double-click `bambuddy-slicer-cert.cmd` and confirm the administrator prompt. If Windows SmartScreen warns about a downloaded file, choose **More info → Run anyway**. The script also installs a scheduled task (running as SYSTEM at startup, at logon and every hour) that adds the certificate again after a slicer update. The task only changes slicers installed under Program Files; for one installed elsewhere, run the script again after an update. `bambuddy-slicer-cert.cmd /uninstall` removes the task; the certificate stays in the slicer.
    - **Linux / macOS** — `bash bambuddy-slicer-cert.sh`. It asks for your password (sudo) when a slicer is installed system-wide. Run it again after a slicer update.
4. Restart the slicer

The script finds the slicers' `printer.cer` files on its own: package installs (`/usr`, `/opt`), Flatpak (system and user), AppImages extracted to a `squashfs-root` folder, and `/Applications` on macOS; on Windows, Program Files and the per-user `%LOCALAPPDATA%\Programs`. For each file it:

- keeps a copy of the original next to it, as `printer.cer.before-bambuddy`
- changes nothing if the certificate is already there
- removes an earlier issue of the same certificate (same name, other dates), which the slicer would otherwise use instead. A certificate named plainly `Virtual Printer CA` is left alone: older Bambuddy installs all used that name, and it may belong to another one

An AppImage itself can't be changed. The Linux script lists any it finds and tells you to extract it once (`./<slicer>.AppImage --appimage-extract`), run the script again, and start the slicer from `./squashfs-root/AppRun` from then on.

On macOS, if a change fails, allow your terminal under **System Settings → Privacy & Security → App Management** and run the script again. Changing a file inside a signed app can also make macOS refuse to start it; the community [Bambuddy Cert Installer](../community/bambuddy-cert-installer.md) app re-signs the slicer after the change.

If you add the certificate by hand instead, make sure it starts on a line of its own: OrcaSlicer's `printer.cer` has no line break at its end, and a certificate pasted straight after it breaks the last one already there. The script takes care of this.

To check the result, see [Step 3](#step-3-verify-the-append-worked).

### Doing it by hand

The steps below do the same as the script.

### Step 1: Get the CA Certificate

You need to get the Bambuddy certificate file. The easiest way is to download it from the Bambuddy UI - no command line needed:

1. Go to **Settings → Virtual Printer**, or, without Settings access, to the [Connect slicer](#the-connect-slicer-page) page
2. In the **Slicer certificate** card, click **Download** to save `bambuddy-virtual-printer-ca.crt`, or **Copy** to put the PEM text on your clipboard
3. The card also shows the certificate's **SHA-256 fingerprint**, so you can verify later that the slicer has the right one using `openssl` commands below

All virtual printers for a given Bambuddy instance will share the same certificate, and it is generated automatically the first time you open the Virtual Printer settings, so you do **not** need to enable a virtual printer first.

!!! note "Getting it from the filesystem directly"
    You can copy the Bambuddy CA certificate file from Bambuddy's data directory:

    - **Native install**: `virtual_printer/certs/bbl_ca.crt`
    - **Docker**: `docker cp bambuddy:/app/data/virtual_printer/certs/bbl_ca.crt ./bambuddy-virtual-printer-ca.crt`

### Step 2: Append the Bambuddy CA Certificate to Slicer

The slicer's `printer.cer` file contains preconfigured CA certificates for communicating with printer hardware.
In order for the slicer to successfully communicate with Bambuddy's virtual printers, you need to **append** the self-signed Bambuddy certificate to this file.
Avoid removing the original certificates from the file to ensure that connections to physical printers will still work.

This process of appending the Bambuddy certificate to `printer.cer` will need to be repeated whenever:

- **First-time setup** - append the Bambuddy CA certificate as in these instructions
- **After slicer updates** - updates may revert to the original certificate file, requiring you to append again
- **New Bambuddy installation** - each Bambuddy install generates a new CA
- **Switching Bambuddy hosts** - each host has its own CA (unless you [share the CA](#multiple-bambuddy-hosts))

!!! note ""
    The slicer's printer connection certificates are completely separate from the system TLS keyring.

!!! tip "When possible, use terminal commands, not a text editor"
    Some GUI text editors (TextEdit on macOS and Notepad on Windows) will often re-encode and mangle PEM files,
    which can break the file and cause the slicer to spuriously fail printer connections.
    Avoid this by using the provided terminal commands instead, or by using a better text editor if doing it by hand.

#### macOS

Once you've downloaded the Bambuddy CA certificate using the above instructions,
you will append the Bambuddy certificate onto `printer.cer` using the commands listed below.

An alternative is to manually append the Bambuddy certificate to `printer.cer` with a text editor like BBEdit, Sublime Text, or VS Code, but avoid using TextEdit, which can mess with line endings or insert smart quotes.

**macOS - OrcaSlicer:**

```bash
# save a backup of printer.cer
cp -v /Applications/OrcaSlicer.app/Contents/Resources/cert/printer.cer \
  /Applications/OrcaSlicer.app/Contents/Resources/cert/printer.cer.bak

# ensure printer.cer has a trailing newline to avoid mangled formatting
sed -i '' '$a\' /Applications/OrcaSlicer.app/Contents/Resources/cert/printer.cer

# append bambuddy cert to printer.cer
cat ~/Downloads/bambuddy-virtual-printer-ca.crt \
  >> /Applications/OrcaSlicer.app/Contents/Resources/cert/printer.cer
```

Then **fully quit and relaunch the slicer** (Cmd+Q on macOS, not the red X).

**macOS - Bambu Studio:**

```bash
# save a backup of printer.cer
cp -v /Applications/BambuStudio.app/Contents/Resources/cert/printer.cer \
  /Applications/BambuStudio.app/Contents/Resources/cert/printer.cer.bak

# ensure printer.cer has a trailing newline to avoid mangled formatting
sed -i '' '$a\' /Applications/BambuStudio.app/Contents/Resources/cert/printer.cer

# append bambuddy cert to printer.cer
cat ~/Downloads/bambuddy-virtual-printer-ca.crt \
  >> /Applications/BambuStudio.app/Contents/Resources/cert/printer.cer
```

Then **fully quit and relaunch the slicer** (Cmd+Q on macOS, not the red X).

#### Linux

The location of `printer.cer` can vary depending on distro and/or install method.
You can use `find` to search for it across your local filesystem:

```bash
find / -name printer.cer 2>/dev/null
```

Example locations include:

- `/usr/share/OrcaSlicer/resources/cert/printer.cer`
- `/opt/bambustudio-bin/resources/cert/printer.cer`
- `/var/lib/flatpak/app/com.orcaslicer.OrcaSlicer/current/active/files/share/OrcaSlicer/cert/printer.cer`
- etc...

!!! tip "AppImage installs: extract/modify the filesystem image and run by hand"
    AppImage stores the Bambu Studio filesystem in a compressed image.
    In order to run with a modified `printer.cer`, you can extract the filesystem,
    edit `printer.cer` in the extracted tree, then run Bambu Studio by executing `AppRun` from then on:

    ```bash
    # extract the filesystem:
    ./Bambu_Studio_linux_*.AppImage --appimage-extract

    # find the file and proceed with appending to it:
    find squashfs-root/ -name printer.cer
    ```

    From now on, you will want to run Bambu Studio from the extracted filesystem like this:

    ```bash
    ./squashfs-root/AppRun
    ```

Once you've found the location of `printer.cer`, you can append the Bambuddy certificate like this:

```bash
CERT_PATH=/my/path/to/resources/cert/printer.cer

# save a backup
cp -v $CERT_PATH ${CERT_PATH}.bak

# ensure printer.cer has a trailing newline to avoid mangled formatting
sudo sed -i '$a\' $CERT_PATH

# append bambuddy cert to printer.cer
sudo tee -a $CERT_PATH < bambuddy-virtual-printer-ca.crt
```

After updating `printer.cer`, fully quit and relaunch the slicer.

#### Windows

Open `printer.cer` from one of the following locations in a good text editor like `Notepad++` or `VS Code`. Do not use Notepad which will mangle the file. Save an unedited backup to ensure you can still connect to physical printers if there's a problem.

- **Bambu Studio:** `C:\Program Files\Bambu Studio\resources\cert\printer.cer`
- **OrcaSlicer:** `C:\Program Files\OrcaSlicer\resources\cert\printer.cer`

After opening the file:

1. Save a backup copy to e.g. `printer.cer.bak`
2. Go to the end of the file
3. Paste the entire contents of `bambuddy-virtual-printer-ca.crt` after the last `-----END CERTIFICATE-----`
4. Save the file
5. Fully restart the slicer

### Step 3: Verify the Append Worked

If the Bambuddy certificate is missing or invalid, connecting the slicer to a virtual printer can fail with a generic connection error like `Connect <printer name> failed! [SN:<###>, code=-1]` (a wrong clock on the slicer's computer gives the same error, see [TLS Connection Failed](#tls-connection-failed-error-1)).
In a macOS or Linux terminal, you can check the `printer.cer` content with a command like this, which prints a summary of all certificates in the file:

```bash
while openssl x509 -noout -subject -dates -sha256 -fingerprint; do :; done < \
  /my/path/to/printer.cer
```

You should see multiple entries like this:

```
subject=C=CN, O=BBL Technologies Co. Ltd, CN=BBL CA2 RSA
notBefore=Jun 17 01:38:08 2025 GMT
notAfter=Jun 17 01:38:08 2050 GMT
sha256 Fingerprint=[...]
[...other "BBL Technologies" entries...]
subject=CN=Virtual Printer CA D55808BE
notBefore=... 2026 GMT
notAfter=... 2046 GMT
sha256 Fingerprint=...should match Bambuddy UI...
```

As seen above, the last entry is the `Virtual Printer CA` that we appended. The printed Fingerprint for that entry can be compared with the fingerprint shown in the Bambuddy Virtual Printer UI.
The characters after the name identify the Bambuddy instance that issued the certificate, so two instances' certificates can be told apart in the same file.
A certificate generated by an older Bambuddy has no such suffix and reads just `CN=Virtual Printer CA`.

If the command doesn't work or the output doesn't match up, here are some possible solutions:

- **Error message**: If `openssl x509` returns an error, the cert file is likely malformed from the edit.
    A common problem may just be that there are `-----END CERTIFICATE-----` and `-----BEGIN CERTIFICATE----` headers on the same line.
    This problem can be fixed by manually editing the file in a text editor.
    Worst case, restore from `printer.cer.bak` and try again.
- **Subject and Issuer aren't `Virtual`**: The `subject` and `issuer` should both start with `Virtual Printer CA`.
    For example if you instead see `BBL Technologies Co.` or similar, then maybe the Bambuddy cert wasn't appended to the file yet?
- **Two entries named plain `Virtual Printer CA`**: If you use two Bambuddy instances and appended both of their certificates, and both read exactly `CN=Virtual Printer CA` with no identifier after it, then only one of the two virtual printers will connect — the slicer finds the first certificate of that name and never tries the second.
    Both were issued by an earlier version of Bambuddy.
    Upgrade both instances, then on one of them delete `bbl_ca.crt` and `bbl_ca.key` from the `virtual_printer/certs/` directory in Bambuddy's data folder and restart it: a new certificate is issued with an identifier in its name.
    Remove that instance's old entry from `printer.cer` and append the new one, which you can download again from **Settings → Virtual Printer → Slicer certificate**.
- **Fingerprint doesn't match**: The `sha256 Fingerprint=...` line above should match the `SHA-256: ...` fingerprint shown on Bambuddy's **Settings → Virtual Printer → Slicer certificate** card.
    If the two don't match, then maybe you have an old copy that Bambuddy has since regenerated, or a copy from a different Bambuddy instance.
    The above command is printing the last certificate from the file, so it may be further up.
    If you can't find a `printer.cer` file on your system, then it's possible that Bambu Studio is just using the host CA bundle.

On Linux, if `printer.cer` has been updated you're still seeing problems, then maybe the slicer is using the system CA bundle rather than `printer.cer`.
You can try one of the following to add the Bambuddy certificate to the system CA store - but note that this will effectively add Bambuddy as a trusted CA for other host applications, like the browser:

Debian / Ubuntu / Mint / Raspberry Pi OS:

```bash
sudo cp bambuddy-virtual-printer-ca.crt /usr/local/share/ca-certificates/bambuddy-ca.crt   # extension MUST be .crt
sudo update-ca-certificates
```

Fedora / RHEL / openSUSE:

```bash
sudo cp bambuddy-virtual-printer-ca.crt /etc/pki/ca-trust/source/anchors/bambuddy-ca.crt
sudo update-ca-trust
```

Arch:

```bash
sudo trust anchor --store bambuddy-virtual-printer-ca.crt
```

Then **fully quit and relaunch** the slicer.

### Multiple Bambuddy Hosts

Each Bambuddy installation generates its own unique CA certificate. You can deal with this by either adding each Bambuddy instance's certificate to `printer.cer`, or sharing the same CA keypair (`bbl_ca.crt` + `bbl_ca.key`) across the Bambuddy instances.

**Option 1: Share the CA (Recommended)**

Copy the `certs/` directory from one Bambuddy instance to the other(s):

```bash
# Copy certs from host1 to host2
scp -r host1:/path/to/virtual_printer/certs/ host2:/path/to/virtual_printer/
```

Restart Bambuddy on `host2`. All Bambuddy instances will use the same CA keypair, avoiding the need to append multiple certificates at the slicer.

**Option 2: Update Certificate When Switching Hosts**

Download the CA certificate from each Bambuddy instance, and add them all to the `printer.cer` file, one after the other.
You can check the content of `printer.cer` by running the following command and comparing the listed per-cert fingerprints with the fingerprint displayed in the Virtual Printer settings UI on each Bambuddy instance:

```bash
while openssl x509 -noout -subject -dates -sha256 -fingerprint; do :; done < \
  /my/path/to/printer.cer
```

### Certificate Persistence

The CA is generated once and persists across Bambuddy restarts. In Docker, keep the certs on a volume so a container recreate (or a switch between Docker and a native install) reuses the same CA instead of regenerating it — which would otherwise force you to re-append the new CA at every slicer:

```yaml
volumes:
  - ./virtual_printer:/app/data/virtual_printer
```

---

## :material-shield-lock: Tailscale Integration (Optional)

!!! info "Host-level Tailscale, surfaced on the VP card"
    Tailscale integration is **opt-in per VP** (default: off). When you flip the
    **Tailscale integration** toggle on a virtual printer card, Bambuddy reads the
    **host's** Tailscale identity from the local tailscaled daemon and shows the
    host's `100.x.x.x` IP and MagicDNS hostname inline on that card — so you know
    which address to paste into your slicer when it's running on a different network
    than Bambuddy. The Tailscale identity is **host-level**: every VP on the same
    Bambuddy install shares the same IP and FQDN. The per-VP toggle controls whether
    the address is displayed on that card, nothing more.

### What this gives you

**Secure remote slicer access**: when your slicer machine and the Bambuddy host are
on the same tailnet, the slicer reaches Bambuddy over a private, end-to-end
WireGuard-encrypted tunnel — without port forwarding, DDNS, reverse proxies, or
exposing anything to the public internet. The slicer connects to Bambuddy's
`100.x.x.x` exactly like it would a real printer on the LAN.

!!! warning "Slicer-side caveat — CA import is still required"
    Two independent reasons make Tailscale's automatic-HTTPS feature unusable for the
    slicer → printer connection:

    1. Both **Bambu Studio** and **OrcaSlicer** validate printer TLS only against their
       bundled BBL CA store, not the system trust store. Even a valid Let's Encrypt
       cert would be rejected.
    2. Both slicers' **Add Printer** dialog only accepts an **IP address** — not a
       hostname. A Let's Encrypt cert is bound to a hostname (`your-host.<tailnet>.ts.net`);
       the slicer would compare it against the `100.x.x.x` IP it actually connected to
       and fail the hostname check, even if its trust store accepted the issuer.

    **You still need to [import Bambuddy's self-signed CA](#certificate-installation)
    into your slicer**, same as a LAN-mode install. Tailscale's role is **secure
    network reach** — not cert-import elimination.

### How it works

When at least one VP has the toggle enabled, Bambuddy invokes `tailscale status --json`
on the host, parses `Self.DNSName` and `Self.TailscaleIPs`, and renders the result on
the VP card as `100.x.x.x (your-host.<tailnet>.ts.net)` with a copy button. The status
is cached for 60 seconds.

Bambuddy itself does **not** join your tailnet — there is no Bambuddy-side sidecar
and no auth-key field in Bambuddy settings. The host running tailscaled is the
device in your tailnet; Bambuddy is just a process on that host reporting the
host's IP to the UI.

If you run multiple VPs on one Bambuddy install, they share the same host-level
Tailscale IP. Your slicer disambiguates them the same way it does on the LAN: by
the per-VP serial number written into each VP's SSDP record, plus a matching
slicer-side printer profile per VP.

### Setup — install Tailscale on the Bambuddy host

Bambuddy does not run Tailscale itself; it just *reads* `tailscale status` from the
host's tailscaled daemon. Setup is whatever Tailscale's normal install flow looks
like for your platform.

If you already have Tailscale running on the Bambuddy host and `tailscale status`
works, skip to **Setup — per VP** below. Otherwise pick your platform and follow
the install steps.

=== "Linux (Debian / Ubuntu / Mint / Raspberry Pi OS)"

    The official Tailscale install script auto-detects your distro and adds the
    upstream apt repository. Run it as root:

    ```bash
    curl -fsSL https://tailscale.com/install.sh | sh
    ```

    Then bring the daemon up and authenticate. The command prints a one-time
    login URL — open it in any browser to attach this host to your tailnet:

    ```bash
    sudo tailscale up
    ```

    Verify Bambuddy will see it:

    ```bash
    tailscale status        # should print at least your own 100.x.x.x line
    ```

    Bambuddy picks up the host's identity automatically the next time you flip
    a VP's Tailscale toggle on.

=== "Linux (Fedora / RHEL / CentOS)"

    Same install script — it auto-detects RPM-based distros and adds the dnf repo:

    ```bash
    curl -fsSL https://tailscale.com/install.sh | sh
    sudo tailscale up
    tailscale status
    ```

    On selinux-strict systems (RHEL 9 / Rocky / Alma) you may need to
    `sudo setsebool -P httpd_can_network_connect 1` if Bambuddy runs under a
    confined service unit; the default Bambuddy systemd unit is unconfined and
    doesn't need this.

=== "macOS"

    Tailscale ships as a Mac App Store app **and** a standalone CLI. Bambuddy
    needs the CLI to be reachable from the user running Bambuddy.

    **Easiest path — Homebrew (CLI + daemon, no App Store account needed):**

    ```bash
    brew install tailscale
    sudo brew services start tailscale
    sudo tailscale up
    tailscale status
    ```

    **App Store path:** install
    [Tailscale from the Mac App Store](https://apps.apple.com/app/tailscale/id1475387142),
    sign in, then open a terminal and run:

    ```bash
    /Applications/Tailscale.app/Contents/MacOS/Tailscale status
    ```

    If that works but plain `tailscale` doesn't, symlink the CLI somewhere in
    `$PATH` (so the user running Bambuddy can find it):

    ```bash
    sudo ln -s /Applications/Tailscale.app/Contents/MacOS/Tailscale /usr/local/bin/tailscale
    ```

=== "Windows"

    1. Download the MSI installer from
       [tailscale.com/download/windows](https://tailscale.com/download/windows)
       and run it.
    2. Sign in via the system-tray icon; the host attaches to your tailnet.
    3. Open PowerShell as the same user Bambuddy runs under and verify:

       ```powershell
       tailscale status
       ```

    The Tailscale MSI adds `tailscale.exe` to `PATH` for new shells; if
    Bambuddy was already running, restart it so it inherits the updated `PATH`.

=== "Docker (Bambuddy in container, Tailscale on host)"

    This is the **recommended** Docker path — install Tailscale on the host as
    one of the platforms above, then mount the host's tailscaled socket into the
    Bambuddy container so the container's `tailscale` CLI can talk to it.

    In `docker-compose.yml`:

    ```yaml
    services:
      bambuddy:
        # ...
        volumes:
          - /var/run/tailscale/tailscaled.sock:/var/run/tailscale/tailscaled.sock
    ```

    Tailscale itself runs **on the host**, not inside the Bambuddy container.
    Bambuddy logs a one-time hint at startup if it detects it's running inside
    Docker without this socket mounted.

    Run `tailscale status` from inside the container to confirm the socket mount
    works:

    ```bash
    docker exec bambuddy tailscale status
    ```

=== "Synology / TrueNAS / Unraid / QNAP"

    These NAS platforms ship Tailscale as a first-party package or community
    plugin — install it through the NAS UI rather than via the install script,
    so updates flow through the platform's package manager. After install, sign
    in and verify with `tailscale status` from the NAS shell. Then mount
    `/var/run/tailscale/tailscaled.sock` into the Bambuddy container exactly as
    in the Docker tab above.

    | Platform | Where to install Tailscale from |
    |---|---|
    | Synology DSM 7+ | [Package Center → Tailscale](https://tailscale.com/kb/1131/synology) (official) |
    | TrueNAS SCALE | Apps catalog → community "tailscale" app |
    | Unraid | Community Applications → "Tailscale" |
    | QNAP | App Center → QNAP Store → All Apps → "Tailscale" |

!!! tip "Authenticating without a browser on the host"
    On headless machines (Raspberry Pi, NAS, remote server) `sudo tailscale up`
    still prints a login URL — copy it to a browser on any other device on
    your network and sign in there. The host doesn't need a local browser.

!!! tip "Generate a reusable auth key"
    For unattended setups, generate an
    [auth key](https://login.tailscale.com/admin/settings/keys) in the Tailscale
    admin console and run `sudo tailscale up --authkey=tskey-...` instead — no
    interactive login required.

### Setup — install Tailscale on the slicer machine

Tailscale is a tunnel, not a tunnel-server — **both ends** need to be on the
tailnet. Install Tailscale on whichever machine runs Bambu Studio / OrcaSlicer
and sign it in to the **same Tailscale account** (or accept an invite to the
host's tailnet, if you split accounts).

=== "Windows (most slicer users)"

    1. Download the MSI from
       [tailscale.com/download/windows](https://tailscale.com/download/windows)
       and run it.
    2. Sign in via the system-tray icon — use the same Tailscale account as the
       Bambuddy host, or accept the host's tailnet invite.
    3. Open PowerShell and verify reachability to your Bambuddy host. Replace
       `100.x.x.x` with the IP shown on the Bambuddy VP card:

       ```powershell
       tailscale status
       ping 100.x.x.x
       ```

       A successful ping confirms the tunnel is up.

=== "macOS"

    Install from the
    [Mac App Store](https://apps.apple.com/app/tailscale/id1475387142)
    (recommended for desktop use — the menu-bar app handles sign-in and
    auto-reconnect), then sign in to the same tailnet as the Bambuddy host.

    Verify from Terminal:

    ```bash
    tailscale status
    ping 100.x.x.x
    ```

=== "Linux desktop"

    Use the same install script as the host:

    ```bash
    curl -fsSL https://tailscale.com/install.sh | sh
    sudo tailscale up        # sign in to the same tailnet as the Bambuddy host
    ping 100.x.x.x
    ```

=== "Phone / tablet (read-only access)"

    Tailscale's
    [iOS](https://apps.apple.com/app/tailscale/id1470499037) and
    [Android](https://play.google.com/store/apps/details?id=com.tailscale.ipn)
    apps both connect the device to your tailnet for browser access to the
    Bambuddy UI (`http://100.x.x.x:8000` or
    `http://your-host.<tailnet>.ts.net:8000`). The mobile apps are read-only as
    far as the Bambu slicer is concerned — there is no Bambu Studio / OrcaSlicer
    for mobile — but they're useful for monitoring prints away from home.

!!! tip "Same account, or shared node?"
    The simplest setup is to sign in to the **same Tailscale account** on both
    the Bambuddy host and the slicer machine — everything works automatically.
    If you'd rather keep them on separate accounts (e.g. work laptop), the
    Bambuddy admin can [share the Bambuddy node](https://tailscale.com/kb/1084/sharing)
    from their tailnet to your account — same effect, separate billing.

### Verify the connection works

Before you touch the slicer, confirm end-to-end reachability from the slicer
machine. Open a terminal / PowerShell on the **slicer machine** and run:

```bash
tailscale ping 100.x.x.x         # ICMP via tailnet
curl -k https://100.x.x.x:8000/  # Bambuddy web UI
```

- `tailscale ping` should show `pong` within a few ms once the direct path
  is established (it may briefly show `via DERP` first while NAT traversal
  negotiates — that's normal and still works).
- `curl -k` should return the Bambuddy login page HTML. The `-k` is needed
  only until you import Bambuddy's CA into the slicer machine (see
  [certificate installation](#certificate-installation)).

If both succeed, your slicer is ready to talk to Bambuddy over Tailscale.

### Setup — per VP

1. On the VP card, flip **Tailscale integration** on.
2. Within a few seconds, the card shows `100.x.x.x (your-host.<tailnet>.ts.net)`
   with a copy button.
3. Paste that `100.x.x.x` (or the MagicDNS hostname) into your slicer's
   **Add Printer** dialog.
4. (One-time) [import Bambuddy's CA](#certificate-installation) into the slicer if
   you haven't already.

### When Tailscale is the right choice

| You want… | Tailscale helps? |
|---|---|
| Print to Bambuddy from your laptop on another network | **Yes** — private tunnel, no port forwarding |
| Print from a friend's house or public wifi | **Yes** — tailnet reach is location-independent |
| Avoid exposing Bambuddy on the public internet | **Yes** — tailnet is private (CGNAT) |
| Eliminate the one-time CA import in Bambu Studio / Orca | **No** — slicer trusts only its bundled BBL CA |
| A separate Tailscale identity per VP | *Not today* — see roadmap below |

### Roadmap — per-VP Tailscale identities

A future release may register each VP as its own node in your tailnet (each with its
own `100.x.x.x` and `bambuddy-<vp>.<tailnet>.ts.net` MagicDNS hostname) so multiple
VPs are individually discoverable. That work is being scoped — track
[#701](https://github.com/maziggy/bambuddy/issues/701) and related issues.

### <a name="tailscale-troubleshooting"></a>Troubleshooting

#### Toggle is on but no Tailscale address shows on the card

Bambuddy couldn't reach tailscaled. Usual causes:

- **Native install**: `tailscale` is not in `$PATH` of the user running the Bambuddy
  service, or `tailscaled` is not running. Verify with `tailscale status` from the
  same shell environment Bambuddy runs under.
- **Docker**: the host's `/var/run/tailscale/tailscaled.sock` isn't mounted into the
  container. Bambuddy logs a one-time hint when it detects this — check the container
  log for the message starting *"Running in Docker but …"*.
- **Not logged in**: tailscaled is running but the host is not authenticated
  (`tailscale up` was never run, or the device was logged out). The status query
  returns an empty `DNSName` and Bambuddy treats Tailscale as unavailable.

#### Slicer still shows "untrusted cert" / "failed to connect"

Expected if you skipped the CA import. Both Bambu Studio and OrcaSlicer trust only
their bundled BBL CA store for printer-MQTT connections — system-trusted certs are
rejected regardless of how the slicer reaches the host. Import Bambuddy's CA into
the slicer [as described above](#certificate-installation), then connect to the
host's Tailscale IP.

#### FQDN copy button shows "Failed to copy"

`navigator.clipboard` is only available in secure contexts (HTTPS or `localhost`).
On plain HTTP Bambuddy falls back to a legacy `document.execCommand('copy')` path.
If both fail (very old browser, hostile extension), select the hostname manually
and copy with Ctrl/Cmd-C.

---

## Platform Setup

Choose your platform below for specific setup instructions.

### Linux (Native Installation)

Port 990 is a privileged port. The process needs `CAP_NET_BIND_SERVICE` to bind to it.

**For systemd services**, add to the service file:
```ini
AmbientCapabilities=CAP_NET_BIND_SERVICE
```

**For manual runs**, grant the capability to the Python binary:
```bash
sudo setcap cap_net_bind_service=+ep $(readlink -f $(which python3))
```

**Firewall rules (if using UFW):**

```bash
sudo ufw allow 3000/tcp  # Bind/detect
sudo ufw allow 3002/tcp  # Bind/detect
sudo ufw allow 2021/udp  # SSDP
sudo ufw allow 8883/tcp  # MQTT
sudo ufw allow 990/tcp   # FTPS
sudo ufw allow 6000/tcp  # File transfer tunnel
sudo ufw allow 322/tcp   # RTSP camera (X1/H2/P2)
sudo ufw allow 2024:2026/tcp  # Proprietary slicer ports (A1/P1S)
sudo ufw allow 50000:50099/tcp  # FTP passive data (10 ports per VP id from 50000; widen if your VP ids go above 10)
```

**Firewall rules (if using firewalld):**

```bash
sudo firewall-cmd --permanent --add-port=3000/tcp  # Bind/detect
sudo firewall-cmd --permanent --add-port=3002/tcp  # Bind/detect
sudo firewall-cmd --permanent --add-port=2021/udp  # SSDP
sudo firewall-cmd --permanent --add-port=8883/tcp  # MQTT
sudo firewall-cmd --permanent --add-port=990/tcp   # FTPS
sudo firewall-cmd --permanent --add-port=6000/tcp  # File transfer tunnel
sudo firewall-cmd --permanent --add-port=322/tcp   # RTSP camera (X1/H2/P2)
sudo firewall-cmd --permanent --add-port=2024-2026/tcp  # Proprietary slicer ports (A1/P1S)
sudo firewall-cmd --permanent --add-port=50000-50099/tcp  # FTP passive data (10 ports per VP id from 50000; widen if your VP ids go above 10)
sudo firewall-cmd --reload
```

---

### Docker (Linux)

Docker requires host networking for SSDP discovery to work.

**docker-compose.yml:**

```yaml
services:
  bambuddy:
    image: ghcr.io/maziggy/bambuddy:latest
    container_name: bambuddy
    network_mode: host  # Required for SSDP discovery
    cap_add:
      - NET_BIND_SERVICE  # Required for virtual printer proxy (port 990)
    volumes:
      - bambuddy_data:/app/data
      - bambuddy_logs:/app/logs
    environment:
      - TZ=Europe/Berlin
    restart: unless-stopped

volumes:
  bambuddy_data:
  bambuddy_logs:
```

!!! note "No iptables redirect needed"
    The FTP server binds directly to port 990 inside the container. With `network_mode: host`, no port mapping or iptables redirect is required.

**Firewall rules (if using UFW):**

```bash
sudo ufw allow 3000/tcp  # Bind/detect
sudo ufw allow 3002/tcp  # Bind/detect
sudo ufw allow 2021/udp  # SSDP
sudo ufw allow 8883/tcp  # MQTT
sudo ufw allow 990/tcp   # FTPS
sudo ufw allow 6000/tcp  # File transfer tunnel
sudo ufw allow 322/tcp   # RTSP camera (X1/H2/P2)
sudo ufw allow 2024:2026/tcp  # Proprietary slicer ports (A1/P1S)
sudo ufw allow 50000:50099/tcp  # FTP passive data (10 ports per VP id from 50000; widen if your VP ids go above 10)
```

**Firewall rules (if using firewalld):**

```bash
sudo firewall-cmd --permanent --add-port=3000/tcp  # Bind/detect
sudo firewall-cmd --permanent --add-port=3002/tcp  # Bind/detect
sudo firewall-cmd --permanent --add-port=2021/udp  # SSDP
sudo firewall-cmd --permanent --add-port=8883/tcp  # MQTT
sudo firewall-cmd --permanent --add-port=990/tcp   # FTPS
sudo firewall-cmd --permanent --add-port=6000/tcp  # File transfer tunnel
sudo firewall-cmd --permanent --add-port=322/tcp   # RTSP camera (X1/H2/P2)
sudo firewall-cmd --permanent --add-port=2024-2026/tcp  # Proprietary slicer ports (A1/P1S)
sudo firewall-cmd --permanent --add-port=50000-50099/tcp  # FTP passive data (10 ports per VP id from 50000; widen if your VP ids go above 10)
sudo firewall-cmd --reload
```

---

### Docker (macOS / Windows)

!!! warning "Limited Support"
    Docker Desktop on macOS and Windows doesn't support host network mode.
    SSDP discovery **will not work** — you must add the printer manually by IP.

Use bridge networking with port mapping:

```yaml
services:
  bambuddy:
    image: ghcr.io/maziggy/bambuddy:latest
    container_name: bambuddy
    cap_add:
      - NET_BIND_SERVICE
    ports:
      - "${PORT:-8000}:8000"           # Web UI
      - "3000:3000"                    # Bind/detect
      - "3002:3002"                    # Bind/detect (alt port)
      - "990:990"                      # FTPS
      - "6000:6000"                    # File transfer tunnel
      - "8883:8883"                    # MQTT
      - "322:322"                      # RTSP camera (X1/H2/P2)
      - "2024-2026:2024-2026"          # Proprietary slicer ports (A1/P1S)
      - "50000-50029:50000-50029"      # FTP passive data (VP ids 1-3 × 10-port slice; widen for higher ids; proxy mode needs 50000-50100)
    volumes:
      - bambuddy_data:/app/data
      - bambuddy_logs:/app/logs
    environment:
      - TZ=Europe/Berlin
      # Required for FTP passive mode behind Docker NAT:
      # Set to your Docker host's LAN IP
      #- VIRTUAL_PRINTER_PASV_ADDRESS=192.168.1.100
      # The address slicers use to reach Bambuddy — same LAN IP.
      # Without it, uploads are sent to the container's private IP.
      #- VIRTUAL_PRINTER_ADVERTISE_ADDRESS=192.168.1.100
    restart: unless-stopped

volumes:
  bambuddy_data:
  bambuddy_logs:
```

!!! tip "Bridge mode has to be told your host's address"
    A container on a bridge network cannot see the address your slicer uses to reach it. Set both of these to your Docker host's LAN IP:

    - **`VIRTUAL_PRINTER_ADVERTISE_ADDRESS`** — the address written into the MQTT status that the slicer reads its upload destination from.
    - **`VIRTUAL_PRINTER_PASV_ADDRESS`** — the address used for the FTP passive data connection.

    Neither is needed on host or macvlan networking.

!!! warning "Docker Desktop on macOS: slicer on the same Mac"
    Docker Desktop on macOS has been seen (4.99.0, [#3777](https://github.com/maziggy/bambuddy/issues/3777)) resetting connections to published ports below 1024, such as 990 (FTPS) and 322 (camera), when they arrive on the Mac's LAN IP, while 8883 and 3002 work. The slicer then connects and shows live status, but sending fails with "Connection failed!". If the slicer runs on the same Mac, set `VIRTUAL_PRINTER_ADVERTISE_ADDRESS` and `VIRTUAL_PRINTER_PASV_ADDRESS` to `127.0.0.1`. Changing only the IP in the slicer is not enough, because it uploads to the advertised address.

!!! warning "Default bridge (docker0 NAT): uploads need `VIRTUAL_PRINTER_ADVERTISE_ADDRESS`"
    Bridge networking with port mapping works for detection, MQTT, status, and camera, but **print uploads fail by default** (typically stalling around 10% with "Failed to send"). The upload is the one flow where the printer advertises its own IP to the slicer, and inside a default-bridge container the only address that exists is the NAT IP (e.g. `172.17.0.10`) — which your LAN clients can't route to.

    Setting **`VIRTUAL_PRINTER_ADVERTISE_ADDRESS`** to your Docker host's LAN IP ([#2930](https://github.com/maziggy/bambuddy/issues/2930)) tells the slicer where to actually send the file, which removes that blocker. Set `VIRTUAL_PRINTER_PASV_ADDRESS` alongside it.

    That said, bridge mode is still not the mode Virtual Printer is developed and tested against, and the variable fixes one flow rather than making bridge mode equivalent. **`network_mode: host`** (recommended, Linux) or **macvlan** give the container its own LAN-routable address, so nothing has to be overridden and every flow — including discovery — behaves the way the rest of this page describes. If uploads still fail with the variable set, switch networking mode before filing a bug. macOS/Windows Docker Desktop has no host mode, so it stays limited to slice-and-archive unless you set up macvlan.

!!! info "How many FTP-data ports do I need to expose?"
    Each Virtual Printer is allocated its own 10-port passive-mode slice ([#1646](https://github.com/maziggy/bambuddy/issues/1646)): VP 1 → 50000-50009, VP 2 → 50010-50019, VP N → `50000` to `500{N-1}9`. Expose only the range your VPs actually use — with Docker's default `userland-proxy`, each exposed port spawns ~2 host processes (~3.5 MB RAM each), so a 1001-port pool can cost ~3.5 GB of host RAM that doesn't show in `docker stats` (it's host-level, not container-level). **Proxy mode** is the one exception: it transparently forwards the real printer's full FTP data range, so a proxy-mode VP needs `50000-50100:50000-50100` exposed.

---

### Unraid

1. Set **Network Type** to `host` in container settings
2. No additional configuration needed — the FTP server binds directly to port 990

---

### Synology NAS

1. Use **Host Network** in Container Manager
2. No additional configuration needed — the FTP server binds directly to port 990

---

### TrueNAS SCALE

1. Use **Host Network** when creating the app/container
2. No additional configuration needed — the FTP server binds directly to port 990

---

### Proxmox LXC

1. No special configuration needed — the FTP server binds directly to port 990
2. Ensure the LXC container runs Bambuddy as root or with `CAP_NET_BIND_SERVICE`

---

### QNAP NAS

1. Use **Host Network** when creating the app/container
2. No additional configuration needed — the FTP server binds directly to port 990

---

## Configuration

### Creating a Virtual Printer

1. Complete the platform setup above first
2. Go to **Settings** in Bambuddy
3. Open the **Virtual Printer** tab
4. Click **Add Virtual Printer**
5. Set a **Name** for this virtual printer
6. Choose your **Mode**: File Manager, Review, Queue, or Proxy
7. For Proxy mode only, choose the **Target Printer**
8. Click **Create**

    Those are the only fields in the dialog. Everything else is configured on
    the virtual printer's own card, which appears in the list underneath.
    Cards start collapsed: click a card's header to open it.

9. Choose the **Printer Model** to emulate (not in Proxy mode: a proxy takes the model of its target printer)
10. Set an **Access Code** (exactly 8 characters) — not needed for Proxy mode. With a target printer in a server mode, the code is taken from that printer and can't be edited (see [Live target-printer mirror](#live-target-printer-mirror))
11. In a server mode, choose the **File Manager folder** and, if you want the live mirror or (in Queue mode) a fixed printer for the jobs, the **Target Printer** — see [Where files go](#where-files-go)
12. Pick a **Bind Interface** — the dedicated IP address this virtual printer
    listens on. The dropdown lists one entry **per IP address**, not per
    adapter, so a single network card carrying several addresses gives you
    several choices. See [Dedicated Bind IP](#dedicated-bind-ip) below for
    how to add those addresses.
13. Toggle the card to **Enabled** — a virtual printer with no bind IP will
    not start

You can create multiple virtual printers, each with its own mode, model, and bind IP. They appear as separate printers in your slicer.

### Dedicated Bind IP

Each virtual printer requires its own dedicated IP address. This IP is used for all services (FTP, MQTT, SSDP, Bind) and must be unique across all enabled virtual printers.

For example, if you want to run 3 virtual printers:

| | IP |
|---|---|
| Bambuddy web UI | `192.168.1.100` (your main IP) |
| Virtual Printer 1 | `192.168.1.101` |
| Virtual Printer 2 | `192.168.1.102` |
| Virtual Printer 3 | `192.168.1.103` |

You add these extra IPs as **interface aliases** (secondary addresses) on your network adapter. The commands below are temporary — see the persistence section for each platform to keep them across reboots.

#### Adding Interface Aliases

!!! warning "Choose Unused IPs"
    Pick IP addresses that are **outside your DHCP range** or reserve them in your router to avoid conflicts. Check with `ping 192.168.1.101` before adding.

=== "Linux (Native / Docker Host Mode)"

    !!! note "Required package"
        The `ip` command comes from the `iproute2` package, which is pre-installed on most distros. If missing: `sudo apt install iproute2` (Debian/Ubuntu) or `sudo dnf install iproute` (Fedora/RHEL).

    Find your interface name first:

    ```bash
    ip -br addr show
    # Example output: eth0  UP  192.168.1.100/24
    ```

    Add secondary IPs:

    ```bash
    sudo ip addr add 192.168.1.101/24 dev eth0
    sudo ip addr add 192.168.1.102/24 dev eth0
    sudo ip addr add 192.168.1.103/24 dev eth0
    ```

    Verify:

    ```bash
    ip addr show eth0
    # Should show inet 192.168.1.100/24, 192.168.1.101/24, etc.
    ```

    **Make persistent (choose your distro):**

    === "Netplan (Ubuntu 18.04+, Debian 12+)"

        Install netplan if not already present:

        ```bash
        sudo apt install netplan.io
        ```

        Find your existing netplan config:

        ```bash
        ls /etc/netplan/
        # Usually 01-netcfg.yaml, 01-network-manager-all.yaml, or 50-cloud-init.yaml
        ```

        Edit the file (e.g., `/etc/netplan/01-netcfg.yaml`) and add the `addresses` block:

        ```yaml
        network:
          version: 2
          ethernets:
            eth0:
              dhcp4: true
              addresses:
                - 192.168.1.101/24
                - 192.168.1.102/24
                - 192.168.1.103/24
        ```

        Apply:

        ```bash
        sudo netplan apply
        ```

    === "/etc/network/interfaces (Debian, Raspberry Pi OS)"

        Install `ifupdown` if not already present:

        ```bash
        sudo apt install ifupdown
        ```

        Add to `/etc/network/interfaces`:

        ```
        auto eth0:1
        iface eth0:1 inet static
            address 192.168.1.101
            netmask 255.255.255.0

        auto eth0:2
        iface eth0:2 inet static
            address 192.168.1.102
            netmask 255.255.255.0

        auto eth0:3
        iface eth0:3 inet static
            address 192.168.1.103
            netmask 255.255.255.0
        ```

        Apply without reboot:

        ```bash
        sudo ifup eth0:1
        sudo ifup eth0:2
        sudo ifup eth0:3
        ```

    === "NetworkManager (Fedora, RHEL, Arch)"

        NetworkManager and `nmcli` are pre-installed on Fedora, RHEL, and most Arch desktop installs. If missing:

        === "Fedora/RHEL"
            ```bash
            sudo dnf install NetworkManager
            ```

        === "Arch"
            ```bash
            sudo pacman -S networkmanager
            sudo systemctl enable --now NetworkManager
            ```

        Add secondary IPs to your connection:

        ```bash
        sudo nmcli con mod "Wired connection 1" +ipv4.addresses "192.168.1.101/24"
        sudo nmcli con mod "Wired connection 1" +ipv4.addresses "192.168.1.102/24"
        sudo nmcli con mod "Wired connection 1" +ipv4.addresses "192.168.1.103/24"

        # Apply (brief reconnect)
        sudo nmcli con up "Wired connection 1"
        ```

        !!! tip "Find your connection name"
            Run `nmcli con show` to see your connection names. Common names: `"Wired connection 1"`, `"eno1"`, `"enp0s3"`.

=== "Windows (Native Installer)"

    !!! note "Bambuddy 1.2.6 or newer"
        Older builds listed one entry per network adapter, so extra addresses
        on the same adapter were invisible to the Bind Interface dropdown.

    Open an **Administrator** PowerShell. Find the adapter name first:

    ```powershell
    Get-NetIPAddress -AddressFamily IPv4 | Select-Object InterfaceAlias, IPAddress, PrefixLength
    # Example output: Ethernet0   192.168.1.100   24
    ```

    Add the extra addresses to that same adapter:

    ```powershell
    New-NetIPAddress -InterfaceAlias "Ethernet0" -IPAddress 192.168.1.101 -PrefixLength 24
    New-NetIPAddress -InterfaceAlias "Ethernet0" -IPAddress 192.168.1.102 -PrefixLength 24
    ```

    Verify — every address should report `AddressState: Preferred`:

    ```powershell
    Get-NetIPAddress -InterfaceAlias "Ethernet0" -AddressFamily IPv4
    ```

    These survive a reboot with no further step. To remove one again:

    ```powershell
    Remove-NetIPAddress -IPAddress 192.168.1.101 -Confirm:$false
    ```

    !!! warning "Extra network adapters are not a substitute"
        Giving each virtual printer its own NIC works **only if each NIC sits
        on its own subnet / VLAN**. Several adapters of one machine on a
        single subnet is the classic ARP flux case: the host answers for all
        of them from whichever adapter it likes, and other machines end up
        able to reach only one address. From inside Windows everything looks
        correct — `route print -4` shows an on-link route per adapter and
        `netstat -a` shows every virtual-printer port LISTENING on every IP —
        while ping and every port time out from anywhere else on the LAN.
        Enabling weak host (`weakhostreceive` / `weakhostsend`) does not fix
        it. Add extra addresses to the one adapter instead.

    !!! warning "Loopback adapters do not work"
        A Microsoft KM-TEST Loopback Adapter holding one of the spare IPs has
        no link to the physical NIC or the switch, so nothing outside the
        machine can ARP for that address. Windows shows it bound and
        `Preferred` while the slicer cannot reach it at all.

=== "Unraid"

    SSH into your Unraid server or use the terminal in the web UI:

    ```bash
    ip addr add 192.168.1.101/24 dev eth0
    ip addr add 192.168.1.102/24 dev eth0
    ```

    **Make persistent** — add to `/boot/config/go`:

    ```bash
    echo "ip addr add 192.168.1.101/24 dev eth0" >> /boot/config/go
    echo "ip addr add 192.168.1.102/24 dev eth0" >> /boot/config/go
    ```

=== "Synology NAS"

    SSH into your NAS:

    ```bash
    sudo ip addr add 192.168.1.101/24 dev eth0
    sudo ip addr add 192.168.1.102/24 dev eth0
    ```

    **Make persistent** — create a triggered task:

    1. Control Panel → Task Scheduler → Create → Triggered Task → User-defined script
    2. Event: **Boot-up**
    3. User: **root**
    4. Script:
    ```bash
    ip addr add 192.168.1.101/24 dev eth0
    ip addr add 192.168.1.102/24 dev eth0
    ```

=== "TrueNAS SCALE"

    You can add aliases through the web UI:

    1. Network → Interfaces → Edit your interface
    2. Add **Aliases**: `192.168.1.101/24`, `192.168.1.102/24`, etc.
    3. Click **Save** and **Apply**

    These persist automatically.

=== "Proxmox LXC"

    **Option A — Inside the LXC container (recommended):**

    Use the Linux instructions above. Install `iproute2` if missing:

    ```bash
    apt install iproute2
    ```

    Then add IPs and make persistent with netplan or `/etc/network/interfaces`.

    **Option B — From the Proxmox host:**

    Add additional network devices to the LXC config (`/etc/pve/lxc/100.conf`):

    ```
    net0: name=eth0,bridge=vmbr0,ip=192.168.1.100/24,gw=192.168.1.1
    net1: name=eth1,bridge=vmbr0,ip=192.168.1.101/24
    net2: name=eth2,bridge=vmbr0,ip=192.168.1.102/24
    ```

    Or via CLI:

    ```bash
    pct set 100 -net1 name=eth1,bridge=vmbr0,ip=192.168.1.101/24
    pct set 100 -net2 name=eth2,bridge=vmbr0,ip=192.168.1.102/24
    ```

    Restart the container after adding network devices.

=== "Docker (macOS / Windows)"

    !!! warning "Single Virtual Printer Only"
        Docker Desktop on macOS and Windows uses a VM — you cannot add host interface aliases into the container. Bridge mode limits you to **one virtual printer** per Docker host.

        For multiple virtual printers, use Linux (native or VM with host networking).

=== "QNAP NAS"

    **Create virtual switch**

    1. Control Panel → Network & Virtual Switch
    2. Change to Advanced (bottom left option)
    3. Check in Overview if in "Virtual Switch" column you have "Container Network" and "Virtual Switch X". If not - proceed with point nr 4. If yes - proceed with SSH instruction.
    4. Virtual Switch → Add → Advanced Mode
    5. Mark active Physical Adapter (green circle in status)
    6. Any other settings are optional. Click Next till the end and Apply.

    SSH into your NAS:

    ```bash
    # Check your interface name with IP assigned to your NAS. Default is qvs0
    ifconfig
    sudo ifconfig qvs0:1 192.168.1.101 netmask 255.255.255.0 up # Example for 1st Virtual Printer
    sudo ifconfig qvs0:2 192.168.1.102 netmask 255.255.255.0 up # Example for 2nd Virtual Printer
    ```

    **Make persistent**:
    SSH into your NAS:

    ```bash
    mount $(/sbin/hal_app --get_boot_pd port_id=0)6 /tmp/config
    sudo sh -c 'echo "sudo ifconfig qvs0:1 192.168.1.101 netmask 255.255.255.0 up" >> /tmp/config/autorun.sh'
    sudo chmod +x /tmp/config/autorun.sh
    umount /tmp/config
    ```
    1. Control Panel → Hardware → General
    2. Mark "Run user processes during startup"
    3. Click "View autorun.sh" to see if your settings are added

!!! tip "Docker Host Mode"
    If you're running Bambuddy in Docker with `network_mode: host`, add the aliases on the **Docker host** (not inside the container). The container inherits all host IPs automatically.

### Printer Model Selection

Choose which Bambu printer model the virtual printer should emulate:

| SSDP Code | Printer | Serial Prefix |
|-----------|---------|---------------|
| BL-P001 | X1C (default) | 00M |
| BL-P002 | X1 | 00M |
| C13 | X1E | 03W |
| N6 | X2D | 20P |
| N9 | A2L | 26A |
| C11 | P1P | 01S |
| C12 | P1S | 01P |
| N7 | P2S | 22E |
| N2S | A1 | 039 |
| N1 | A1 Mini | 030 |
| O1D | H2D | 094 |
| O1E, O2D | H2D Pro | 094 |
| O1C | H2C (older units) | 094 |
| O1C2 | H2C (from 2026) | 31B |
| O1S | H2S | 094 |
| N10 | H3C | 32X |
| N11 | P3C | 331 |

Bambu Studio recognises a printer by the first characters of its serial. For the H2C, pick the entry whose serial prefix matches the start of your printer's serial; with the wrong one, Bambu Studio's sync reports "Printer not connected".

A **Proxy** virtual printer has no model choice: it takes the model of its target printer (for an H2C, the printer's serial decides between the two entries).

!!! note "Model Change"
    Changing the printer model will automatically restart the virtual printer. You may need to re-add the printer in your slicer since the serial number changes.

### Network Interface Override

!!! tip "Multi-NIC / Docker / VPN Users"
    If Bambuddy has multiple network interfaces (e.g., LAN + Tailscale, Docker with multiple bridges), the auto-detected IP may be wrong. Use **Network Interface Override** in Virtual Printer settings to select the correct interface.

    This applies to **all modes** and affects:

    - The IP address advertised via SSDP discovery
    - The IP included in the TLS certificate (SAN)

---

## Adding to Bambu Studio / OrcaSlicer

!!! info "When Does Automatic Discovery Work?"
    SSDP discovery only works when the slicer and Bambuddy are on the **same network
    segment** (same LAN/subnet). You must add the printer manually by IP when:

    - Connecting over a **VPN** (WireGuard, Tailscale, etc.)
    - Using **Docker bridge mode** (macOS/Windows)
    - Connecting over the **internet** via port forwarding
    - The slicer is on a **different subnet** than Bambuddy

### Automatic Discovery

1. Ensure the virtual printer is enabled and running
2. In Bambu Studio/OrcaSlicer, go to **Device** tab
3. Click **Refresh** or wait for discovery
4. The virtual printer appears under the name you gave it
5. Click to add it, entering the access code when prompted

### Manual Addition (Bind with Access Code)

If automatic discovery doesn't work (VPN, remote, bridge mode):

1. In Bambu Studio, go to **Device** → **Add Printer**
2. Select **Add printer by IP** (or **Bind with access code**)
3. Enter the IP address of your Bambuddy server
4. Enter the access code (8 characters)
5. The printer will be added to your device list

!!! note "Bind/Detect Ports Required"
    The "bind with access code" handshake uses port 3000 or 3002 (depending on your slicer version). Bambuddy listens on both. Make sure these ports are reachable from the slicer (firewall, port forwarding, Docker port mapping).

---

## Sending Prints to Bambuddy

### Server Modes (File Manager / Review / Queue)

!!! tip "Use Send"
    Use the slicer's **Send** button. **Print** delivers the file the same way (it is stored or queued, not printed), but its dialog is made for a real printer: Send is the clearer choice.

1. Slice your model as usual
2. Select the virtual printer from the printer dropdown
3. Click the **Send** button (next to the Print button)
4. The file will be transferred to Bambuddy

![Send Button](../assets/slicer-send-button.png){ .screenshot }

**What Happens Next:**

- **File Manager**: The file is stored in the virtual printer's [File Manager folder](#where-files-go)
- **Review**: The file waits under **Pending uploads** on the File Manager page, where you add it to the File Manager (with tags, notes and a project) or discard it — see [Files from a Virtual Printer](file-manager.md#files-from-a-virtual-printer)
- **Queue**: The file is stored in the File Manager and a queue job is made from it, for the target printer or for the first free printer of the model. The archive is made when the job prints

!!! tip "Send Button Location"
    In Bambu Studio/OrcaSlicer, the Send button is typically a small icon next to the large Print button, or accessible via the dropdown arrow on the Print button.

#### Queue mode: Force color match

When **Queue** mode is selected, extra toggles appear on the VP card:

- **Auto-dispatch** (on by default) — controls whether the queued job starts automatically or sits as `manual_start` until you click Start.
- **Force color match** (off by default — opt-in) — when on, Bambuddy parses the per-slot filament requirements out of the sliced 3MF at upload time and pins them onto the queue item. The scheduler then refuses to dispatch onto a printer that does not have the exact filament **type and colour** loaded.

**On a virtual printer that targets one printer,** the job waits on that printer with **Needs PLA #A4AAAC** (the material and colour it asked for) on the queue row. Load a spool of that material in exactly that colour, then press **Start**. A spool of a similar colour doesn't count, and neither does another variant (Basic, Matte, Silk) when the file names one. Two slots asking for the same filament need two spools of it. **Print Anyway** sends the job as it is.

**Why this is opt-in.** Without `Force color match`, the scheduler still validates filament **type** when the job is "Any [model]" assigned (so a PLA job won't auto-dispatch onto a printer with only PETG loaded), but it does **not** check colour — the first available printer of the target model wins. This matches Bambuddy's behaviour before the toggle existed; turning it on is strict enough that it can leave a job sitting in the queue if no printer has the right colour loaded, which is sometimes what you want and sometimes not.

**When to turn it on.** If you have multiple printers of the same model and care about colour accuracy — e.g. you don't want a job sliced for matte white PLA running on a printer that has black PLA loaded just because it happens to be free first.

**When to leave it off.** If your fleet runs the same colour on every printer of a given model, or you reload colour by hand and want the queue to keep moving regardless.

Per-VP setting (so different virtual printers can have different policies if you have a "best-fit" VP and a "first-available" VP). The default for new and existing virtual printers is **off** — no behaviour change for upgraders.

A forced job you later spread over several printers in the queue's edit dialog keeps the spool you pick per printer there; the forced colour no longer overrides those picks ([#3711](https://github.com/maziggy/bambuddy/issues/3711)).

#### Queue mode: Save AMS mapping

Bambu Studio and OrcaSlicer resolve the physical AMS tray for each filament themselves, right before sending — either automatically, or from the slicer's own per-filament AMS-slot dialog. That choice rides along in the print command as `ams_mapping`.

By default Bambuddy ignores it and works the mapping out again at dispatch time, from the filament type and colour baked into the 3MF. That is usually the better answer, because it is computed against the printer's live AMS contents and it respects your other settings — **Prefer lowest filament**, the AMS-filament-backup gate that goes with it, and Bambuddy's own inventory figures.

It is the wrong answer when the type-and-colour match isn't unique. Two spools of the same red PLA, and Bambuddy has no way to know you meant the one in slot 3; you picked it in the slicer, and the pick is thrown away.

**Save AMS mapping** (off by default — opt-in) keeps that pick:

- The queue item dispatches to exactly the trays the slicer resolved, instead of the ones Bambuddy would have matched
- The mapping stays on the queue job until it prints, and then goes onto the archive the print makes, so a **reprint** can reuse the same physical spools — the print modal grows a **Mapping** button next to **Re-read** that selects every slot from the saved pick in one click, and the archive card shows an **AMS mapping saved** badge naming the printer it belongs to

**Requires a target printer.** A tray number only means something against one printer's AMS layout — tray 5 on one machine can hold a completely different spool than tray 5 on the next. So the saved mapping records which printer it was resolved against, and is only ever reused on that same printer. A model-based ("Any [model]") VP has no fixed printer and no live AMS layout for the slicer to have resolved against, so the toggle has no effect there.

**Interaction with Force color match.** If both are on, `Force color match` wins for the print being dispatched: you asked Bambuddy to match strictly against the printer's live trays, and it does. The slicer's pick still goes onto the archive for later reprints.

**Why this is opt-in.** Honouring the slicer's mapping means Bambuddy's own matching never runs for that job, and with it `Prefer lowest filament` and the AMS-backup gate. That's the right trade when you want the slicer's pick and the wrong one when you don't, so nothing changes for existing virtual printers until you turn it on.

#### Queue mode: print options from the slicer

The print options you pick in the slicer's Send dialog travel with the job: bed levelling, flow calibration, nozzle offset calibration (dual-nozzle printers), vibration calibration, first layer inspection, timelapse and AMS on/off. An option the slicer does not send takes its default from **Settings → Workflow → Printing → Default Print Options** (AMS stays on). AMS on/off is kept only when the virtual printer has a **target printer**: the slicer sees the virtual printer, which has no AMS, so for a virtual printer that sends to any printer of a model the AMS stays on and the dispatch settles it against the printer the job goes to.

On an H2C, the slicer's choice of rack nozzle is kept only when the virtual printer has a **target printer**: the nozzle positions name that printer's rack. The queued job then shows it as the [rack position](print-queue.md) of each filament, as picked in the slicer, and you can change it there before the print starts ([#4165](https://github.com/maziggy/bambuddy/issues/4165)). Like a position picked in Bambuddy, it is checked against the rack when the print starts. A virtual printer for any H2C leaves the choice to the dispatch, which picks nozzles from the rack of the printer the job goes to. The same happens when the queue moves a job to another printer.

#### Queue mode: Send All on multi-plate projects

Bambu Studio and OrcaSlicer's **Send All** button on a multi-plate project uploads a single 3MF containing every plate &mdash; one FTP transfer, one filename &mdash; with `slice_info.config` inside listing each plate as its own `<plate>` block. From 0.2.5 ([#1733](https://github.com/maziggy/bambuddy/issues/1733)), a Queue mode VP enqueues **one queue item per plate** when it receives a multi-plate Send All:

- Each plate becomes an independent queue row, with the plate index (`plate_id` = 1, 2, 3, …) taken from the 3MF
- Queue positions are consecutive in slicer plate order, so the slicer's plate sequence becomes the queue's execution sequence
- Each plate's `required_filament_types` and any colour overrides are computed **per plate**, so the scheduler's per-printer "Any [model]" matching dispatches each plate onto a printer with the right filaments loaded for *that* plate (not for plate 1's set)
- All plates share **one File Manager file** &mdash; the single 3MF upload is stored once and every queue item refers to it; each plate's print makes its own archive. With **Remove from File Manager once it prints**, the upload is stored as its own file, so removing it touches no other job
- The VP's `auto_dispatch` and `manual_start` posture are inherited unchanged by every plate

**Single-plate Send** (or Send All on a single-plate project) is unchanged &mdash; one upload, one queue item, one archive when it prints.

#### <a name="live-target-printer-mirror"></a>Live target-printer mirror in non-proxy modes

If you set a **target printer** on a File Manager / Review / Queue VP, the slicer sees the target printer's live state through the VP — AMS slots, FTS / dual-extruder routing, k-profiles, nozzle / bed / chamber temperatures, lights, and camera. AMS load / dry / calibration commands the user issues from the slicer pass through to the real printer. The slicer behaves as if it were directly connected to the real printer for *reads* and *device management*, while file uploads still terminate at Bambuddy and feed the File Manager / review / queue workflow. **No second MQTT session is opened on the printer** — the bridge fans out from Bambuddy's existing per-printer subscription, so the firmware in-flight budget is not affected.

This is what makes it possible to slice an FTS / dual-extruder file with the VP selected as the active device — Studio reads the target printer's nozzle diameters, AMS contents, and FTS ID through the VP and bakes the right values into the `.3mf`. The earlier guidance "don't slice with the VP active" no longer applies when the VP has a target printer set.

**Live print progress.** While the target printer is printing, the VP mirrors its progress into the slicer's Device tab — file name, current stage, percentage, layer count, and time remaining, updated once a second ([#1887](https://github.com/maziggy/bambuddy/issues/1887)). The **Send** button stays enabled the whole time, which is the point of a server-mode VP: you can queue the next job while the current one is still running.

That comes with one deliberate limitation. Bambu Studio and OrcaSlicer decide "this printer is busy, hide the Send button" and "this printer is printing, draw the progress bar" from the *same* internal flag, so a VP cannot both show a running print and accept a new one. Bambuddy resolves it in favour of accepting jobs: the progress is real, but the slicer's **Pause**, **Resume**, and **Stop** buttons stay greyed out for a server-mode VP. Control the running print from Bambuddy itself, or use **Proxy Mode**, where the slicer talks to the real printer and those buttons work normally.

**Setup:** in Settings → Virtual Printer, set the target printer for each File Manager / Review / Queue VP. The bridge starts automatically. In Queue mode, **Any available &lt;model&gt;** has no fixed printer and so no mirror.

**With a personal access code**, the slicer sees the same live state, but its commands (stop, pause, G-code, AMS) only reach the printer if the user has **printers:control** for it, and the camera only shows with **camera:view**. See [Connecting a slicer as a user](#connecting-a-slicer-as-a-user).

**Access-code rule (auto-managed by Bambuddy).** A VP with a target printer uses that printer's access code. The camera no longer needs this — its bridge signs in to the printer with the printer's own code, whatever code the slicer used — but the rule stays. **Bambuddy derives the VP's access code from the target automatically**: when you pick a target printer in Settings → Virtual Printer, the VP's access-code field switches to read-only and inherits the printer's LAN access code. Changing the target re-syncs the code; re-add the VP in your slicer afterwards so it picks up the new value. Earlier Bambuddy releases let the codes diverge — a one-time startup migration silently fixes mismatched VPs on first launch after upgrade. If you didn't set a target, the VP has its own independent code (and the field is editable) — the bridge is off in that case, so there's no other side to match.

**If you don't want a live mirror.** Leave the target printer unset, or use the VP without binding it to a real printer at all. The slicer will see synthetic stub state and you set filaments manually — the original "file receiver" behaviour, useful when you want to slice for a class of printer without picking a specific one yet.

If you want the slicer to be in continuous live contact with a real printer — including for slicing-time hardware fields — use **Proxy Mode**, not a server-mode VP.

### Proxy Mode

In Proxy mode, you use the slicer normally — slice, select the printer, and click **Print** or **Send** just like you would with a local printer. Bambuddy relays everything to the real printer transparently.

---

## :material-earth: Proxy Mode — Remote Printing

!!! success "NEW FEATURE"
    Proxy Mode enables **remote printing from anywhere in the world** through a secure TLS relay.

![Proxy Mode Architecture](../assets/proxy-mode-diagram.png){ .screenshot }

### What is Proxy Mode?

Unlike the server modes that archive files locally, **Proxy Mode** forwards your print jobs directly to a real Bambu Lab printer. Bambuddy acts as a secure relay between your slicer and your printer.

### How It Works

1. **Select the target printer** in Bambuddy settings (must be in LAN mode)
2. **For cross-network:** select the slicer network interface for SSDP relay
3. **Enable the proxy** — printer appears in slicer discovery via SSDP
4. **Connect** using the printer's access code
5. **Print as normal** — traffic is relayed through Bambuddy

### Proxy Mode Ports

| Protocol | Bambuddy Listen Port | Printer Port | Purpose |
|----------|---------------------|--------------|---------|
| Bind | 3000, 3002 | — (local) | Slicer bind/detect handshake (served locally) |
| MQTT/TLS | 8883 | 8883 | Printer control & status (TLS-terminated, IP rewriting) |
| File Transfer | 6000 | 6000 | File transfer tunnel (transparent proxy, end-to-end TLS) |
| RTSP Camera | 322 | 322 | Camera streaming (transparent proxy, end-to-end TLS) |
| FTP/FTPS | 990 | 990 | FTP control (transparent proxy, end-to-end TLS) |
| FTP Data | 50000-50100 | dynamic | FTP passive data (transparent proxy) |
| Proprietary | 2024-2026 | 2024-2026 | Slicer–printer communication (A1/P1S, transparent proxy) |

### Key Benefits

| Feature | Description |
|---------|-------------|
| :lock: **TLS-encrypted control channels** | End-to-end TLS for FTP, file transfer, and camera; MQTT TLS-terminated for IP rewriting |
| :globe_with_meridians: **No cloud dependency** | Your data never touches third-party servers |
| :key: **Uses printer's credentials** | No additional passwords — use your printer's access code |
| :zap: **Full protocol support** | FTP, MQTT, file transfer tunnel, camera, and bind protocol |
| :camera: **Camera streaming** | RTSP camera feed proxied for X1/H2/P2 series (port 322) |
| :chart_with_upwards_trend: **Connection monitoring** | Real-time status showing active connections |

!!! warning "FTP Data Channel Security"
    Bambu Studio's FTP implementation does not encrypt the data channel — even though
    it negotiates PROT P (encrypted), it sends file data in cleartext. The MQTT control
    channel (commands, status) **is** fully TLS-encrypted.

    **What this means:** Your 3MF print files are transferred unencrypted between the
    slicer and Bambuddy. Between Bambuddy and your printer, the data channel encryption
    depends on the printer model (some use PROT P, some use PROT C).

    **Recommendation:** When using Proxy Mode over the internet, place a VPN
    (WireGuard, Tailscale, or similar) between your slicer and Bambuddy to protect
    the FTP data channel.

### Requirements

**Printer Requirements:**

- Bambu Lab printer in **LAN Mode** (Developer Mode)
- Printer must be accessible from Bambuddy on your local network
- Printer's IP address and access code

**Network Requirements:**

- Bambuddy server accessible from the slicer (same LAN, VPN, or internet)
- Ports **3000 + 3002** (bind), **990** (FTP), **6000** (file transfer), **8883** (MQTT), **322** (RTSP camera), **2024-2026** (A1/P1S proprietary), and **FTP data** reachable from the slicer (10 ports per VP starting at 50000, by the VP's internal id — id 1 = 50000-50009, etc.; proxy mode uses the full 50000-50100)
- Static IP or dynamic DNS for your Bambuddy server (if remote)

**Supported Network Configurations:**

| Setup | SSDP Discovery | Manual Add | Notes |
|-------|---------------|------------|-------|
| Same LAN | Automatic | Yes | SSDP broadcast reaches slicer directly |
| Dual-homed (2 NICs) | Automatic | Yes | Use Network Interface Override to select correct NIC |
| Docker host mode (Linux) | Automatic | Yes | Host networking passes SSDP traffic |
| Different VLANs (routed) | Automatic | Yes | SSDP cross-subnet listener responds to M-SEARCH from any interface |
| Docker bridge mode | **Not available** | **Required** | Bridge networking blocks UDP multicast |
| VPN (tun mode) | **Not available** | **Required** | Tun VPN tunnels don't carry UDP broadcast; use manual add |
| VPN (tap mode) | Automatic | Yes | Tap mode bridges L2 traffic including broadcasts |
| Port forwarding / internet | **Not available** | **Required** | SSDP is local-network only |

### Setting Up Proxy Mode

#### Step 1: Complete Platform Setup

Make sure you've completed the [Platform Setup](#platform-setup) for your installation (iptables rules, firewall ports, Docker config).

#### Step 2: Configure Remote Access (if needed)

To access from outside your home network, forward these ports on your router:

| External Port | Internal Port | Protocol | Destination |
|---------------|---------------|----------|-------------|
| 3000 | 3000 | TCP | Bambuddy server IP |
| 3002 | 3002 | TCP | Bambuddy server IP |
| 990 | 990 | TCP | Bambuddy server IP |
| 6000 | 6000 | TCP | Bambuddy server IP |
| 8883 | 8883 | TCP | Bambuddy server IP |
| 322 | 322 | TCP | Bambuddy server IP |
| 50000-500N9 | 50000-500N9 | TCP | Bambuddy server IP (10 ports per VP; N = vp_count - 1. Proxy mode: forward 50000-50100 instead) |

!!! tip "Recommended: Use a VPN"
    For best security, use a VPN like **Tailscale** or **WireGuard** between your slicer
    and Bambuddy. This encrypts all traffic including the FTP data channel
    (see security note above).

    Other options:

    - **Cloudflare Tunnel** — Free tunneling (TCP passthrough for ports 3000, 3002, 990, 8883, and the per-VP FTP-data range)
    - **nginx/Caddy/Traefik** — Reverse proxy for web UI only; FTP/MQTT/bind need direct access

!!! warning "Security Note"
    These ports will be exposed to the internet. The MQTT and FTP control channels are protected by TLS encryption and your printer's access code. The FTP data channel is not encrypted on the slicer side — use a VPN for full encryption.

#### Step 3: Enable Proxy Mode in Bambuddy

1. Go to **Settings → Virtual Printer** and click **Add Virtual Printer**
2. Select **Proxy** mode, choose your **Target Printer** and click **Create**
3. Open the new card (click its header) and pick a **Bind Interface**: a virtual printer without one does not start
4. Toggle the card to **Enabled**
5. Verify the status shows "Running" with the proxy ports

#### Step 4: Configure Your Slicer

In Bambu Studio or OrcaSlicer:

1. Go to **Device** → **Add Printer** → **Add printer manually**
2. Enter your Bambuddy server's **IP or hostname**
3. Enter your **printer's access code** (not a Bambuddy password)
4. The printer should connect and show as online

#### Step 5: Print!

Select a model, slice it, and click **Print**. The job will be:

1. Sent to Bambuddy (encrypted via TLS)
2. Relayed to your printer on the local network
3. Started on your printer just like a local print

### Dual-Homed (Cross-Network) Setup

For setups where Bambuddy has interfaces on two networks (e.g., printer on LAN A, slicer on LAN B):

- Enable the virtual printer, then select the slicer-facing interface under **Network Interface Override**
- Bambuddy will re-broadcast printer SSDP on the slicer's network
- The slicer discovers the printer automatically via SSDP
- All protocols are proxied including camera streaming (RTSP port 322) — no additional NAT rules needed

### Proxy Mode vs Server Modes

| Feature | File Manager | Review | Queue | **Proxy** |
|---------|--------------|--------|-------|-----------|
| Files stored locally | Yes | Yes | Yes | No |
| Sends to real printer | No | No | No | Yes |
| Remote printing | No | No | No | Yes |
| Requires target printer | No | No | No | Yes |
| Uses printer's access code | With target | With target | With target | Yes |
| Slicer signs in with | VP's code or a personal code | VP's code or a personal code | VP's code or a personal code | Printer's code |
| Live print progress in slicer | With target | With target | With target | Yes |
| Send while the printer is busy | Yes | Yes | Yes | No |
| Pause / Resume / Stop from slicer | No | No | No | Yes |

---

## Setup Check

Every virtual printer card has a **stethoscope button** (next to the delete button, once the card is open) that runs a built-in setup diagnostic. Reach for it whenever a virtual printer doesn't show up in the slicer or won't accept a print — it checks the things that usually go wrong so you don't have to guess.

The check probes, from Bambuddy's side:

| Check | What it confirms |
|-------|------------------|
| **Virtual printer enabled** | The VP is switched on |
| **Services running** | Its FTP / MQTT / discovery services actually started |
| **Bind network interface** | The bind IP still matches a live interface on the host — a stale bind IP after a DHCP lease change or a container restart is a common cause of "it vanished" |
| **Access code set** | Non-proxy modes have an access code configured |
| **Target printer** | Proxy mode has a target printer selected and reachable |
| **Service ports** | A live connection test of the FTP (990), MQTT (8883) and discovery ports on the bind IP — 3002 in Proxy mode, both 3000 and 3002 in the server modes. This is the decisive check — it confirms a service is genuinely listening, catching a port conflict that a "Running" status alone would hide |
| **Privileged port binding** | Only when port 990 didn't answer, on Linux: whether Bambuddy may open ports below 1024 at all. A failure here explains the dead port and names the fix (`AmbientCapabilities=CAP_NET_BIND_SERVICE`, `setcap`, or Docker's `cap_add: [NET_BIND_SERVICE]`) |
| **Server certificate** | The virtual printer's certificate exists on disk. This is Bambuddy's half only: it does not show whether the slicer trusts it |
| **Slicer trusts the certificate** | What the last slicer to connect did with the certificate. **Fail** names the slicer's address and the time it refused it: it doesn't have the Bambuddy CA, or its computer's clock is wrong, and the slicer showed `code=-1`. **Pass** means a slicer connected securely after that. **Skipped** until a slicer has connected since Bambuddy started. Fail and skipped show a **Download CA certificate** button and a link to the setup steps |

Each row is marked pass, fail, warning or skipped, with a short explanation of what to fix. After making a change, hit **Run again** to re-check. "All checks passed" means Bambuddy's side is set up correctly; the slicer's side shows only in **Slicer trusts the certificate**, and only once the slicer has tried to connect.

---

## Troubleshooting

### Slicer Can't Find or Connect to Virtual Printer

!!! tip "Run the Setup Check first"
    Click the **stethoscope button** on the virtual printer card — the [Setup Check](#setup-check) pinpoints most of the problems below automatically (disabled VP, dead service port, stale bind IP, missing access code).

1. **Check virtual printer is enabled** and showing "Running" status in Bambuddy Settings
2. **Verify bind/detect ports are reachable** — the slicer needs port 3000 or 3002 for the handshake:
   ```bash
   # From the slicer machine
   nc -zv BAMBUDDY_IP 3000
   nc -zv BAMBUDDY_IP 3002
   ```
3. **Check firewall** — ports 3000/tcp, 3002/tcp, 2021/udp, 8883/tcp, 990/tcp, 2024-2026/tcp, and the FTP-data range must be open. The FTP-data range is **10 ports per VP** starting at 50000, by the VP's internal id (id 1 → 50000-50009, id 2 → 50010-50019, etc.); proxy-mode VPs need the full 50000-50100 forwarded. For the slicer's camera view through a server-mode VP with a target printer, also 322/tcp (X1, X2, H2, P2 targets) or 6000/tcp (A1, P1 targets)
4. **Same network?** — SSDP discovery only works on the same LAN/subnet. Use "bind with access code" for VPN, remote, or Docker bridge setups

### Virtual Printer Not Running After a Restart

If a virtual printer's bind IP is not assigned yet when Bambuddy starts, for example because its network interface is still waiting for a DHCP lease, its services cannot bind. The log then shows:

```
[VP My VP] Not started on 192.168.1.101: FTP, MQTT, Bind, SSDP could not start; trying again shortly
```

Bambuddy keeps restarting a virtual printer whose services have stopped: first within 10 seconds, then less often, up to every 5 minutes. It comes up on its own once its address exists, and the log says `[VP My VP] Running again`. If it never does, check that the bind IP is still assigned to an interface on the host (`ip addr` on Linux) and that no other program uses its ports.

A camera bridge that cannot bind does not restart the virtual printer, which works without it.

### FTP Error / Connection Reset

1. **Check permissions** on the uploads directory
2. **Check no other FTP server** is using port 990
3. **Verify `CAP_NET_BIND_SERVICE`** — the process needs this capability to bind to port 990
4. **Review logs** for specific error messages

### "Wrong Printer Model" Error

The slicer's selected printer profile must match the virtual printer model in Bambuddy settings.

### No Print Progress in the Slicer's Device Tab

1. **Set a target printer** on the VP (Settings → Virtual Printer). Without one there is no printer to mirror, and the slicer sees synthetic state only.
2. **Check the printer is actually printing.** Progress appears while the target is running or paused; an idle printer has none to show.
3. **Wait a few seconds after a Send.** The VP keeps reporting your own upload until the slicer has acknowledged it, then switches to the job on the bed.
4. **Greyed-out Pause / Resume / Stop is expected** on a server-mode VP — see [Live target-printer mirror](#live-target-printer-mirror). Control the print from Bambuddy, or use Proxy Mode.

### Permission Denied Errors

If you see "Permission denied" in the logs:

```bash
# Fix ownership of the virtual printer directory
sudo chown -R $(whoami):$(whoami) /path/to/bambuddy/data/virtual_printer
```

### Authentication Failed

1. Verify access code matches in both Bambuddy and slicer
2. Access code must be exactly 8 characters
3. Try removing and re-adding the printer in your slicer
4. **Using a personal access code?** It is refused when:
    - authentication is off, or the virtual printer is in Proxy mode
    - the account is deactivated
    - the user lacks a permission the mode needs: **library:upload**, plus **queue:create** in Queue mode, plus **printers:read** and access to the printer when the VP has a target (see [Connecting a slicer as a user](#connecting-a-slicer-as-a-user))
    - the code was replaced with **New code** since the slicer was bound
5. **Too many wrong codes**: five failed sign-ins within a minute from one address block further attempts from it for the rest of that minute. Wait a minute and try again with the right code.

### Wrong IP in SSDP / TLS Handshake Fails (Multi-NIC)

If Bambuddy has multiple network interfaces (LAN + VPN, Docker bridges, etc.), the auto-detected IP may be on the wrong interface:

1. Go to **Settings → Virtual Printer**
2. Enable the virtual printer if not already enabled
3. Under **Network Interface Override**, select the interface your slicer connects through
4. The virtual printer will restart with the correct IP in SSDP broadcasts and TLS certificate

### TLS Connection Failed / Error -1

An error like `Connect <printer name> failed! [SN:<###>, code=-1]` means the slicer refused the TLS connection to the virtual printer. The slicer reports nothing more specific, but Bambuddy sees the refusal: run the [Setup Check](#setup-check) after the failed connect, and **Slicer trusts the certificate** fails with the slicer's address. The Bambuddy log has the same as a warning (`refused this virtual printer's certificate`). The usual causes:

- the slicer doesn't have this Bambuddy's certificate in its `printer.cer` (never added, or a slicer update put the stock file back)
- the clock of the computer running the slicer is wrong. A virtual printer's certificate is made anew at every start and is valid from a day before; a slicer whose clock is more than a day behind still refuses it. Older Bambuddy versions started the certificate at the second it was made, so even a clock a few seconds behind gave `-1` right after a restart: update Bambuddy if that matches.

The quickest fix for the first is the [certificate script](#the-easy-way-the-certificate-script): it finds every slicer, adds the certificate and replaces an outdated one.

!!! tip "Linux AppImage / Flatpak users — start here"
    The `printer.cer` shipped inside an AppImage or Flatpak is read-only, so editing it in place isn't possible without extracting the bundle. Recent Linux builds have
    `tls_cert_store_accepted: yes` set in `BambuStudio.conf`, which means the slicer
    trusts the system CA bundle. Install the Bambuddy CA there instead — see the
    [Linux tab in Step 2](#step-2-append-the-bambuddy-ca-certificate-to-slicer).

1. **Verify Bambuddy CA is in slicer's certificate file**:
   ```bash
   # Check that the Bambuddy CA appears in printer.cer
   grep -c "BEGIN CERTIFICATE" "/path/to/slicer/resources/cert/printer.cer"
   ```
   The count should be higher than a stock install (stock has 1 certificate).

2. **Wrong certificate?** If you have multiple Bambuddy hosts or reinstalled, you must update the certificate. See [Step 2](#step-2-append-the-bambuddy-ca-certificate-to-slicer).

3. **Verify certificate fingerprints match**. The **Slicer certificate** card in Settings → Virtual Printer shows the CA's SHA-256 fingerprint directly — the quickest reference. To read it from the server instead:
   ```bash
   # On Bambuddy server (Docker)
   docker exec bambuddy openssl x509 -in /app/data/virtual_printer/certs/bbl_ca.crt -noout -fingerprint -sha256

   # On Bambuddy server (native)
   openssl x509 -in virtual_printer/certs/bbl_ca.crt -noout -fingerprint -sha256
   ```
   Verify this fingerprint matches the one on the card, and that the CA appears in your slicer's `printer.cer`.

4. **Fully restart the slicer** — Cmd+Q on macOS, or End Task on Windows. Just closing the window is not enough.

5. **Regenerate certificates** (last resort):
   ```bash
   # Delete certs and restart Bambuddy
   rm -rf /path/to/virtual_printer/certs/
   # Then disable and re-enable virtual printer in UI
   ```
   You'll need to remove the old Bambuddy CA from the slicer and append the new one.

### Proxy Mode: Printer Shows Offline in Slicer

- Verify the target printer is online in Bambuddy
- Check that the printer is in LAN mode
- Restart the proxy by toggling it off and on

### Proxy Mode: "Connect Using IP and Access Code" Dialog When Printing

If the slicer connects and shows printer status but shows a connection dialog when you click Print:

1. **Check port 6000 is reachable** — BambuStudio uses this port for the file transfer tunnel:
   ```bash
   nc -zv BAMBUDDY_IP 6000
   ```
2. **Check firewall** — port 6000/tcp must be open between slicer and Bambuddy
3. **Different VLANs/subnets** — the MQTT IP rewrite ensures the slicer connects to the proxy, not the printer. Check Bambuddy logs for `IP rewrite active` to confirm it's working

### Proxy Mode: Camera Not Loading

- **X1/H2/P2 series**: Camera uses RTSP on port 322. Ensure this port is reachable from the slicer
- **A1/P1 series**: Camera uses port 6000 (shared with file transfer). Ensure port 6000 is reachable

### Proxy Mode: Connection Drops During Transfer

- Large files may timeout on slow connections
- Check your internet upload speed

---

## Technical Details

### Security

**All modes**

- **Bind protocol**: port 3002 is TLS, port 3000 plain TCP. Bambuddy answers with the VP's own identity (in proxy mode too; nothing is forwarded to the printer). Transmits the printer identity only, no sensitive data
- **MQTT control channel**: TLS-terminated at Bambuddy (TLS 1.2). In proxy mode, printer IP addresses in MQTT payloads are rewritten to prevent the slicer from bypassing the proxy
- Self-signed certificates are auto-generated: the shared CA persists, each virtual printer's own certificate is made anew at every start and is valid from a day before (see [TLS Connection Failed](#tls-connection-failed-error-1))
- Access code authentication required for all connections (8 characters). Five wrong codes within a minute from one address block further sign-ins from it for the rest of that minute (FTP, MQTT, camera)

**Server modes (File Manager / Review / Queue)**

- **FTP**: TLS 1.2, terminated at Bambuddy; the file is received by Bambuddy
- **Camera** (port 322, or 6000 for A1 / P1 targets): a bridge ends the slicer's TLS with the VP's certificate and opens its own TLS connection to the printer, signing in with the printer's code. The slicer never needs the printer's code
- **Personal access codes**: with authentication on, a user's own code signs them in; permissions are checked at every sign-in (see [Connecting a slicer as a user](#connecting-a-slicer-as-a-user))

**Proxy mode**

- **File transfer tunnel** (port 6000): End-to-end TLS (transparent proxy)
- **Camera streaming** (port 322): End-to-end TLS RTSP (transparent proxy)
- **Proprietary ports** (ports 2024-2026): End-to-end TLS (transparent proxy). Used by A1/P1S models for slicer–printer communication
- **FTP control channel**: End-to-end TLS (transparent proxy)
- **FTP data channel**: transparent proxy — encryption depends on slicer/printer negotiation. Bambu Studio does not encrypt the data channel. Use a VPN for end-to-end data encryption
- Sign-in uses the real printer's access code; personal codes are not accepted
- Certificates stored in `virtual_printer/certs/` (shared CA) and `virtual_printer/certs/{id}/` (per-instance certs)

### Limitations

- Each virtual printer requires its own dedicated bind IP address
- SSDP discovery requires same LAN or routed subnets — use manual IP entry for tun-mode VPN, or Docker bridge setups
- Slicer must trust the self-signed certificate (see [Certificate Installation](#certificate-installation))
- FTP data channel unencrypted on slicer side (use VPN for full encryption)
- VPN tun mode does not support SSDP broadcast — printers must be added manually by IP

---

## Ready to try it?

[Install Bambuddy :material-arrow-right:](../getting-started/installation.md){ .md-button .md-button--primary }
[Back to top :material-arrow-up:](#virtual-printer){ .md-button }
