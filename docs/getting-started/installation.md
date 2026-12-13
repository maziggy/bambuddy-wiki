---
title: Installation
description: Install Bambuddy on your system
---

# Installation

> Get Bambuddy running in about a minute. One command, one browser tab — you're done.

---

## :material-youtube: Video Walkthrough

Prefer to watch instead of read? **[@Help3d](https://www.youtube.com/@Help3d)** walks through the entire setup from a fresh Raspberry Pi to printing through virtual printers — Tailscale HTTPS, SSH, install, virtual printers, and certificate import all in one go.

<div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 12px; box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3); max-width: 900px; margin: 1rem auto;">
  <iframe
    src="https://www.youtube-nocookie.com/embed/MTIPwPii8HA"
    title="Bambuddy — Full Walkthrough (by @Help3d)"
    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowfullscreen
    loading="lazy"></iframe>
</div>

<p style="text-align: center; font-size: 0.9rem; opacity: 0.8;">Video by <a href="https://www.youtube.com/@Help3d" target="_blank" rel="noopener">@Help3d</a> — covers Pi setup, SSH, install, Tailscale HTTPS, virtual printers, and certificate import.</p>

---

## :material-rocket: Quick Install (Recommended)

The easiest way to install Bambuddy. Interactive scripts that handle everything for you.

=== ":material-linux: Linux"

    ```bash
    curl -fsSL https://raw.githubusercontent.com/maziggy/bambuddy/main/install/install.sh -o install.sh && chmod +x install.sh && ./install.sh
    ```

=== ":material-apple: macOS"

    ```bash
    curl -fsSL https://raw.githubusercontent.com/maziggy/bambuddy/main/install/install.sh -o install.sh && chmod +x install.sh && ./install.sh
    ```

    !!! warning "Don't use `sudo` on macOS"
        Run the script as your normal user — **not** with `sudo`. Homebrew refuses
        to run as root, and a virtual environment created by root can't be managed
        by the launchd agent (which runs as you). The installer elevates on its own
        only for the few steps that genuinely need it. On macOS Bambuddy installs to
        `~/bambuddy` by default (no `/opt` write, so no root needed).

