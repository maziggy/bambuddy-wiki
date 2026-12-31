---
title: Troubleshooting
description: Common issues and solutions
---

# Troubleshooting

Solutions for common issues with Bambuddy.

---

## :material-printer-3d: Printer Connection Issues

### Run the Connection Diagnostic first

Before working through the steps below, let Bambuddy check for you. The
built-in **Connection Diagnostic** runs the same checks a maintainer would:
port reachability (MQTT 8883, FTPS 990, RTSPS 322), LAN Developer Mode,
container network mode, printer/host subnet match, printer credentials, and
the printer-side "Store sent files on external storage" toggle (install [step 4](../getting-started/index.md#step-4-enable-store-sent-files-on-external-storage)).
Each result comes with a plain-language fix.

!!! info "What the network checks read"

    **Container network mode** names the engine Bambuddy is running under —
    Docker, Podman, Kubernetes or an LXC/LXD system container — and whether
    it shares the host's network. A container on a **macvlan** network, or
    an **ipvlan** network in L2 mode, has its own address on the LAN and
    passes too. Bridge networking is the shape that breaks printer discovery
    and the Virtual Printer; ipvlan in L3 mode gets a warning as well, since it
    passes no broadcast or multicast: the slicer can't find the Virtual
    Printer, and printers can only be found with the subnet scan. Where the
    mode cannot
    be read (Podman on a host with no container bridges, for instance) the
    check says so rather than guessing; if discovery and the Virtual Printer
    work, there is nothing to change.

    **Network subnet** compares the printer against the network configured on
    whichever of Bambuddy's interfaces routes to it, at that interface's real
    prefix. A `/22`, a `/16` or a `/25` is read as written, and on a host with
    several NICs the printer is compared against the one it is actually
    reached through. If no prefix can be established the check is skipped —
    it will not assert that two addresses are on different networks without
    knowing how far the network reaches.

Open it from any of:

- The **printer card** — a *Run diagnostic* button appears when a printer is offline.
- The **Add Printer** dialog — *Run diagnostic* tests the address and credentials before you save.
- **System page → Connection Diagnostic** — run it for any configured printer on demand.

Most "won't connect" and "won't print" problems are identified here in a few seconds.

---

### Printer Won't Connect or Shows Offline { #printer-wont-connect }

**Symptoms:** Printer shows as offline or disconnected, red indicator

**Solutions:**

1. **Verify Developer Mode is enabled**
   - Check printer: Settings > Network > LAN Only Mode (must be ON)
   - Then enable Developer Mode (appears after LAN Only Mode)
   - Toggle off and on to get a fresh access code

2. **Check IP address**
   - Verify IP in printer network settings
   - Ensure IP hasn't changed (use static IP or DHCP reservation)

3. **Verify access code**
   - Access code changes when Developer Mode is toggled
   - Copy the code exactly (case-sensitive)
   - If the printer actively refused the code, the log says so:
     `MQTT connection refused by the printer: Not authorized`. Run the
     **Connection Diagnostic** — the *Printer credentials* check names the
     cause when the printer told us, and hedges when all Bambuddy knows is
     that there is no session (a rebooting printer, or one already at its
     limit of simultaneous connections, looks the same from outside).

4. **Check network connectivity**
   ```bash
   ping YOUR_PRINTER_IP
   ```

5. **Verify ports are accessible**
   - MQTT: Port 8883
   - FTPS: Port 990

   ```bash
   telnet YOUR_PRINTER_IP 8883
   ```

6. **Check firewall rules**
   - Ensure Bambuddy server can reach printer
   - Check both server and network firewalls

---

### Connection Drops Frequently

**Symptoms:** Printer connects but disconnects intermittently

**Solutions:**

1. **Check WiFi signal strength**
   - View signal strength on printer card
   - Move printer closer to router if weak

2. **Network congestion**
   - Too many devices on network
   - Try a dedicated network/VLAN

3. **Router issues**
   - Restart router
   - Check for firmware updates
   - Disable "smart" features that may interfere

4. **Check Bambuddy logs**
   ```bash
   tail -f logs/bambuddy.log
   ```

5. **Enable FTP retry**
   - Go to Settings > General > FTP Retry
   - Enable retry with 3 attempts and 2 second delay
   - Increase connection timeout (default 30s) for slow WiFi
   - Helps with intermittent connection issues during file transfers

!!! info "Printers that drop off and never come back"
    From 1.2.6 Bambuddy watches for this. A printer that had a working
    connection, has been silent for five minutes, and still answers on its MQTT
    port has its session rebuilt automatically — the log records how long it was
    gone and what the last connection error was. Printers that are switched off
    are left alone, so powering a farm down overnight does not cause reconnect
    churn. On earlier versions a session that died without recovering could stay
    down until something else prompted a reconnect.

!!! info "Commands are not sent again after a reconnect"
    From 1.3.1, commands that were still waiting for the printer's
    acknowledgement when the connection dropped are discarded when it comes
    back, so an old Stop or print start can't hit the print that is running
    now. The log line "Dropped N command(s) queued on the previous MQTT
    connection" shows when that happened. A command sent in the seconds before
    a drop may not arrive: send it again.

---

### A1/A1 Mini FTP Issues

**Symptoms:** File transfers fail with "read operation timed out" on A1 or A1 Mini printers

**Background:**

A1 and A1 Mini printers have different FTP/SSL behavior than X1C/P1S printers. They have issues with SSL encryption on the FTP data channel, causing transfers to hang or timeout waiting for completion responses. Bambuddy v0.1.6+ automatically detects A1/A1 Mini printers and skips SSL on the data channel while keeping the control channel encrypted via implicit FTPS.

**Solutions:**

1. **Update to latest Bambuddy version**
   - Version 0.1.6+ automatically handles A1 SSL compatibility
   - No manual configuration required

2. **Increase FTP timeout for weak WiFi**
   - Go to Settings > General > FTP Retry
   - Increase connection timeout from default 30s to 60-120s
   - A1 printers often have weaker WiFi signal than X1C/P1S

3. **Improve WiFi signal**
   - A1 printers are known to have weak WiFi reception
   - Check signal strength on printer card (-30 to -50 dBm = excellent, -50 to -70 dBm = fair, below -70 dBm = weak)
   - Move printer closer to router or add a WiFi extender

4. **Enable FTP retry**
   - Go to Settings > General > FTP Retry
   - Enable retry with 3-5 attempts and 2-3 second delay
   - Combined with longer timeout, helps recover from transient failures

---

### Wrong Printer Status

**Symptoms:** Status shows idle when printing, or vice versa

**Solutions:**

1. **Wait for sync**
   - Status updates every few seconds
   - Refresh the page

2. **Check MQTT debug**
   - Enable MQTT debug logging
   - Verify messages are being received

3. **Restart connection**
   - Delete printer from Bambuddy
   - Re-add with correct details

### The Printer Accepts Every Job and Starts None of Them

**Symptoms:** The 3MF uploads fine, the queue item goes to *Printing*, and the
printer stays idle. After a few minutes the job fails. Temperature and filament
controls report success and the printer ignores them. Printing the same file
straight from Bambu Studio or OrcaSlicer works.

**Cause:** the printer rejected the command because it could not verify it —
HMS **0500-0500-0001-0007**, *MQTT command verification failed*. Bambu Lab
firmware from `01.08.03.00beta` / `01.08.05.00` authenticates control commands,
and **Developer Mode** is the documented way to turn that off for LAN control.

This is confusing to diagnose because the printer keeps answering *queries*
normally. Status, AMS contents, RFID tags and the camera all keep working, so
the connection looks perfectly healthy — only commands are being dropped.

**Fix:**

1. On the printer: **Settings > Network**, turn on **LAN Only Mode**, then
   enable **Developer Mode** (it appears once LAN Only Mode is on).
2. **Restart the printer.** The setting does not take effect until it reboots.
3. Re-check the access code — it changes when the mode is toggled.
4. Start the job again.

!!! note "Bambuddy 1.2.6 and newer"
    Bambuddy now shows this error on the printer card with the fix attached, and
    fails the queue item immediately rather than re-uploading the file twice
    more. On older versions nothing surfaced it — the queue item failed with a
    message about the SD card, and the Connection Diagnostic reported Developer
    Mode as *passing*, because the probe it uses cannot tell this firmware's
    silent refusal apart from a normal answer.

---

### Printer Looks Like It's Trying to Re-Start the Last Print After Power-On

**Symptoms:** Every time you power the printer on, the touchscreen shows the last printed file's name, and it looks as though Bambuddy or the printer is about to start that print again.

**This is the printer's firmware, not Bambuddy.** The Bambu Lab firmware (A1, A1 mini, P1, X1, H2D) keeps the **last** `gcode_file` and `subtask_name` in its MQTT status payload after a print finishes. Those fields persist across power cycles and are echoed in every status push, even when the printer is sitting idle. The touchscreen displays them too.

Bambuddy only acts on a real **state transition** (`IDLE → PREPARE / RUNNING`). It never sends a print command just because the last filename is still visible. You can confirm this in your support bundle log — a queued auto-start always shows up as a `print_scheduler` "Queue check" → "Starting queue item N" → `PRINT COMMAND` line. If you don't see those lines around the power-on time, Bambuddy isn't starting anything.

**What to check on the printer:**

1. **Touchscreen prompt** — if a "Resume last print?" or "Start print?" dialog is open, dismiss it on the printer itself.
2. **HMS errors** — codes like `0500_C010` (MicroSD card read/write exception) can leave the printer in a state where the touchscreen still shows a print as "ready". Reseat or replace the MicroSD card; if the error persists, contact Bambu Lab Support.
3. **Saved task on the printer** — the printer may keep the file in its own queue/history. Clear it from the printer's storage UI directly.

If you have **already** deleted the queue item in Bambuddy and removed the file from the printer's backup/cache folder and it still happens, the issue is with the printer firmware or hardware, not with Bambuddy.

---

## :material-sd: SD Card Issues

### Prints Won't Start / File Transfer Fails

**Symptoms:** Cannot start prints from Bambuddy, file transfers fail, or "No SD card or USB drive" errors

**Solutions:**

1. **Ensure an SD card or USB drive is inserted**
   - An SD card, or a USB drive on printers that store files on one, is **required** for Bambuddy to work with your printer
   - Check that it is properly inserted in your printer
   - The printer should recognize the SD card in its file browser

2. **Check SD card health**
   - Try a different SD card if transfers fail frequently
   - Format the SD card using the printer's built-in format function
   - Use a high-quality SD card (Class 10 or better recommended)

3. **SD card full**
   - Check available space on the SD card
   - Delete old files from the printer's storage
   - Use Bambuddy's File Manager to clean up files

!!! tip "Queued jobs wait for the card"
    When a printer refuses to store a queued job's file (553), the job stays in the queue and shows *"refused to store the file — check its SD card or USB drive"*. Once the card or drive is fixed, the job is sent again at the next retry, within an hour at most, or right away when the printer reconnects after a restart. See [Background Print Dispatch](../features/print-queue.md#background-print-dispatch).

!!! warning "SD Card Required"
    Bambuddy requires an SD card in your printer for:

    - Starting prints from Bambuddy or the print queue
    - Transferring files to/from the printer
    - Archiving completed prints (downloading 3MF files)
    - Firmware updates for LAN-only printers

---

## :material-archive: Archiving Issues

### Prints Not Being Archived

**Symptoms:** Prints complete but don't appear in archives

**Solutions:**

1. **Check SD card is inserted**
   - An SD card is required for archiving to work
   - Verify the SD card is properly inserted and recognized

2. **Check printer connection**
   - Must be connected during and after print
   - Verify green connection indicator

3. **Check FTP access**
   - Port 990 must be accessible
   - Try downloading a file manually

4. **Check disk space**
   - Ensure enough space for 3MF files
   - Clear old files if needed

5. **Enable FTP retry for weak WiFi**
   - P1S, X1C, A1, and other printers often have weak WiFi
   - Go to Settings > General > FTP Retry
   - Enable retry with 3-5 attempts and 2-3 second delay
   - Increase connection timeout to 60-120s for A1/A1 Mini
   - This helps when FTP transfers fail intermittently

6. **Check logs for errors**
   ```bash
   grep -i "archive\|error" logs/bambuddy.log
   ```

---

### Archive Card Has Only a Name

**Symptoms:** The print is archived with its name and timing, but there is no thumbnail, no filament total, no layer count, and the Reprint button is greyed out. Other printers on the same Bambuddy install archive normally.

**Background:**

Bambuddy reads a print's 3MF and its cover over FTPS on port 990. On every Bambu model that port serves **external storage only** — the SD card or USB stick. It is not a view of the printer's whole filesystem.

On H2-series, P2S and X2D, **Bambu Studio** puts the sliced file on the printer's **internal storage** instead, uploading over a separate service on port 6000.

That is where the printer *put* it, which is not always the same as where FTPS can *read* it. Some H2D firmware keeps a copy of the same file under `/cache` on the card and hands it over on request, and those prints archive in full. So Bambuddy looks before it gives up: the printer names the exact file, and checking for it costs one connection. Where no copy exists — an H2C or P2S with the file only on internal storage — there is nothing to fetch at any path, and the archive holds only what the printer reported over MQTT.

What decides it is the slicer, not the printer and not your settings. Measured on an H2C, an H2D and an X1C — same Bambu Studio, same model, one minute apart, all three reporting "Store sent files on external storage" as **on**:

| Printer | Where Bambu Studio put it | Archive |
| --- | --- | --- |
| H2C | internal storage | name and timing only |
| H2D | internal storage | name and timing only |
| X1C | external storage | complete |

Treat the last column as "what those printers did on that day", not a rule: a later H2D report ([#2856](https://github.com/maziggy/bambuddy/issues/2856)) had the same `brtc://emmc` dispatch with a perfectly readable copy on the card, which is why Bambuddy now checks each print rather than reading the answer off the URL.

The **X2D** behaves like the H2 series. That one is not from the run above but from a user report ([#3126](https://github.com/maziggy/bambuddy/issues/3126)), whose log carries the same `brtc://emmc` dispatch with a card in the slot and OrcaSlicer archiving the same project in full on the same printer.

The same H2C and H2D sliced in **OrcaSlicer** put the file on the card and archived in full, and turning "Store sent files on external storage" *off* made no difference to that — OrcaSlicer always uploads over FTPS. So the toggle does not control this on H2-series, P2S or X2D, in either direction.

Bambu Studio's **Send** dialog does offer a storage picker — **Cache** (the printer's internal memory) or **External** — and choosing External puts the file on the card where Bambuddy can read it. Its **Print** button offers no such choice (tested on an H2D) and goes to Cache every time. So staying in Bambu Studio means sending first and starting the print as a second step. [BambuStudio#10481](https://github.com/bambulab/BambuStudio/issues/10481) tracks the default.

You can tell which storage a print used from the log:

```bash
grep '"url"' logs/bambuddy.log
```

`"url": "ftp://<name>"` means the card, and the archive will be complete. `"url": "brtc://emmc/<name>"` means internal storage — then the next lines say how it ended: `Downloaded: /cache/<name>` if the printer kept a readable copy after all, or `Skipping the 3MF lookup` if it did not.

**Solutions:**

All the routes below need a card or stick in the printer. On X1 and P1 series, where Bambu Studio already uses external storage, only the first point applies.

1. **Insert a card or stick**
      - Check Settings > Printers > Connection Diagnostic: `Store sent files on external storage` reports `no_media` when the slot is empty
      - The setting itself lives in the printer's own Print Settings on current firmware, and in Bambu Studio / OrcaSlicer's Device tab on older versions. It is worth having on, but on H2-series, P2S and X2D it will not change where Bambu Studio sends the file

2. **Start the print from Bambuddy instead of the slicer**
      - Bambuddy uploads over FTPS itself, so the file lands on external storage and the archive is complete, on every model

3. **Slice in OrcaSlicer**
      - OrcaSlicer always uploads over FTPS, so its prints archive in full on H2-series too
      - It will refuse to send with an empty slot — "storage needs to be inserted before printing via lan" — rather than silently falling back to internal storage

4. **Send from Bambu Studio with External picked, then start the print**
      - The picker is in the **Send** dialog only; **Print** always uses Cache
      - Start it from the printer's own screen, from Handy, or from Studio's device page — all three archive in full
      - Two steps rather than one, but it keeps you in Bambu Studio

5. **Attach the print file afterwards**
      - If you still have the sliced `.gcode.3mf`, **Attach Print File** in the archive's context menu fills the archive in (see [Attaching the print file afterwards](../features/archiving.md#attaching-the-print-file-afterwards))
      - This also helps when the file is on the card under another name than the project's, which Bambuddy cannot find by itself

6. **Accept the partial archive**
      - Name, timing, status, and the finish photo still work; only the slicer-derived data is missing

!!! info "Files already on internal storage cannot be recovered"

    Bambuddy can list what is on a printer's internal storage over the port-6000 tunnel, but the firmware refuses to serve those files back, so a print already sent there by Bambu Studio cannot be archived after the fact. [Issue #2762](https://github.com/maziggy/bambuddy/issues/2762) tracks uploading over that tunnel, which would remove the card requirement from route 2 — it would not change what Bambu Studio does.

---

### "Print Again" From the Printer's Screen { #print-again-from-the-printer }

**Symptoms:** A print archived in full the first time. Started again with **Print again** on the printer's screen, the new run's archive has a name and timing but no thumbnail, filament or 3MF. The log shows `Could not find 3MF file for print`, often after `Skipping the 3MF lookup for printer 1: internal_history`.

**Background:**

On a reprint from its screen, the printer does not say which file on the card it is printing. It reports its own internal copy under a generic name (`file:///userdata/project_file.gcode.3mf`), which FTPS cannot serve. It also reports the model's title from inside the 3MF and the plate (`plate_3.gcode`). When the title differs from the file name on the card, nothing Bambuddy can build from those names finds the file.

Bambuddy recognises the reprint instead. It looks for an earlier run of the same job on the same printer that was archived with its 3MF: same title, same plate, and the same layer count when the printer has already reported one. The earlier run must have been sent from the slicer or started on the printer. If one is found, the new run's archive uses that 3MF, and the log says so:

```
No 3MF on printer 1 for <title> (/data/Metadata/plate_3.gcode); using the 3MF of archive 14, an earlier run of the same job
```

Without such an earlier archive, the new run gets the name-and-timing archive as before. The printer gives no other way to tell which file it is printing.

---

### Archive Card Is Empty After a Slow Transfer { #ftp-transfer-timed-out }

**Symptoms:** The archive holds a name and timing but no thumbnail and no slicer data, on a printer whose other prints archive fine. It happens on big files, on prints started while the printer was busy, or on a worn SD card. The log says the download timed out rather than that the file was missing:

```
FTP download timed out after 30.0s (plus 30.0s grace) for /<print>.gcode.3mf
Download 3MF from /<print>.gcode.3mf failed after 4 attempts
Could not find 3MF file for print: <print>.gcode.3mf
```

**Background:**

The file is on the card and the printer is serving it. What ran out was time. Bambuddy fetches a print's 3MF at the moment the print starts, which is the busiest moment the printer has: it is streaming its camera, publishing status over MQTT, and often still finishing the upload of the job itself. A large 3MF against all of that does not reliably finish inside the transfer budget, and the same file downloads in seconds once the printer settles.

This is the one empty-archive cause where the card was never the problem, so the usual advice — check "Store sent files on external storage", check the slot — does not apply. You can tell it apart from a genuinely missing file by the log lines above: a file that is not on the card is answered with `550` and Bambuddy moves straight to the next path, without a timeout.

**What Bambuddy does about it on its own:**

From 1.2.6, a print that ends this way is not given up on. Bambuddy goes back for the file after one minute, four minutes and ten minutes, and fills the archive in where one of those lands — the thumbnail, the filament totals and the layer count all appear on the existing card, and the empty-archive banner stops counting it. Opening the print's card in the meantime does the same thing sooner, because the cover has to fetch the file anyway.

So a card that is still empty an hour later is one where every attempt also ran out of time.

**Solutions:**

1. **Raise the transfer timeout**
      - **Settings > Network > FTP Retry > Connection Timeout**, up to 300 seconds
      - It is a database setting and takes effect immediately — no restart, no rebuild
      - Worth doing on any install that prints files over ~15 MB, and on A1 and P1 series generally

2. **Check the card**
      - A worn card is the usual reason a transfer that used to fit no longer does: the same 5.4 MB file measured 45 s off a worn P1S card and 25 s off a new one
      - Cards are consumables; replacing one is cheaper than the time spent on this

3. **Give the printer less to do at print start**
      - Closing the camera stream on the Dashboard while a print starts leaves more of the printer's link for the transfer
      - Starting the print from Bambuddy rather than the slicer avoids Bambuddy and the slicer competing for the same connection

---

### Print Started on the Printer Has No Thumbnail

**Symptoms:** The archive holds a name and timing but no thumbnail, no filament total and no layer count — and it happens only for prints you started from the printer's own screen, from Handy, or by picking a file the printer already had. Prints sent from a slicer on the same machine archive in full.

**Background:**

This is the section above with the slicer taken out of it. Nothing was sent for these prints: the file was already on the printer, in its own model library, and starting it from the screen only tells the firmware which one to run.

That library lives on the printer's internal storage under `/userdata/model/history/`, and port 990 does not serve it. So there is no `.gcode.3mf` for Bambuddy to read, and no slicer setting changes that — "Store sent files on external storage" governs where a slicer *puts* a file it is sending, and nothing was sent.

The printer announces where the file lives when the print begins, and Bambuddy reads it:

```bash
grep 'Print destination from the report topic' logs/bambuddy.log
```

`file:///userdata/model/history/<name>.gcode.3mf` is this case. Bambuddy still checks before giving up, because some printers keep a copy of recently used jobs under `/cache` and hand it over — those prints archive in full, thumbnail included. The copy is what rotates out: on an H2S `/cache` holds about eight files, so the same job archives completely today and partially next month.

**Solutions:**

1. **Fill in what the printer knows**
      - The printer's own file browser lists the sliced weight and print time for each job in its library
      - Open the archive, choose **Edit Archive**, and enter it under **Filament used (g)** — the cost follows from it, and the Projects and statistics totals pick it up

2. **Start the print from Bambuddy**
      - Bambuddy uploads over FTPS itself, so the file lands where it can be read back and the archive is complete

3. **Re-send from the slicer instead of re-printing from the library**
      - A re-print of a job you still have in the slicer archives in full when it is sent again, on any model where the slicer uploads over FTPS

!!! note "The blank archive is not a failed lookup"

    Before Bambuddy read that URL, these prints spent ~110 FTPS connections over six seconds asking every path in turn, then archived blank with no stated reason. It now goes straight to the handful of paths a copy could be at. A shorter gap in the log for these prints is the fix working, not a lookup being skipped.

---

### Wrong Timelapse Attached to Archive

**Symptoms:** After a print, the archive shows a timelapse from a previous print

**Background:**

In LAN-only mode (no cloud connection), Bambu printers don't sync their clock via NTP, so file modification times are unreliable. Bambuddy v0.1.9b+ uses a snapshot-diff approach instead of relying on mtime: it records which timelapse files exist before the print completes, then detects the new file that appears after encoding. If no new file is detected after retries, it falls back to matching the print name against filenames.

**Solutions:**

1. **Update to latest Bambuddy version**
   - Version 0.1.9b+ fixes the timelapse detection logic
   - No manual configuration required

2. **Manual scan if auto-detection missed**
   - Open the archive
   - Click **Scan for Timelapse** button
   - This uses print-name matching and timestamp proximity

3. **Check printer storage**
   - Ensure the SD card has enough free space
   - Old timelapse files may fill up the timelapse directory

---

### Calibration Prints Being Archived

**Symptoms:** Calibration prints (flow rate, vibration compensation, bed leveling) appear in archives

**Background:**

Bambu printers announce their own calibration routines over MQTT through the
same print-start event a real print uses, so Bambuddy has to recognise them by
name. Four shapes exist and all of them are filtered:

| Routine | How the printer reports it | Filtered since |
|---------|---------------------------|----------------|
| Bed levelling, vibration compensation | An internal gcode path under `/usr/`, e.g. `/usr/etc/print/auto_cali_for_user.gcode` | v0.1.9b |
| Auto pressure-advance (K profile) line, run before a print when flow dynamics calibration is on | The subtask name `auto_pa_line_calib_mode`, with no path at all | v1.2.6 |
| Manual pressure-advance (K profile) line, started by hand from the printer or the slicer | The subtask name `pa_line_calib_mode`, with no path at all | v1.2.6 |
| Manual pressure-advance (K profile) pattern, started by hand from the printer or the slicer | The subtask name `pa_pattern_calib_mode`, with no path at all | v1.2.6 |

Filtered runs create no archive and send no print-started or print-completed
notification.

The match is exact, so a file you have deliberately named after a calibration -
`auto_pa_line_calib_mode_v2.3mf`, or your own calibration cube - is still
archived as the print it is.

**Solutions:**

1. **Update to latest Bambuddy version**
   - v1.2.6+ filters every routine above

2. **Delete unwanted calibration archives**
   - Search the archives for `auto_cali` or `auto_pa_line` to find rows created before the upgrade
   - Select and delete any you don't want

---

### Duplicate Archives

**Symptoms:** Same print appears multiple times

**Solutions:**

1. **Enable duplicate detection**
   - Go to Settings > General
   - Enable duplicate detection

2. **Clean up duplicates**
   - Filter archives by name
   - Delete unwanted duplicates

---

### Missing Thumbnails

**Symptoms:** Archive cards show placeholder instead of thumbnail

**Solutions:**

1. **Check 3MF file**
   - Some files don't include thumbnails
   - Re-slice with thumbnail enabled

2. **Regenerate thumbnails**
   - Bambuddy can regenerate from 3MF
   - Check Settings > Maintenance

---

### Wrong Plate Thumbnail on Printer Card During a Multi-Plate Print

**Symptoms:** The printer card shows a thumbnail from a different plate than the one currently printing.

**Cause:** Some firmware versions (e.g. P1S 01.10.00.00) only put the bare `.3mf` filename in the MQTT `gcode_file` field, omitting the `Metadata/plate_N.gcode` path. Without the plate path the cover route used to default to plate 1's thumbnail.

**Resolution:** Fixed in 0.2.4b2. Bambuddy now records the plate it dispatched at publish time and prefers that record over parsing the gcode path. For prints started outside Bambuddy (e.g. Bambu Studio direct), the cover route additionally scans the downloaded 3MF for a unique `Metadata/plate_*.gcode` to identify the active plate. If you still see the wrong thumbnail on 0.2.4b2 or later, ensure the print was dispatched from Bambuddy and capture a support package — the resolved plate is logged at INFO level (`Cover: resolved plate N`).

---

### Cover Thumbnail Stuck Loading During an Active Print

**Symptoms:** Printer card shows a loading state instead of a thumbnail; logs show `FTP connection timed out` to the printer.

**Cause:** Bambu printers run a single-socket FTP server that prioritises the active print. While a print is running, concurrent FTP reads (for the cover thumbnail) sometimes time out — especially on large 3MF files (50 MB+) where the read window is tight. An aborted upload to the printer can also wedge the FTP session until the printer is restarted.

**Resolution:** As of 0.2.4b2, Bambuddy registers the local archive 3MF in the cover-cache at dispatch time, so the cover route reads the file straight from disk rather than refetching it over FTP. This applies to any print dispatched **from Bambuddy** (archive card, file manager, queue). If you see this on a Studio-direct print:

- Wait — the cover route caches successful downloads, so once it makes it through once subsequent loads are instant.
- If FTP repeatedly times out, restart the printer to clear any stuck FTP session from a previous aborted upload.

---

## :material-camera: Camera Issues

### Every camera stopped after updating to 1.2.5.4 { #cameras-uvloop }

**Symptoms:** live view shows "Connection lost" on every RTSP printer (X1, H2, P2) at once, and the in-app Camera Diagnostic reports `capture_exception` at **0 ms** while network reachability passes. A1 and P1 are unaffected.

That 0 ms is the tell — the failure happens before a socket is opened. Bambuddy is running on **uvloop**, which it is not shipped on. Fixed in 1.2.5.5, but the underlying misconfiguration is worth correcting because it also risks silently truncated Virtual Printer uploads — see [Uploads to the VP arrive corrupt](#uploads-to-the-vp-arrive-corrupt-the-real-printer-cant-start-the-job).

Check which loop your service uses:

```bash
systemctl show bambuddy --property=ExecStart --value | grep -o -- '--loop [a-z]*'
```

No output means no loop is pinned, so uvicorn picks uvloop. Running `install/update.sh` (or `update_macos.sh`) from 1.2.5.5 onwards adds the flag for you and backs the file up first. To do it by hand, add `--loop asyncio` to the uvicorn command in your service file and restart.

This affects installs whose service file Bambuddy's own installer did not write — the Proxmox VE Helper-Scripts LXC composes its own — and native installs created before 2026-07-05, since updating has never rewritten an existing service file. Docker is unaffected: the image pins the flag itself.

### Camera Won't Stream

**Symptoms:** Camera page shows error or black screen

**Solutions:**

1. **Check ffmpeg installation**
   ```bash
   ffmpeg -version
   ```

   Install if missing:
   ```bash
   # Ubuntu/Debian
   sudo apt install ffmpeg

   # macOS
   brew install ffmpeg
   ```

2. **Verify camera is enabled**
   - Check printer settings
   - Camera must be enabled in printer settings

3. **Check connection**
   - Camera requires active printer connection
   - Verify printer shows as connected

4. **Try snapshot mode**
   - Click "Snapshot" instead of "Live"
   - May work when streaming doesn't

5. **Check for a second connection to the camera**

    Most Bambu printers accept **exactly one** camera connection at a time —
    the chamber-image socket on port 6000 (A1 / P1), or the RTSP socket on
    port 322 (X1 / H2 / P2). Bambuddy therefore opens one connection per
    printer and fans it out to every viewer (camera page, cam-wall tile,
    embedded viewer, popup) rather than one per viewer.

    If a second connection ever overlaps, the printer keeps feeding the first
    one and the newcomer receives nothing — the page goes black and stays
    black until the printer's TCP keepalive reaps the orphan, which takes
    **around 20 minutes**. A black stream that recovers on its own after
    roughly that long is the signature.

    While the screen is black, check how many connections the printer has:

    ```bash
    # A1 / P1 (chamber image)
    ss -tn | grep :6000

    # X1 / H2 / P2 (RTSP)
    ss -tn | grep :322
    ```

    More than one line means something is holding an extra socket open —
    another tool talking to the same printer (Bambu Studio, Home Assistant,
    a second Bambuddy instance) is the usual cause. Close it and reload the
    camera page.

---

### Stream Freezes

**Symptoms:** Video starts but freezes

**Solutions:**

1. **Network bandwidth**
   - Lower FPS setting
   - Check network congestion

2. **Check ffmpeg processes**
   ```bash
   ps aux | grep ffmpeg
   ```

   Kill orphaned processes:
   ```bash
   killall ffmpeg
   ```

3. **Refresh the stream**
   - Click refresh button
   - Close and reopen camera page

---

### Server CPU Pinned While Cameras Are Open

**Symptoms:** CPU (and often RAM) maxed out on a multi-printer setup; `ffmpeg` processes at the top of `top` or `docker stats`

**Background:**

On X1, X2, H2 and P2 printers the camera arrives as H.264 over RTSP, which a browser cannot display directly, so Bambuddy transcodes it to MJPEG in software. Budget roughly **one CPU core per open 1080p stream**. A1 and P1 printers use a different protocol with no transcode and are close to free.

This is a limit of the transcode, not a misconfiguration — and it is reached by the number of cameras open at once, not by the number of printers you own.

**Solutions:**

1. **Confirm it is cameras** — close every camera window and kiosk tab, switch the Printers page to card view, and see whether the load drops. Bambuddy never streams a camera that nobody is watching.
2. **Lower the Cam Wall live-stream count and raise the snapshot interval**, on every browser and kiosk showing a wall.
3. **Check AI failure detection** is off, or scoped to specific printers — **Monitor all connected printers** is selected by default, so both providers can capture camera frames whenever a monitored printer is actively printing.

See [Running a Large Farm](farm-sizing.md) for the measured numbers, the full set of knobs, and the work under way to remove the transcode.

---

## :material-bell: Notification Issues

### Notifications Not Sending

**Symptoms:** No notifications received

**Solutions:**

1. **Test the provider**
   - Go to Settings > Notifications
   - Click "Send Test"
   - Check for errors

2. **Verify configuration**
   - Double-check API keys/tokens
   - Verify phone numbers include country code

3. **Check quiet hours**
   - Notifications suppressed during quiet hours
   - Verify current time vs quiet hours setting

4. **Check event triggers**
   - Ensure desired events are enabled
   - Check printer filter settings
   - **Obico or OctoEverywhere detections**: enable the dedicated **AI Failure Detection** toggle, not "Printer Error", and check that the notification provider's printer filters include the monitored printers (see [Failure Detection](../features/failure-detection.md))

---

### Notification Variables Empty

**Symptoms:** Messages show "Unknown" or blank for variables

**Solutions:**

1. **Update to latest version**
   - Variable handling improved in recent versions

2. **Check print data**
   - Some variables require specific print data
   - May show "Unknown" for incomplete prints

---

## :material-database: Database Issues

### Database Errors

**Symptoms:** 500 errors, data not saving

**Solutions:**

1. **Check disk space**
   ```bash
   df -h
   ```

2. **Verify database integrity**
   ```bash
   sqlite3 bambuddy.db "PRAGMA integrity_check;"
   ```

3. **Restore from backup**
   - If corrupted, restore from backup
   - See Backup & Restore guide

### "Database is locked" Errors

**Symptoms:** Intermittent "database is locked" errors, especially with multiple printers

**Background:**

Bambuddy v0.2.0b+ uses SQLite WAL (Write-Ahead Logging) mode, which significantly reduces lock contention by allowing simultaneous reads during writes. WAL mode is automatically enabled on startup along with a 5-second busy timeout.

**Solutions:**

1. **Update to latest Bambuddy version**
   - WAL mode is automatically enabled on startup — no configuration needed

2. **Check for WAL files**
   - SQLite WAL mode creates `bambuddy.db-wal` and `bambuddy.db-shm` files next to the database
   - These are normal runtime files and should not be deleted while Bambuddy is running
   - They are cleaned up automatically when the database is closed properly

3. **Docker volume mounts**
   - Ensure the data directory volume has sufficient write permissions
   - WAL files must be on the same filesystem as the database

4. **Move to PostgreSQL if you run more than ~10 printers**
   - SQLite allows only one writer at a time across the whole database, and WAL plus the busy timeout only absorb short collisions. On a large farm, dispatch and completion writes overlap constantly and some of them are not retried
   - See [PostgreSQL Support](../features/postgresql.md#migrating-from-sqlite) and [Running a Large Farm](farm-sizing.md)

---

### Search Not Working

**Symptoms:** Search returns no results or wrong results

**Solutions:**

1. **Rebuild FTS index**
   - Go to Settings > System Info
   - Click "Rebuild Search Index"

2. **Check search syntax**
   - Use quotes for exact phrases
   - Check for typos

---

## :material-power-plug: Smart Plug Issues

### Tasmota Plug Not Responding

**Symptoms:** Can't control Tasmota smart plug

**Solutions:**

1. **Verify IP address**
   - Check plug still has same IP
   - Use static IP or DHCP reservation

2. **Test Tasmota interface**
   - Open `http://PLUG_IP` in browser
   - Verify Tasmota web interface loads

3. **Check network access**
   ```bash
   curl "http://PLUG_IP/cm?cmnd=Status%200"
   ```

---

### REST/Webhook Plug Not Responding

**Symptoms:** Can't control REST/Webhook smart plug

**Solutions:**

1. **Test the URL with curl**
   ```bash
   curl -X POST "http://your-device:8080/api/endpoint" -d "ON"
   ```

2. **Verify network access**
   - Ensure the target service is reachable from Bambuddy's network

3. **Check headers**
   - Custom headers must be valid JSON (e.g., `{"Authorization": "Bearer token"}`)

4. **Check HTTP method**
   - Ensure the method (GET/POST/PUT/PATCH) matches what the target API expects

5. **Check the target service's logs**
   - Look for authentication errors or invalid request formats

---

### Auto Power-Off Not Working

**Symptoms:** Printer doesn't turn off after print

**Solutions:**

1. **Check feature is enabled**
   - Settings > Smart Plugs > Auto Power Off

2. **Check the Turn Off Delay Mode**
   - With **Temp**, the plug stays on if the nozzle or bed is still above its threshold an hour after the print: raise the threshold or use **Time**

3. **Check for queued prints**
   - Won't power off if more prints queued

---

## :material-printer-3d-nozzle: Virtual Printer Issues

### Slicer shows no AMS / no filament slots / no temperatures

If your VP **has a target printer configured**, the slicer should show live AMS slots, FTS / dual-extruder routing, k-profiles, temperatures, and the camera stream — same view as a direct slicer connection. If the panel is empty, check:

1. **Target printer set?** Settings → Virtual Printer → check the VP has a target printer selected. The mirror only runs when this is set.
2. **Target printer connected?** Bambuddy must be online with the real printer (Settings → Printers shows green status). The bridge has nothing to mirror if Bambuddy itself isn't talking to the printer.
3. **Restart Bambuddy** after setting the target — the bridge attaches at VP startup.

If your VP has **no target printer set**, the slicer sees synthetic stub state by design — the VP is a pure file receiver. Set filaments manually, hit Send, then dispatch to a real printer from Bambuddy's UI later. To enable live mirror, set a target printer in Settings → Virtual Printer.

See the [Virtual Printer guide](../features/virtual-printer.md#live-target-printer-mirror) for the full explanation.

### Slicer camera shows "LAN connection failed"

In File Manager, Review and Queue mode, the slicer's camera view goes through Bambuddy's camera bridge, which signs in to the target printer with the printer's own code. Check:

1. **A target printer is set** on the virtual printer. Without one there is no camera to show.
2. **The camera port is reachable** from the slicer: 322/tcp for X1, X2, H2 and P2 targets, 6000/tcp for A1 and P1 targets (firewall, Docker port mapping).
3. **The slicer uses the current code.** A VP with a target takes the printer's access code, read-only, and changing the target changes it. If you bound the VP before that, re-add it in Bambu Studio / OrcaSlicer.
4. **With a personal access code**, the user needs the **camera:view** permission.

In Proxy mode the camera is passed through to the printer as it is; check that the printer's own LAN live view works.

### Slicer can't find the Virtual Printer

See [Slicer Can't Find or Connect to Virtual Printer](../features/virtual-printer.md#slicer-cant-find-or-connect-to-virtual-printer) in the Virtual Printer guide — covers SSDP, bind ports (3000/3002), TLS certificate, and cross-subnet setups.

### Slicer reports "code=-1" when connecting to the Virtual Printer

`Connect <printer name> failed! [SN:<###>, code=-1]` means the slicer refused the TLS connection: it doesn't have this Bambuddy's certificate in its `printer.cer` (never added, or removed by a slicer update), or the computer's clock is wrong. Add the certificate with the [certificate script](../features/virtual-printer.md#the-easy-way-the-certificate-script) from **Settings → Virtual Printer** or the **Connect slicer** page, check the clock, and restart the slicer. Details: [TLS Connection Failed / Error -1](../features/virtual-printer.md#tls-connection-failed-error-1).

### Print uploads fail at ~10% ("Failed to send") in Docker bridge mode

**Symptoms:** The VP is added manually by the Docker host's IP. Detection, MQTT, status, and camera all work, but sending a print job fails around 10% with **"Failed to send"**. A tcpdump shows the bind/detect exchange (port 3002) succeed and then the session close — with no connection ever attempted to FTPS port 990 or the passive-data ports.

**Cause:** The upload is the one flow where the printer advertises its own IP to the slicer as the FTP target. Inside a default-bridge container the only address that exists is the NAT IP (e.g. `172.17.0.10`), so that's what gets advertised — and your LAN client has no route to it, so the FTP connection never leaves the machine. The container cannot discover the host's real LAN IP on its own, and `VIRTUAL_PRINTER_PASV_ADDRESS` only overrides the FTP passive-data address, not the advertised identity (and the slicer never reaches the FTP stage to use it).

**Resolution:** Either tell the container which address to advertise, or give it a LAN-routable one of its own.

Quickest fix, if you need to stay on bridge networking ([#2930](https://github.com/maziggy/bambuddy/issues/2930)) — set both to your Docker host's LAN IP and restart the container:

```yaml
environment:
  - VIRTUAL_PRINTER_ADVERTISE_ADDRESS=192.168.1.100
  - VIRTUAL_PRINTER_PASV_ADDRESS=192.168.1.100
```

`VIRTUAL_PRINTER_ADVERTISE_ADDRESS` replaces the advertised identity, which is the part that was sending your slicer to `172.17.0.10`. Check the log for the line confirming which address the VP is handing out:

```
MQTT bridge IP encoding armed: target=192.168.1.42 vp=192.168.1.100 (VIRTUAL_PRINTER_ADVERTISE_ADDRESS)
```

If it says `(bind_address)` or `(auto-resolved)` instead, the variable didn't reach the container. A malformed value is ignored with a warning naming it, and the VP falls back to the address it would have used before.

Better fix, and the mode Virtual Printer is developed against — give the Virtual Printer a LAN-routable identity, so nothing needs overriding:

- **`network_mode: host`** (recommended, Linux) — the container uses the host's LAN IP directly.
- **macvlan** — the container gets its own real LAN IP, so it stays reachable from your other Docker services (behind Caddy/Authentik, etc.) while also being routable for uploads.

See [Docker (macOS / Windows)](../features/virtual-printer.md#docker-macos-windows) in the Virtual Printer guide for the bridge-mode warning and the host/macvlan setups.

---

### Uploads to the VP arrive corrupt / the real printer can't start the job

If files sent to a Virtual Printer are stored in the File Manager (and queued) but the physical printer then fails to parse or start them — and the received `.gcode.3mf` is smaller than what the slicer exported (often ending at an exact multiple of 4096 bytes) — your server is likely running under **uvloop**, whose SSL layer can silently drop the tail of an upload on slow storage (e.g. a microSD / eMMC on an SBC).

**Fix:** launch uvicorn with `--loop asyncio`. The Docker image already does this; native installs must add it to the run command / service unit:

```bash
uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --loop asyncio
```

From 1.2.5.5, running `install/update.sh` (or `update_macos.sh`) adds the flag to an existing service file for you, backing it up first; Bambuddy also logs a warning at startup whenever it finds itself on uvloop. Otherwise re-run the installer or edit your systemd unit / launchd plist / NSSM service to include `--loop asyncio`, then restart Bambuddy. Bambuddy 0.2.5b2+ also validates every received `.3mf` is a complete ZIP before accepting it — a truncated upload is now rejected with an FTP `426` (an immediate send error in the slicer) instead of being archived and forwarded to the printer.

---

## :material-refresh-auto: Print Queue Issues

### Next queued print auto-started without "Clear Plate" confirmation

**Symptoms:** You have Auto Off enabled and a queue of prints. When one print finishes, the smart plug cuts power; the plug immediately re-powers the printer because the next job is queued; the next print then starts without showing the **Clear Plate & Start Next** prompt.

**Background:**

Before Bambuddy v0.2.3b4, the plate-clear gate lived only in memory and was tied to the printer's reported state (`FINISH` / `FAILED`). When the plug re-powered the printer, it booted fresh into `IDLE` with no memory of the previous finish, so the scheduler's idle check saw a normal idle printer and dispatched the next job immediately — bypassing the confirmation (#961).

**Solutions:**

1. **Update to Bambuddy v0.2.3b4 or later** — the gate is now persisted to the database and keyed off an explicit "awaiting acknowledgment" flag instead of the reported state. The prompt survives Auto Off power cycles, Bambuddy restarts, and the printer booting back into `IDLE`.

2. **If the prompt still doesn't appear after the update**, confirm **Require plate-clear confirmation** is enabled in **Settings → Workflow → Queue & Dispatch**.

3. **Dismissing a stale prompt** — if Bambuddy thinks the plate is still uncleared but you've already removed the print (e.g. after a crash), just tap **Clear Plate & Start Next**. The scheduler will dispatch the next job if one is queued; if the queue is empty the flag is simply cleared.

---

### Print fails with "Failed to get AMS mapping table" or a nozzle-size error { #nozzle-size-mismatch }

**Symptoms:** You slice a file in Bambuddy and send it to the printer, and the printer immediately rejects it with an HMS error such as **"Failed to get AMS mapping table; please select 'Resume' to retry"** (code `0700_8012`) or **"The nozzle diameter in the sliced file is not consistent with the current nozzle setting"** (code `0500_4038`). A related giveaway: when configuring an AMS slot, the filament-profile picker only offers **0.4 mm** profiles even though a different nozzle (e.g. 0.6 mm) is installed.

**Background:**

These errors mean the file was sliced for a different nozzle diameter than the one physically installed on the printer. Two things contributed before Bambuddy v0.2.5b2:

- The **Configure AMS Slot** picker assumed a 0.4 mm nozzle regardless of the hardware, so it filtered out the 0.6 mm (or 0.2 / 0.8 mm) filament profiles you needed — you couldn't set your trays to the profile that matched the slice (#1899).
- Bambuddy did not check the sliced nozzle size against the installed nozzle before dispatch, so a mismatch only surfaced later as the printer's cryptic HMS error.

**Solutions:**

1. **Update to Bambuddy v0.2.5b2 or later.** The AMS Slot picker now reads the nozzle actually installed on the printer (per-nozzle on dual-nozzle H2D) and offers the matching profiles. Bambuddy also validates the sliced nozzle size before sending the job and, on a mismatch, fails the queue item with a clear message — *"File sliced for a 0.6mm nozzle, but the printer has 0.4mm installed"* — instead of letting the printer throw the HMS error.

    A job queued for any printer of a model (**Any A1**, say) doesn't fail on a mismatch: it only goes to a printer whose nozzle fits, and waits while none does. See [Nozzle Size](../features/print-queue.md#nozzle-size).

    On an H2D or X2D with two nozzle sizes, each side the file prints from is checked: *"File sliced to print with the left nozzle for 0.4mm, but the printer has 0.2mm on the left"*. Re-slice it; Bambuddy now slices on the side that has the profile's nozzle size, or pick the side in the Slice dialog ([two nozzle sizes](../features/slicer-api.md#two-nozzle-sizes-on-a-dual-nozzle-printer)).

    The nozzle's flow is checked too ([#4152](https://github.com/maziggy/bambuddy/issues/4152)): *"File sliced for a 0.4mm High Flow nozzle, but the printer has a Standard nozzle"*. Without the check the printer started the print and showed **"The current nozzle setting does not match the slicing file"** (`0500_803C`). Re-slice the file with the printer's flow in the Slice dialog's **Nozzle flow** choice, or fit the matching nozzle. The flow is only checked on printers that report it (H2 series, P2S).

2. **Make the nozzle sizes agree.** Either re-slice the file for the nozzle that's installed, or install the nozzle the file was sliced for. Bambuddy filters filament and process profiles by the selected printer preset's nozzle size, so pick a printer preset whose name matches your installed nozzle (e.g. `… 0.6 nozzle`) when slicing.

3. **Confirm the printer reports the right nozzle.** The printer card shows the detected nozzle diameter (e.g. "• 0.6mm") next to the model in expanded view. If it's wrong or missing after a nozzle swap, the printer firmware may not have re-detected it yet — power-cycle or re-home the printer so it re-reads the installed nozzle, then reconnect in Bambuddy.

---

## :material-tray-full: AMS & Filament Issues

### AMS slot shows my custom filament, the printer shows Generic { #custom-filament-generic }

**Symptoms:** You assign a custom filament preset to an AMS slot with **Configure Slot**. Bambuddy's slot card shows the custom name correctly, but the printer's own screen and Bambu Studio's Device tab both show a generic filament &mdash; *Generic PLA*, *Generic ABS* &mdash; instead.

**Background:**

The three surfaces are not reading the same thing. Bambuddy shows the preset you picked, stored next to the slot. The printer and the slicer show what the printer resolved from the slot's eight-character *filament ID*. Two things stop a custom preset reaching that field as itself:

1. **The preset has no filament ID of its own.** A preset that only overrides fields of a generic base has none, and neither does an OrcaSlicer preset synced to Bambu Cloud. There is nothing custom to send, so the slot stays on a filament ID that does resolve &mdash; and the printer names *that* filament.
2. **The printer has never fetched your filament list from Bambu Cloud.** Developer Mode is LAN-only by Bambu's design, so a printer that has never been cloud-connected holds no custom-filament data to resolve a name against.

**Solutions:**

1. **Work out which of the two it is.** Open the preset in Bambu Studio. Created as a genuinely new filament? It has its own ID, so you are in case 2. Only editing a generic base? Case 1 &mdash; there is nothing custom to send, and no setting will change that.

2. **For case 2, let the printer cache the preset once.** Put the printer in cloud mode, open its filament settings screen so it pulls your presets down, then switch back to LAN Only + Developer Mode. See [Why the printer may still show a generic filament](../features/ams.md#custom-preset-display).

3. **Update to 1.2.6b1 or later.** Before that release the full cloud preset ID was sent into the eight-character field, so it arrived truncated: the slot pointed at nothing resolvable and lost its calibration entry too.

!!! info "Bambuddy is not showing a stale value"
    The slot card deliberately shows the assignment Bambuddy stored rather than reading the name back from the printer, because a custom filament ID is not resolvable through the printer's public filament info. A mismatch here is the printer's view being less specific, not Bambuddy's being out of date.

---

## :material-folder-lock: Backup Issues

### Backups fail with "Read-only file system" { #backup-read-only-filesystem }

**Symptoms:** Scheduled or manual backups to a NAS share, USB drive or any path outside the Bambuddy install fail with `[Errno 30] Read-only file system`. Your own shell can write to that directory, the permissions look correct, and existing backups in the folder still show up in the list.

**Cause:** This is not a permission problem -- errno 30 is `EROFS`, a permission problem would be errno 13. On a systemd install, Bambuddy runs with `ProtectSystem=strict`, which makes every directory outside the install, data and log directories read-only **for the service**, no matter what its owner and mode say. Reads are unaffected, which is why the backup list still works.

**Solution (systemd):** allow the path in a drop-in, which survives reinstalls and upgrades.

```bash
sudo systemctl edit bambuddy
```

```ini
[Service]
ReadWritePaths=/mnt/nasbackup
```

```bash
sudo systemctl restart bambuddy
systemctl show bambuddy -p ReadWritePaths   # confirm
```

**Solution (Docker):** bind-mount the path into the container -- see [Backup & Restore](../features/backup.md#docker-setup).

Bambuddy now checks the output directory when you save it and reports exactly this, with the command to fix it. If the share itself is genuinely mounted read-only (a stale CIFS/NFS mount after a network blip does this), remount it -- `findmnt -no OPTIONS /mnt/nasbackup` will show `ro`.

---

## :material-label: Label Printer Issues { #label-printer-issues }

For setup, see [Label printer](../features/inventory.md#label-printer).

### "Label printer not reachable"

Bambuddy could not connect to the printer.

1. Check that the printer is on and on the network. Ping its address from the Bambuddy server.
2. Check the **Address** in **Settings > Filament > Label printer**. If the printer got a new address from your router, give it a fixed one.
3. For IPP, check the full queue URI and port, usually 631. For Brother QL, check that **raw port 9100** is on in the printer's network settings, or enter the port you use as `192.168.1.50:PORT`.
4. In Docker, check that the container can reach the printer's network. Bridge mode usually can. A separate VLAN needs a firewall rule.

Print routes do not show the address in the error, for privacy. The **Test print** button in the settings does.

### The IPP label size is missing

Check that the queue accepts PDF and advertises a fixed `media-supported` keyword with dimensions. Bambuddy lists widths of 20–150 mm and heights of 15–300 mm. A raw queue or a custom size range alone will not work. Enable the correct stock in the print server and run **Check PDF support and label sizes** again. If a job times out, inspect the queue before reprinting. The job may still finish.

### "The printer has … tape loaded, the settings say …"

The tape in the printer is not the tape in **Loaded tape**. Change the setting, or load the right tape. Roll labels must use the same tape width as the setting, or the Print button stays off.

It also appears when continuous tape and DK-11201 die-cut labels are mixed up, even at the same 29 mm width, for example "The printer has 29 mm continuous tape loaded, the settings say 29 × 90 mm". Load the roll that matches **Loaded tape**, or choose the other media there.

### "Label printer reports: cover open" (or "no tape loaded", "end of tape", "cutter jam")

The printer reported a fault. Close the cover, load tape, or clear the cutter, then print again. The printer may also say "wrong tape loaded", "tape cannot be fed", "printer buffer full" or "fan motor error".

### "The label printer did not confirm all labels"

Some labels were sent, but the printer did not say it had printed all of them. Look at the printer and count the labels before you print again, or you may get duplicates. Often the printer ran out of tape, was switched off, or lost the network.

### "The label printer is busy or not taking data"

The printer is printing something else, or it is not reading. Another print from Bambuddy may still be running. Wait a moment and try again. If it stays, switch the printer off and on.

### Printing hangs or fails behind a reverse proxy

Prints do not depend on the length of one request. Bambuddy queues the job and the page asks for its state about once a second. If you still see **The request timed out on the way to Bambuddy**, the proxy cut the connection. Check whether the label printed before you try again. Make sure the proxy passes `GET /api/v1/labels/print-jobs/…` too.

### Labels come out upside down, mirrored or cut off

Check that **Model** and **Loaded tape** match the printer and tape. If the text is still wrong on your printer, open an issue with the model and tape.

---

## :material-cog: General Issues

### Bambuddy needs Python 3.11 or newer

A native install whose environment was created with Python 3.10 or older stops starting from v0.2.4.8, and the update script refuses to update it until it has been moved to Python 3.11 or newer. Docker and the Windows installer are not affected.

The steps below assume the installer's defaults: install path `/opt/bambuddy`, service user and service `bambuddy`. Adjust them if you chose others.

1. **Install Python 3.11 or newer** with its `venv` module:
    - Ubuntu 22.04: `sudo apt install python3.11 python3.11-venv`
    - Debian 12, Ubuntu 24.04, Raspberry Pi OS bookworm and newer already have it (`python3`).
    - Debian 11 / Raspberry Pi OS bullseye have no Python 3.11 package: upgrade the system, or use Docker.
2. **Rebuild the environment** with it (Bambuddy's data and settings are not in it):
   ```bash
   sudo systemctl stop bambuddy
   cd /opt/bambuddy
   sudo -u bambuddy python3.11 -m venv --clear venv
   sudo -u bambuddy venv/bin/pip install --upgrade pip
   sudo -u bambuddy venv/bin/pip install -r requirements.txt
   sudo systemctl start bambuddy
   ```
   Use `python3` instead of `python3.11` where that is already 3.11 or newer. On macOS run the same commands in your install folder without `sudo -u bambuddy`, with Homebrew's `python3`.
3. **Run the update again.**

### Bambuddy Won't Start

**Solutions:**

1. **Check the Python version of Bambuddy's environment** (not the system's `python3`, which may be older)
   ```bash
   /opt/bambuddy/venv/bin/python --version  # Need 3.11+
   ```
   If it is older, see [Bambuddy needs Python 3.11 or newer](#bambuddy-needs-python-311-or-newer).

2. **Check dependencies**
   ```bash
   pip install -r requirements.lock
   ```

3. **Check port availability**
   ```bash
   lsof -i :8000
   ```

4. **Check logs**
   ```bash
   cat logs/bambuddy.log
   ```

---

### Slow Performance

**Solutions:**

1. **Check system resources**
   ```bash
   htop
   ```

2. **Vacuum database**
   - Settings > System Info > Vacuum Database

3. **Clear old logs**
   - Logs rotate automatically
   - Delete very old log files if needed

4. **Check for runaway processes**
   ```bash
   ps aux | grep -E "ffmpeg|python"
   ```

---

## :material-heart-pulse: System Health Checks

Bambuddy scans its own recent log against a catalog of known issues and surfaces
what it finds on the **System page → System Health** section and inside the
in-app bug reporter. Each finding links here. The checks below cover the issues
that catalog can detect — most are setup problems you can fix yourself.

### Printer rejected the access code { #wrong-access-code }

Bambuddy's file-transfer login was refused by the printer. The access code is
wrong, or it changed — the printer generates a **new** access code every time
LAN Developer Mode is toggled.

Re-copy the access code from the printer screen (**Settings → LAN**) and update
it under the printer's settings in Bambuddy. See also [Printer Won't Connect](#printer-wont-connect).

### File-transfer connection timed out { #ftps-port-990-blocked }

Bambuddy could not reach the printer's file-transfer port (**FTPS 990**). The
port is blocked by a firewall, or the printer is powered off or on a different
subnet.

Make sure nothing blocks port 990 between Bambuddy and the printer, and that
both are on the same network. See also [Prints Won't Start / File Transfer Fails](#prints-wont-start-file-transfer-fails).

### Secure file-transfer handshake failed { #ftps-tls-failure }

Bambuddy opened a connection to the printer's file-transfer port (**FTPS 990**)
and the printer answered with something that is not TLS. The log entry looks
like this:

```
FTP SSL error connecting to 192.168.1.50: [SSL: WRONG_VERSION_NUMBER] wrong version number
```

**What this is not.** It is not the printer model, the firmware version, a TLS
version mismatch, or a Bambuddy setting. The same models and firmware run
normally on other installs; on one 9-printer farm three P2S units failed while
three more of the same model on the same switch and the same access point never
did. Probed directly on port 990, every Bambu printer measured so far -- six
P2S, two X1C, an H2D -- refuses TLS 1.3 and completes on 1.2, so the negotiated
version was already 1.2 and there is no version to fall back from. A genuine
version mismatch reports itself as `TLSV1_ALERT_PROTOCOL_VERSION`;
`WRONG_VERSION_NUMBER` is what you get when the first bytes back are not a TLS
record at all.

**We do not know what triggers it, and there is no fix to apply yet.** Earlier
revisions of this page said to power-cycle the printer. That advice has been
withdrawn: the reporter who prompted it did a full power-off on both affected
printers and the failure continued unchanged. The port still accepts
connections -- so the Connection Diagnostic's port check and any firewall test
look fine -- and a manual `openssl s_client` to the same printer a second later
completes a clean handshake and returns a valid certificate. Restarting is
harmless if you want to try it, but do not expect it to help, and please do not
conclude from a restart that the problem is gone.

**What would help is a capture.** From 1.2.5.4, when a handshake fails this way
Bambuddy opens one plain connection to port 990 and logs whatever the printer
actually said, marked as the line to quote in a report:

```
Printer 192.168.1.50 answered port 990 in cleartext with: 421 Too many connections
```

If your log has that line, it is the single most useful thing you can post. If
it says the printer sent nothing readable, the refusal was momentary and had
already cleared. To capture one, turn on **Debug Logging** on the **System**
page, wait for a print to archive with only a name, then download the **Support
Bundle** from the same page and attach it to your report.

**If the printer said `421 There are too many connections`**, it has run out of
file-transfer sessions for Bambuddy's address, and that one is different: on an
H2S the state lasted until the printer was restarted, long after Bambuddy had
closed every connection, and the restart fixed it. The print queue says so for
that printer. It started when the printer's file service stopped answering in
the middle of a print and was asked again many times. From 1.3.1, a connection
or listing that times out pauses Bambuddy's background timelapse scans of that
printer for five minutes, and opening files or sending a print is not held up
by it.

While a printer is in this state, anything that reads a file from it fails:

- print archives arrive with only a filename -- no filament totals, no layer
  count, no MakerWorld link
- cover thumbnails do not load
- timelapse scanning finds nothing

Bambuddy pauses file transfers to that printer for five minutes after a failed
handshake rather than retrying every candidate path, so the log shows a handful
of these entries rather than thousands. Printing itself is unaffected -- the
control connection (MQTT 8883) is a separate service.

**An archive caught by this recovers on its own.** From 1.2.6, a print that
started while the pause was running is not written off. Bambuddy re-attempts the
download once the pause clears, and if anything else fetches the file first --
opening the printer card downloads it to draw the thumbnail -- the archive is
filled in from that copy with no second transfer. The card gains its thumbnail,
file size, filament totals and layer count while the print is still running.
Recovery only applies to this pause: a print the printer kept on internal
storage has no FTPS copy to come back for, and that archive stays as it is.

Also check that no firewall or TLS-inspecting proxy sits between Bambuddy and
the printer, and see [A1/A1 Mini FTP Issues](#a1a1-mini-ftp-issues) if the
printer is an A1 or A1 Mini.

### Printer connection keeps dropping { #mqtt-connection-unstable }

The control connection (**MQTT 8883**) repeatedly disconnects and reconnects.
This is usually a weak Wi-Fi path to the printer or a partially blocked port.

Check the Wi-Fi signal at the printer, prefer a wired connection, and make sure
port 8883 is reliably reachable. See also [Connection Drops Frequently](#connection-drops-frequently).

### Camera stream unreachable { #camera-rtsps-port-322 }

The live camera could not be reached on **RTSPS 322**. The port is blocked, or
the camera or LAN liveview is disabled on the printer. This does not affect
printing.

Enable the camera and LAN liveview on the printer and make sure port 322 is not
blocked. See also [Camera Won't Stream](#camera-wont-stream).

### Bambu Cloud is asking for a CAPTCHA { #bambu-cloud-captcha }

Signing in to Bambu Cloud fails with a message about confirming you are not a
robot, and no CAPTCHA is shown anywhere. There is nothing to click because there
is nowhere to click it: Bambu's anti-abuse layer is challenging your network,
and answering a CAPTCHA needs a real browser.

Bambu answers the sign-in with `HTTP 418` and a challenge body:

```
{"captchaId": "...", "error": "We need you to confirm you are not a robot"}
```

**Your email and password are not the problem, and neither is your Bambuddy
install.** The challenge is keyed to your public IP address, so it applies to
every account and every app behind that address, and it normally clears by
itself within a few hours. Repeated sign-in attempts extend it -- Bambuddy stops
sending sign-in requests for five minutes after seeing a challenge for exactly
that reason, so a retry inside that window is refused locally without touching
Bambu.

What makes it more likely:

- a VPN, Tailscale exit node, or mobile/CGNAT connection that shares one public
  address with many users
- a hosting provider or datacenter IP range
- a burst of Bambu Cloud or MakerWorld requests from the same address

To sign in while it lasts, use an access token instead. On the **Profiles →
Cloud Profiles** login form, choose **Use access token instead** and paste a
token from a browser session — the token path does not go through the
challenged sign-in endpoint. The same challenge also blocks MakerWorld imports;
use **Open on MakerWorld** and import the 3MF manually until it clears.

### Database write contention { #database-is-locked }

The SQLite database is hitting `database is locked` errors under load — common
when running several printers at once.

Switch Bambuddy to an external PostgreSQL database. See ["Database is locked" Errors](#database-is-locked-errors)
and the [PostgreSQL guide](../features/postgresql.md).

---

## :material-help-circle: Getting More Help

### Information to Gather

When reporting issues, include:

1. **Bambuddy version** - Settings > About
2. **Printer model** - X1C, P1S, etc.
3. **Operating system** - Linux, macOS, Windows
4. **Installation method** - Docker, manual
5. **Steps to reproduce** - What you did
6. **Error messages** - Exact text
7. **Logs** - Relevant log entries

### Where to Get Help

- [GitHub Issues](https://github.com/maziggy/bambuddy/issues)
- [GitHub Discussions](https://github.com/maziggy/bambuddy/discussions)

### Debugging Mode

Enable debug logging for more details:

```bash
# In .env file
DEBUG=true

# Or environment variable
DEBUG=true uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
```