=== ":material-microsoft-windows: Windows"

    Download the self-contained installer — no Python, Node, Docker, or Git
    needed on the target machine:

    [:material-download: bambuddy-windows-x64-setup.exe](https://github.com/maziggy/bambuddy/releases/latest/download/bambuddy-windows-x64-setup.exe){ .md-button .md-button--primary }

    Run it (one-time UAC prompt — admin install). Bambuddy is registered as
    a Windows service running on `http://localhost:8000` and the browser
    opens automatically when install completes.

    Updates: run the newer installer over the existing install — your
    database and archives in `C:\ProgramData\Bambuddy\` are preserved.

    [:material-arrow-right: Full Windows Installer Guide](windows-installer.md)

The script will:

- Prompt for install path, port, bind address, timezone, and more
- Detect your package manager and install dependencies
- Set up Python virtual environment
- Build the frontend (Node.js 22)
- Create a systemd/launchd service
- Start Bambuddy automatically

!!! info "Supported Systems"
    - **Debian/Ubuntu** (apt) with Python 3.11 or newer available: Debian 12+, Ubuntu 22.04+ (the installer adds `python3.11` on 22.04), Raspberry Pi OS bookworm+. Debian 11 / Raspberry Pi OS bullseye have no Python 3.11: use Docker.
    - **RHEL/Fedora/CentOS** (dnf/yum)
    - **Arch Linux** (pacman)
    - **openSUSE** (zypper)
    - **macOS** (Homebrew)
    - **Windows 10/11** (PowerShell 5.1+, Git/Python via `winget`)

!!! tip "Unattended Mode"
    For automation or CI, use the `--yes` flag to accept all defaults:
    ```bash
    curl -fsSL https://raw.githubusercontent.com/maziggy/bambuddy/main/install/install.sh | bash -s -- --yes
    ```

    Or customize with flags:
    ```bash
    curl -fsSL https://raw.githubusercontent.com/maziggy/bambuddy/main/install/install.sh | bash -s -- --path /srv/bambuddy --port 3000 --yes
    ```

---

## :material-check-all: Requirements

Before you begin, make sure you have:

| Requirement | Details |
|------------|---------|
| **Python** | 3.11+ (3.12 or 3.13 recommended) — only needed for manual/native install; Docker doesn't need Python on the host |
| **Network** | Same LAN as your Bambu Lab printer |
| **Printer** | Developer Mode enabled ([see guide](index.md#enabling-developer-mode)) |
| **SD Card** | Inserted in the printer (required for file transfers) |

!!! warning "SD Card Required"
    An SD card must be inserted in your printer for Bambuddy to function properly. File transfers, print uploads, and archiving all require the SD card.

!!! tip "Docker Alternative"
    If you prefer containers, check out the [Docker installation guide](docker.md) - it's even simpler!

---

## :material-download: Manual Install

Prefer to do it yourself? Follow these steps.

=== ":material-apple: macOS"

    ```bash
    # Install prerequisites (if needed)
    brew install python@3.12

    # Clone and setup
    git clone https://github.com/maziggy/bambuddy.git
    cd bambuddy
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.lock

    # Run (--loop asyncio avoids a uvloop TLS bug that can truncate
    # Virtual Printer FTP uploads on slow storage — see #1896)
    uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --loop asyncio
    ```

=== ":material-ubuntu: Ubuntu/Debian"

    ```bash
    # Install prerequisites (Ubuntu 22.04, whose python3 is 3.10:
    # install python3.11 python3.11-venv and use python3.11 below)
    sudo apt update
    sudo apt install python3 python3-venv python3-pip git

    # Clone and setup
    git clone https://github.com/maziggy/bambuddy.git
    cd bambuddy
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.lock

    # Run (--loop asyncio avoids a uvloop TLS bug that can truncate
    # Virtual Printer FTP uploads on slow storage — see #1896)
    uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --loop asyncio
    ```

Open `http://localhost:8000` in your browser (substitute your server's hostname or IP if Bambuddy isn't running on the same machine you're browsing from). :tada:

---

## :material-cog: Running as a Service

For production use, run Bambuddy as a system service that starts automatically.

=== ":material-linux: systemd (Linux)"

    Create the service file:

    ```bash
    sudo nano /etc/systemd/system/bambuddy.service
    ```

    Add this content (adjust paths for your system):

    ```ini
    [Unit]
    Description=BamBuddy Print Archive
    After=network.target

    [Service]
    Type=simple
    User=YOUR_USERNAME
    Group=YOUR_USERNAME
    WorkingDirectory=/home/YOUR_USERNAME/bambuddy
    Environment="PATH=/home/YOUR_USERNAME/bambuddy/venv/bin"

    # Kill any zombie ffmpeg processes before starting/after stopping
    # The - prefix ignores errors if no ffmpeg processes exist
    ExecStartPre=-/usr/bin/pkill -9 ffmpeg
    ExecStopPost=-/usr/bin/pkill -9 ffmpeg

    # Ensure directories exist and have correct permissions
    # The + prefix runs the command as root even though User= is set
    ExecStartPre=+/bin/mkdir -p /home/YOUR_USERNAME/bambuddy/logs
    ExecStartPre=+/bin/mkdir -p /home/YOUR_USERNAME/bambuddy/archive
    ExecStartPre=+/bin/chown -R YOUR_USERNAME:YOUR_USERNAME /home/YOUR_USERNAME/bambuddy/logs
    ExecStartPre=+/bin/chown -R YOUR_USERNAME:YOUR_USERNAME /home/YOUR_USERNAME/bambuddy/archive

    # --loop asyncio required: uvloop can truncate VP FTP uploads on slow storage (#1896)
    ExecStart=/home/YOUR_USERNAME/bambuddy/venv/bin/uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --loop asyncio
    Restart=always
    RestartSec=10

    # Required for Virtual Printer mode — see the note below
    AmbientCapabilities=CAP_NET_BIND_SERVICE

    [Install]
    WantedBy=multi-user.target
    ```

    !!! warning "Do not drop the `AmbientCapabilities` line"
        The Virtual Printer binds ports 990 (FTPS) and 322 (RTSP), both below 1024, which a service running as a normal user is not allowed to do without this capability. Leave it out and Bambuddy itself works fine — but the Virtual Printer's sockets never open, so the slicer never sees the printer, with nothing obvious to point at. The bind failure is a single line in `journalctl -u bambuddy`.

        If you already have a service without it, add the line, then `sudo systemctl daemon-reload && sudo systemctl restart bambuddy`.

    !!! tip "Why kill ffmpeg?"
        BamBuddy uses ffmpeg for camera streaming. Sometimes ffmpeg processes can become orphaned when the service restarts. The `ExecStartPre` and `ExecStopPost` commands ensure clean restarts.

    Enable and start:

    ```bash
    sudo systemctl daemon-reload
    sudo systemctl enable bambuddy
    sudo systemctl start bambuddy
    ```

    Check status:

    ```bash
    sudo systemctl status bambuddy
    ```

    View logs:

    ```bash
    sudo journalctl -u bambuddy -f
    ```

=== ":material-apple: launchd (macOS)"

    Create the plist file:

    ```bash
    nano ~/Library/LaunchAgents/com.bambuddy.plist
    ```

    Add this content:

    ```xml
    <?xml version="1.0" encoding="UTF-8"?>
    <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
    <plist version="1.0">
    <dict>
        <key>Label</key>
        <string>com.bambuddy</string>
        <key>ProgramArguments</key>
        <array>
            <string>/Users/YOUR_USERNAME/bambuddy/venv/bin/uvicorn</string>
            <string>backend.app.main:app</string>
            <string>--host</string>
            <string>0.0.0.0</string>
            <string>--port</string>
            <string>8000</string>
            <!-- the loop asyncio flag below is required: uvloop can truncate VP FTP uploads, #1896 -->
            <string>--loop</string>
            <string>asyncio</string>
        </array>
        <key>WorkingDirectory</key>
        <string>/Users/YOUR_USERNAME/bambuddy</string>
        <key>RunAtLoad</key>
        <true/>
        <key>KeepAlive</key>
        <true/>
    </dict>
    </plist>
    ```

    Load and start:

    ```bash
    launchctl load ~/Library/LaunchAgents/com.bambuddy.plist
    ```

    !!! warning "If the printer is unreachable only when launchd starts Bambuddy"

        macOS grants Local Network permission to a code signature, and a process
        started by launchd is judged on its own rather than inheriting the grant
        of the Terminal that would otherwise lend it one. Homebrew ships Python
        unsigned on Intel Macs, which leaves nothing for the grant to attach to:
        connections to the printer are dropped with no error and no permission
        prompt. The web interface works, the printer stays disconnected, and the
        connection diagnostic reports every port unreachable while the subnet
        check passes.

        The tell is that running the same command from a Terminal connects
        immediately. To confirm and repair it:

        ```bash
        # Which interpreter macOS actually judges
        BASE=$(venv/bin/python3 -c 'import os, sys; print(os.path.realpath(sys._base_executable))')
        codesign -dv "$BASE"          # "code object is not signed at all" means this is the problem
        codesign --force --sign - "$BASE"
        launchctl unload ~/Library/LaunchAgents/com.bambuddy.plist
        launchctl load ~/Library/LaunchAgents/com.bambuddy.plist
        ```

        `install.sh` and `install/update_macos.sh` do this for you, and the
        updater re-checks it on every run because `brew upgrade python` installs
        a fresh unsigned binary under a new versioned path. Sign only what is
        unsigned. On Apple Silicon every binary already carries an ad-hoc
        signature whose identity is a hash of the file itself, so re-signing one
        rotates that hash and revokes a permission that was working.

        On Apple Silicon the same symptom has a different cause and a different
        fix: the signature is present but its identity changed with the Python
        upgrade, so macOS sees a new application. Enable it under **System
        Settings > Privacy & Security > Local Network**.

        The same thing happens after Bambuddy has been running for a while if it was
        started from a terminal inside another app (an editor's or IDE's built-in
        terminal, for example). macOS lends Bambuddy that app's Local Network
        permission, and takes it back when the app quits or restarts: within about
        half a minute every connection to the printer fails with "No route to host"
        and stays that way until Bambuddy is restarted. Start Bambuddy from
        Terminal.app, or run it under launchd with a signed Python as described
        above, so it does not depend on another app staying open.

---

## :material-tune: Configuration

Configure Bambuddy using environment variables or a `.env` file:

```bash
cp .env.example .env
nano .env
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DEBUG` | `false` | Enable debug mode (verbose logging) |
| `LOG_LEVEL` | `INFO` | Log level: `DEBUG`, `INFO`, `WARNING`, `ERROR` |
| `LOG_TO_FILE` | `true` | Write logs to `logs/bambuddy.log` |

### Production Settings (default)

- INFO level logging
- SQLAlchemy and HTTP library noise suppressed
- Logs written to `logs/bambuddy.log` (5MB rotating, 3 backups)

### Development Settings

For debugging, create a `.env` file:

```bash
DEBUG=true
LOG_TO_FILE=true
```

This enables:

- DEBUG level logging (very verbose)
- All SQL queries logged
- Useful for troubleshooting printer connections

---

## :material-network: Network Requirements

Ensure your firewall allows these connections:

| Port | Protocol | Direction | Purpose |
|------|----------|-----------|---------|
| 8000 | HTTP | Inbound | Bambuddy web interface |
| 8883 | MQTT/TLS | Outbound | Printer communication |
| 990 | FTPS | Outbound | File transfers from printer |
| 2024-2026 | TCP | Outbound | Proprietary slicer ports (A1/P1S) |

!!! tip "Accessing from Other Devices"
    To access Bambuddy from other devices on your network, use your server's IP address instead of `localhost`. For example: `http://192.168.1.100:8000`

---

## :material-shield-lock: Reverse Proxy and HTTPS { #reverse-proxy }

Bambuddy serves plain HTTP on port 8000. Put a reverse proxy in front of it to add HTTPS, a friendly hostname, or to expose it over the internet. This applies equally to the quick-install, manual, and Docker deployments — only the upstream target changes (`localhost:8000` for host installs, the container name for Docker Compose).

!!! warning "WebSocket support is required"
    Real-time printer updates use WebSockets. Any proxy you choose must forward the `Upgrade`/`Connection` headers and allow long-lived connections.

!!! warning "Do not proxy FTP, MQTT, SSDP, or bind ports"
    Nginx and Caddy proxy HTTP(S) only. Virtual Printer's FTP/MQTT/SSDP/bind ports must remain directly reachable on the LAN — see [Virtual Printer → Required Ports](../features/virtual-printer.md#required-ports).

### Nginx

```nginx
server {
    listen 443 ssl http2;
    server_name bambuddy.yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket / long poll timeout
        proxy_read_timeout 86400;
    }
}
```

### Caddy

Caddy is a simpler alternative with automatic HTTPS via Let's Encrypt. WebSockets and the correct forwarding headers (`X-Forwarded-For`, `X-Forwarded-Proto`, `Host`) work out of the box — no extra directives required.

=== "Public domain (automatic HTTPS)"

    `/etc/caddy/Caddyfile`:

    ```caddy
    bambuddy.yourdomain.com {
        reverse_proxy localhost:8000
    }
    ```

    Caddy obtains and renews a Let's Encrypt certificate automatically, provided ports 80 and 443 are reachable from the internet and DNS points at your server.

=== "Local network (self-signed)"

    `/etc/caddy/Caddyfile`:

    ```caddy
    bambuddy.local {
        reverse_proxy localhost:8000
        tls internal
    }
    ```

    `tls internal` makes Caddy mint a certificate from its own local CA. Install Caddy's root cert on your clients (`caddy trust` on the same machine, or copy `/var/lib/caddy/.local/share/caddy/pki/authorities/local/root.crt` to other devices) to avoid browser warnings.

=== "Docker Compose"

    ```yaml
    services:
      caddy:
        image: caddy:2
        restart: unless-stopped
        ports:
          - "80:80"
          - "443:443"
        volumes:
          - ./Caddyfile:/etc/caddy/Caddyfile:ro
          - caddy_data:/data
          - caddy_config:/config
        networks:
          - bambuddy_net

    volumes:
      caddy_data:
      caddy_config:
    ```

    In the Caddyfile, reference the Bambuddy service by its compose name instead of localhost:

    ```caddy
    bambuddy.yourdomain.com {
        reverse_proxy bambuddy:8000
    }
    ```

After editing the Caddyfile, reload without downtime:

```bash
sudo systemctl reload caddy
# or, in Docker:
docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile
```

!!! tip "Large file uploads"
    If 3MF/G-code uploads time out on slow connections, raise Caddy's request-body limit by adding `request_body { max_size 500MB }` inside the site block.

---

## :material-update: Updating Bambuddy { #updating }

!!! warning "One-time note for 0.2.2.x → 0.2.3"
    The in-app **Update** button does not reliably perform this specific
    migration. Do this one upgrade from the command line using the paths
    below. Once you're on 0.2.3, the in-app Update button works normally
    again for all future releases.

### Recommended: `update.sh`

```bash
sudo /opt/bambuddy/install/update.sh
```

`update.sh` stops the service, snapshots the database via the built-in backup
API, fast-forwards to `origin/main`, installs Python dependencies, rebuilds
the frontend, and restarts the service. It rolls back automatically if any
step fails.

### Manual update

If you prefer to run the steps yourself:

```bash
cd /opt/bambuddy
sudo systemctl stop bambuddy
sudo -u bambuddy git fetch origin
sudo -u bambuddy git reset --hard origin/main
sudo -u bambuddy venv/bin/pip install -r requirements.lock
sudo systemctl start bambuddy
```

Replace `/opt/bambuddy` with your install directory if different. Database
schema migrations run automatically on startup.

!!! tip "Installed from a GitHub ZIP download?"
    Those installs have no `.git` directory and can't use either path above.
    See [UPDATING.md](https://github.com/maziggy/bambuddy/blob/main/UPDATING.md#installed-from-a-github-zip-or-tarball-download)
    for the backup-and-reinstall procedure.

---

## :material-folder-cog: Build Frontend from Source

The repository includes pre-built frontend files. To build from source:

```bash
# Install Node.js 22.12+ first
cd frontend
npm install
npm run build
cd ..
```

---

## :checkered_flag: Next Steps

Now that Bambuddy is installed:

<div class="quick-start" markdown>

[:material-printer-3d: **Add Your Printer**<br><small>Connect your first printer</small>](first-printer.md)

[:material-docker: **Try Docker Instead**<br><small>Even simpler setup</small>](docker.md)

[:material-help-circle: **Troubleshooting**<br><small>Installation issues?</small>](../reference/troubleshooting.md)

</div>
