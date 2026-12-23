---
title: Smart Plugs
description: Tasmota, Home Assistant, MQTT, and REST/Webhook integration for power control and automation
---

# Smart Plugs

Control your printers with Tasmota, Home Assistant, REST/Webhook, or MQTT smart plugs for power monitoring, automation, and energy tracking.

![Smart Plugs Settings](../assets/settings-powerplugs.png){ .screenshot }

---

## :material-power-plug: Overview

Smart plug integration enables:

- **Power control** - Turn printers on/off remotely
- **Energy monitoring** - Track power consumption
- **Auto power-on** - Start printer before scheduled prints
- **Auto power-off** - Shut down after cooldown
- **Automation** - Hands-free print scheduling

---

## :material-cog: Requirements

Bambuddy supports four types of smart plug integrations:

### Option 1: Tasmota

Direct control of Tasmota-flashed smart plugs:

| Feature | Required? |
|---------|:---------:|
| Tasmota firmware | :material-check: Yes |
| Power monitoring | Recommended |
| HTTP API access | :material-check: Yes |

**Popular Options:**

- **Sonoff S31** - Compact, power monitoring
- **Gosund SP111** - Affordable, power monitoring
- **Athom Plugs** - Pre-flashed with Tasmota
- **Shelly Plug S** - High quality, Tasmota compatible

!!! tip "Pre-flashed Plugs"
    Buy plugs pre-flashed with Tasmota to avoid the flashing process. Athom and some others sell them ready to use.

### Option 2: Home Assistant

Control any switch/light entity through Home Assistant:

| Feature | Required? |
|---------|:---------:|
| Home Assistant instance | :material-check: Yes |
| Long-Lived Access Token | :material-check: Yes |
| Network access to HA | :material-check: Yes |

**Supports:**

- **Zigbee** - Plugs via ZHA or Zigbee2MQTT
- **Z-Wave** - Plugs via Z-Wave JS
- **Matter** - Matter-compatible devices
- **WiFi** - Any WiFi plug integrated with HA
- **ESPHome** - Custom ESP-based devices

!!! tip "Flexible Integration"
    Home Assistant integration lets you use any device HA supports, including cloud-connected plugs that don't have local APIs.

!!! warning "Home Assistant over https"
    Bambuddy checks Home Assistant's certificate against its built-in list of
    public certificate authorities (the `certifi` bundle, not your operating
    system's or browser's), and the certificate must be issued for the hostname
    in the URL. **Test Connection** says which check failed:

    - **IP address mismatch / Hostname mismatch**: the URL uses an IP address
      or another name. Enter the hostname the certificate was issued for, e.g.
      `https://ha.example.org:8123` instead of `https://192.168.1.10:8123`.
    - **self-signed certificate** or **unable to get local issuer
      certificate**: the certificate comes from your own certificate authority,
      or is Home Assistant's self-signed one. Add that authority to Bambuddy's
      trust store. In Docker, see [Self Signed CA Certificate
      Support](../getting-started/docker.md) (`USE_SYSTEM_TRUST_STORE`). On a
      native install, copy the CA certificate to
      `/usr/local/share/ca-certificates/` (as a `.crt` file), run
      `sudo update-ca-certificates`, add `SSL_CERT_DIR=/etc/ssl/certs` to
      the environment Bambuddy runs with (the installer's service reads it
      from Bambuddy's `.env`) and restart Bambuddy.
    - **certificate has expired**: renew it in Home Assistant.

#### HA Scripts for Multi-Device Control

Want to control multiple devices together (e.g., printer + enclosure fan)? Use Home Assistant scripts:

1. Create a script in HA that turns on/off multiple devices
2. Add the script entity (e.g., `script.turn_on_printer_setup`) as a smart plug in Bambuddy
3. Link it to a printer
4. Configure automation triggers (optional)
5. When triggered, the script executes your automation

**Script Automation Options:**

| Option | Description |
|--------|-------------|
| **Run when printer turns on** | Automatically execute script when the main power plug is switched on: by hand, by its schedule, and at every print start |
| **Run when printer turns off** | Automatically execute script when the main power plug is switched off: by hand, by its schedule, by auto-off after a print or drying, or by AI failure detection |
| **Show on Printer Card** | Display a quick-run button on the printer card |

Scripts appear in a dedicated row on printer cards with "Run" buttons for quick access.

!!! example "Use Case: Enclosure Fan"
    Create two HA scripts: one to turn on printer + fan, another to turn off both. Link them to your printer with "Run when printer turns on/off" enabled. Now when the main plug is switched, by you or by Bambuddy, both devices respond automatically. When Bambuddy switches plugs on its own, only a plug that powers the printer counts (an accessory plug such as a lamp runs no scripts), and scripts run once even when two plugs feed the printer. A script plug with **Enabled** off never runs automatically.

!!! note "Script Behavior"
    Scripts can only be triggered ("Run"), not toggled on/off like regular plugs. They execute once when triggered and complete immediately.

### Option 3: REST / Webhook

Control any device with an HTTP API using custom REST requests:

| Feature | Required? |
|---------|:---------:|
| HTTP-accessible device/service | :material-check: Yes |
| Power control | :material-check: Yes (via custom URLs) |
| Status monitoring | Optional |
| Energy monitoring | Optional |

**Supports:**

- **openHAB** - REST API for item control
- **ioBroker** - Simple REST API
- **FHEM** - HTTP command interface
- **Node-RED** - Custom HTTP endpoints
- **Any REST API** - Any system with an HTTP interface

!!! tip "Universal Integration"
    The REST/Webhook type is a catch-all for any home automation system or device that exposes an HTTP API. If your system isn't directly supported by the Tasmota or Home Assistant options, REST/Webhook can likely control it.

### Option 4: MQTT (Monitor-Only)

Subscribe to MQTT topics for energy monitoring from any MQTT-enabled device:

| Feature | Required? |
|---------|:---------:|
| MQTT broker | :material-check: Yes |
| Device publishing JSON data | :material-check: Yes |
| Control capability | :material-close: No (monitor-only) |

**Supports:**

- **Zigbee2MQTT** - Any Zigbee energy monitor
- **Shelly** - Via native MQTT or Zigbee2MQTT
- **Tasmota Discovery** - Subscribe to Tasmota sensor topics
- **ESPHome** - ESP devices publishing to MQTT
- **Any MQTT source** - Any device publishing JSON with power data

!!! note "Monitor-Only"
    MQTT plugs are **monitor-only** for energy tracking. They cannot be turned on/off through Bambuddy. Use your MQTT broker, Home Assistant, or other automation to control them.

---

## :material-plus-circle: Adding a Smart Plug

### Adding a Tasmota Plug

#### Automatic Discovery

The easiest way to add Tasmota plugs is with automatic discovery:

1. Go to **Settings** > **Smart Plugs**
2. Click **Add Smart Plug**
3. Select the **Tasmota** tab
4. Click **Discover Tasmota Devices**
5. Wait for the network scan to complete
6. Click on a discovered device to select it
7. Fill in remaining details and **Save**

!!! tip "Network Auto-Detection"
    Bambuddy automatically detects your local network and scans all 254 addresses. Works with password-protected devices too!

#### Manual Entry

If discovery doesn't find your plug:

1. Go to **Settings** > **Smart Plugs**
2. Click **Add Smart Plug**
3. Select the **Tasmota** tab
4. Enter configuration:

| Field | Description |
|-------|-------------|
| **Name** | Friendly name |
| **IP Address** | Plug's network IP |
| **Printer** | Associated printer |
| **Powers the printer** | On when this plug feeds the printer itself; off for accessories (see [Powers the printer](#powers-the-printer)) |

5. Click **Save**
6. Click **Test** to verify connection

### Adding a Home Assistant Plug

#### Initial Setup (One-Time)

Before adding HA plugs, configure the connection:

1. Go to **Settings** > **Network**
2. Find the **Home Assistant** section
3. Enter your Home Assistant URL (e.g., `http://192.168.1.100:8123`)
4. Enter your Long-Lived Access Token
5. Click **Test Connection** to verify
6. Enable **Enable Home Assistant** toggle

!!! info "Creating an Access Token"
    In Home Assistant: Profile > Long-Lived Access Tokens > Create Token. Copy the token immediately - it won't be shown again!

!!! tip "Using self-signed CA certificates"
    If you are not running Bambuddy as a Home Assistant Add-on and you are using self-signed CA certificates you will need to add your CA certificate to the System Trust Store.
    Refer to details in [**Getting Started -> Docker**](../getting-started/docker.md).


#### Automatic Configuration (Home Assistant Add-on)

When running Bambuddy as a [Home Assistant add-on](https://github.com/hobbypunk90/homeassistant-addon-bambuddy/), the integration is **automatically configured** using environment variables provided by the Home Assistant supervisor:

**How it works:**

- The add-on sets `HA_URL` and `HA_TOKEN` environment variables automatically
- Bambuddy detects these and configures the integration on startup
- The connection is established to `http://supervisor/core` using the supervisor-provided token
- No manual configuration needed!

**In the UI:**

When environment variables are active, you'll see:

- :material-lock: Lock icons on the URL and Token fields (read-only)
- :material-check: "(Environment Managed)" labels
- :material-check-circle: "Automatically enabled via environment variables" badge on the toggle
- :material-connection: The integration is automatically enabled

!!! success "Zero Configuration"
    The Home Assistant add-on automatically configures the integration - no need to create access tokens or enter URLs manually!

!!! note "Manual Override Disabled"
    When environment variables are active, you cannot edit the URL or token through the UI. To use different values, configure them in the add-on settings or use the standard installation method.

#### Adding the Plug

1. Go to **Settings** > **Smart Plugs**
2. Click **Add Smart Plug**
3. Select the **Home Assistant** tab
4. Select an entity from the dropdown (shows all switch/light/input_boolean entities)
5. Enter a friendly name
6. Select the associated printer
7. Turn **Powers the printer** off if this entity drives an accessory rather than the printer itself — a chamber filter, a light, an enclosure heater (see [Powers the printer](#powers-the-printer))
8. **(Optional)** Configure energy sensor entities (see below)
9. Click **Save**

!!! tip "Entity Selection"
    The dropdown shows the entity's friendly name and current state. Already-configured entities are filtered out.

### Adding a REST / Webhook Plug

REST plugs let you control any device by sending HTTP requests to custom URLs.

#### Adding the Plug

1. Go to **Settings** > **Smart Plugs**
2. Click **Add Smart Plug**
3. Select the **REST / Webhook** tab
4. Configure the control settings:

**Control (at least one URL required):**

| Field | Description | Example |
|-------|-------------|---------|
| **Turn ON URL** | URL to turn device on | `http://openhab:8080/rest/items/MyPlug` |
| **Turn OFF URL** | URL to turn device off | `http://openhab:8080/rest/items/MyPlug` |
| **HTTP Method** | Request method | `GET`, `POST`, `PUT`, or `PATCH` |
| **ON Request Body** | Body sent with ON request | `ON` |
| **OFF Request Body** | Body sent with OFF request | `OFF` |

**Headers (Optional):**

| Field | Description | Example |
|-------|-------------|---------|
| **Custom Headers** | JSON object of headers | `{"Authorization": "Bearer your-token"}` |

!!! note "Saved passwords, headers and tokens"
    Once saved, a plug's password, its custom headers and the Home Assistant token are never shown again: the field shows `********` instead. Leave it as is to keep the saved value, clear it to remove it, or enter a new one. If you change where they are sent (the plug's IP address, any of its REST URLs, its type, or the Home Assistant URL), enter them again. **Test** uses the saved value only for the saved address.

    A REST plug's URLs and request bodies often hold the device's credential too, so only users who may edit smart plugs see them. Users who may control plugs still switch them, and anyone who can see plugs still sees their status; the plug list shows **REST** instead of the URL.

**Status Monitoring (Optional):**

| Field | Description | Example |
|-------|-------------|---------|
| **Status URL** | GET endpoint to check state | `http://openhab:8080/rest/items/MyPlug/state` |
| **State JSON Path** | Dot notation path to state value | `state` or `data.power.status` |
| **ON Value** | String that means device is ON | `ON`, `true`, `1` |

**Energy Monitoring (Optional):**

Each value (power, energy) can use its own URL or fall back to the shared Status URL. This is useful when your system exposes individual endpoints for each data point (e.g., ioBroker simple-api).

| Field | Description | Example |
|-------|-------------|---------|
| **Power URL** | Separate endpoint for power data (uses Status URL if empty) | `http://iobroker:8087/get/shelly.0.Power` |
| **Power JSON Path** | Path to power value in response | `val` or `power` or `data.power_w` |
| **Power Multiplier** | Multiply raw value (default `1`) | `0.001` to convert mW → W |
| **Energy URL** | Separate endpoint for energy data (uses Status URL if empty) | `http://iobroker:8087/get/shelly.0.Energy` |
| **Energy JSON Path (today)** | Path to a counter that **resets at midnight** | `val` or `energy.today` |
| **Energy Multiplier** | Multiply raw value (default `1`) | `0.001` to convert Wh → kWh |
| **Energy JSON Path (lifetime)** | Path to a **cumulative** counter that never resets | `aenergy.total` |
| **Lifetime Multiplier** | Multiply raw value (default `1`) | `0.001` to convert Wh → kWh |

!!! tip "Plugs that count in watt-seconds"
    Some plugs, such as the myStrom Switch, report energy in watt-seconds (Ws). Use a multiplier of `0.000000277778` (1 ÷ 3,600,000) to convert Ws → kWh. Any multiplier above zero is accepted.

!!! warning "Today and lifetime are different counters — don't mix them up"
    This is the single most common REST misconfiguration.

    Most plugs, **every Shelly among them**, expose only a *cumulative* counter:
    a number that climbs forever and never resets. Put it in the **lifetime**
    field, not the today field.

    Put a lifetime counter in the today field and it looks fine at first — the
    number goes up. But it never drops back to zero at midnight, so "Today"
    silently reports your all-time usage, while **Yesterday and Total stay at
    zero forever** (and so does the energy figure on the Statistics page).

    Fill in the lifetime field and Bambuddy works out Today and Yesterday for
    you, by comparing the counter now against its value at the last local
    midnight. Those two figures need a day or two of hourly readings to appear —
    Today shows up after the first midnight the install lives through, Yesterday
    after the second. Total is correct immediately.

!!! tip "When to use separate URLs"
    If your system returns all data in a single response (like Tasmota, openHAB, or any Shelly Gen2+), just set the **Status URL** and use JSON paths — no separate URLs needed. Use separate Power/Energy URLs when your system requires individual requests per data point.

5. Click **Save**

!!! example "openHAB Example"
    - **Turn ON URL**: `http://openhab:8080/rest/items/MyPlug`
    - **Turn OFF URL**: `http://openhab:8080/rest/items/MyPlug`
    - **HTTP Method**: `POST`
    - **ON Body**: `ON`
    - **OFF Body**: `OFF`

!!! example "ioBroker Example"
    - **Turn ON URL**: `http://iobroker:8087/set/0_userdata.0.plug?value=true`
    - **Turn OFF URL**: `http://iobroker:8087/set/0_userdata.0.plug?value=false`
    - **HTTP Method**: `GET`
    - (No body needed for GET requests)

!!! example "ioBroker with Energy Monitoring (separate URLs)"
    - **Turn ON URL**: `http://iobroker:8087/set/shelly.0.Relay0.Switch?value=true`
    - **Turn OFF URL**: `http://iobroker:8087/set/shelly.0.Relay0.Switch?value=false`
    - **HTTP Method**: `GET`
    - **Status URL**: `http://iobroker:8087/get/shelly.0.Relay0.Switch`
    - **State JSON Path**: `val`
    - **ON Value**: `true`
    - **Power URL**: `http://iobroker:8087/get/shelly.0.Relay0.Power`
    - **Power JSON Path**: `val`
    - **Energy URL**: `http://iobroker:8087/get/shelly.0.Relay0.Energy`
    - **Energy JSON Path**: `val`
    - **Energy Multiplier**: `0.001` (converts Wh to kWh)

!!! example "Shelly Plug S Gen2 / Gen3 (direct, no bridge)"
    A Shelly answers everything from one RPC endpoint, and its only energy figure
    is the lifetime counter `aenergy.total`, in watt-hours.

    - **Turn ON URL**: `http://<shelly-ip>/rpc/Switch.Set?id=0&on=true`
    - **Turn OFF URL**: `http://<shelly-ip>/rpc/Switch.Set?id=0&on=false`
    - **HTTP Method**: `GET`
    - **Status URL**: `http://<shelly-ip>/rpc/Switch.GetStatus?id=0`
    - **State JSON Path**: `output`
    - **ON Value**: `true`
    - **Power JSON Path**: `apower`
    - **Power Multiplier**: `1` (Shelly reports watts already)
    - **Energy JSON Path (today)**: *leave empty* — a Shelly has no daily counter
    - **Energy JSON Path (lifetime)**: `aenergy.total`
    - **Lifetime Multiplier**: `0.001` (converts Wh to kWh)

    Bambuddy derives Today and Yesterday from the lifetime counter. Give it a
    couple of days to fill in.

!!! example "FHEM Example"
    - **Turn ON URL**: `http://fhem:8083/fhem?cmd=set%20MyPlug%20on`
    - **Turn OFF URL**: `http://fhem:8083/fhem?cmd=set%20MyPlug%20off`
    - **HTTP Method**: `GET`

!!! example "Node-RED Example"
    - **Turn ON URL**: `http://nodered:1880/plug/on`
    - **Turn OFF URL**: `http://nodered:1880/plug/off`
    - **HTTP Method**: `POST`
    - **Headers**: `{"Content-Type": "application/json"}`
    - **ON Body**: `{"state": "on"}`
    - **OFF Body**: `{"state": "off"}`

!!! tip "JSON Path"
    The JSON path uses dot notation to navigate nested objects. For a response like `{"data": {"power": {"status": "ON"}}}`, the path would be `data.power.status`.

### Adding an MQTT Plug

MQTT plugs subscribe to topics and extract power/energy data from JSON payloads. Each data type (power, energy, state) can use a **different MQTT topic** with its own settings.

#### Prerequisites

Configure your MQTT broker in **Settings** > **Network** (same broker used for MQTT Publishing).

#### Adding the Plug

1. Go to **Settings** > **Smart Plugs**
2. Click **Add Smart Plug**
3. Select the **MQTT** tab
4. Configure each data source:

**Power Monitoring:**

| Field | Description | Example |
|-------|-------------|---------|
| **Topic** | MQTT topic for power data | `zigbee2mqtt/shelly/power` |
| **JSON Path** | Path to power value in JSON | `power_l1` or `data.power` |
| **Multiplier** | Unit conversion | `1.0` or `0.001` for mW→W |

**Energy Monitoring (Optional):**

| Field | Description | Example |
|-------|-------------|---------|
| **Topic** | MQTT topic for energy data | `zigbee2mqtt/shelly/energy` |
| **JSON Path** | Path to energy value in JSON | `energy_l1` |
| **Multiplier** | Unit conversion | `1.0` or `0.001` for Wh→kWh |
| **Energy JSON Path (lifetime)** | Path to a **cumulative** counter in the same topic that never resets | `ENERGY.Total` |
| **Lifetime Multiplier** | Unit conversion for the lifetime counter | `1.0` or `0.001` for Wh→kWh |

!!! warning "Set the lifetime path for per-print energy"
    A print's energy is what the counter went up by between its start and its
    end. Many devices publish a **daily** counter that drops back to zero at
    midnight (Tasmota's `ENERGY.Today`), and a print that runs past midnight
    then came out with no energy at all, or too little. Put the counter that
    never resets (Tasmota's `ENERGY.Total`) in **Energy JSON Path (lifetime)**,
    and per-print energy, the Statistics page and its date filters use it.

    Without a lifetime path, Bambuddy uses the energy value above as both
    today's and the lifetime counter, as before. That is right when the topic
    carries a lifetime counter. With a lifetime path and no daily path,
    Bambuddy works out Today and Yesterday from the lifetime counter, which
    takes a day or two of readings to fill in.

**State Monitoring (Optional):**

| Field | Description | Example |
|-------|-------------|---------|
| **Topic** | MQTT topic for state data | `zigbee2mqtt/shelly/state` |
| **JSON Path** | Path to on/off state in JSON | `state_l1` |
| **ON Value** | What value means "ON" | `ON`, `true`, `1` (auto-detected if empty) |

5. Click **Save**

!!! info "Separate Topics"
    Each data type can subscribe to a **different MQTT topic**. This is useful when your device publishes power, energy, and state to separate topics.

!!! example "Same Topic Example"
    If your device publishes everything to one topic:

    - Power Topic: `zigbee2mqtt/shelly-working-room`
    - Power Path: `power_l1`
    - Energy Topic: `zigbee2mqtt/shelly-working-room`
    - Energy Path: `energy_l1`

!!! example "Tasmota Example"
    A Tasmota publishes power and both energy counters in one message on
    `tele/<device>/SENSOR`:

    - Power Topic: `tele/tasmota_plug/SENSOR`
    - Power Path: `ENERGY.Power`
    - Energy Topic: `tele/tasmota_plug/SENSOR`
    - Energy Path: `ENERGY.Today`
    - Energy JSON Path (lifetime): `ENERGY.Total`

!!! example "Separate Topics Example"
    If your device publishes to different topics:

    - Power Topic: `sensors/power/shelly`
    - Power Path: `value`
    - Energy Topic: `sensors/energy/shelly`
    - Energy Path: `total_kwh`

!!! example "JSON Path Examples"
    For JSON `{"power_l1": 150, "energy_l1": 2.5}`:

    - Power path: `power_l1`
    - Energy path: `energy_l1`

    For nested JSON `{"data": {"power": 150}}`:

    - Power path: `data.power`

!!! tip "Finding Your Topic"
    Use an MQTT client like MQTT Explorer to browse your broker and find the topic your device publishes to.

!!! tip "Custom ON Value"
    Some devices report state as `true`/`false` instead of `ON`/`OFF`. Set the **ON Value** to match your device (e.g., `true`, `1`, `on`). Leave empty for auto-detection of common values.

#### Energy Sensor Configuration

Many Home Assistant smart plugs expose energy data as **separate sensor entities** rather than as attributes on the switch entity. Common examples include:

- **Tapo P110M** - `sensor.tapo_power`, `sensor.tapo_today_energy`, `sensor.tapo_total_energy`
- **IKEA plugs via Zigbee2mqtt** - `sensor.ikea_plug_power`, `sensor.ikea_plug_energy`
- **Shelly plugs** - `sensor.shelly_power`, `sensor.shelly_energy`

To enable energy tracking for these plugs:

1. After selecting the switch entity, expand **Energy Monitoring (Optional)**
2. Select the appropriate sensor for each field:
   - **Power Sensor (W)** - Current power consumption
   - **Energy Today (kWh)** - Today's energy usage
   - **Total Energy (kWh)** - Lifetime energy usage (used for per-print tracking)

!!! info "Sensor Selection"
    The dropdowns show all HA sensors with power/energy units (W, kW, kWh, Wh). You can select sensors from any device - they don't need to match the switch entity.

!!! tip "Per-Print Energy Tracking"
    The **Total Energy** sensor is required for per-print energy tracking. Bambuddy records the total at print start and end to calculate energy used.

---

## :material-gauge: Home Assistant Sensors

Read-only Home Assistant sensors (door contacts, thermometers, and similar)
can be bound to a printer to show their state on the printer's card, with
alerts and notifications — see [Sensors → Printer Sensors](sensors.md#printer-sensors)
for the full guide. Sensors use the same Home Assistant URL and token
configured here for smart plugs.

---

## :material-view-grid: Switchbar Quick Access

Add frequently-used plugs to the sidebar for quick access:

![Switchbar Quick Access](../assets/quick_power_plug_sidebar.png){ .screenshot style="max-width: 300px" }

1. In **Settings** > **Smart Plugs**, expand a plug's settings
2. Enable **Show in Switchbar**
3. A plug icon appears in the sidebar footer
4. Hover to see status and control all switchbar plugs

The switchbar shows:

- Current power state (ON/OFF)
- Power consumption (if available)
- Quick on/off toggle buttons

!!! tip "Multiple Plugs"
    Add multiple plugs to the switchbar for one-click access to your entire printer farm.

---

## :material-open-in-new: Admin Link (Tasmota Only)

Each Tasmota smart plug card includes a direct link to the Tasmota web interface:

1. Click the **Admin** link on the plug card
2. Opens Tasmota interface in a new tab
3. Auto-login if username/password configured in Bambuddy

!!! tip "Quick Configuration"
    Use the admin link for quick access to Tasmota settings like power reporting, schedules, and firmware updates.

!!! note "Home Assistant, REST, and MQTT Plugs"
    HA, REST/Webhook, and MQTT plugs don't have an admin link. Manage them through their respective interfaces.

---

## :material-lan: Finding Plug IP Address (Tasmota Only)

### From Tasmota Interface

1. Access your plug's web interface
2. Go to **Information**
3. Note the **IP Address**

### From Router

1. Log into your router
2. Find connected devices
3. Locate the plug by name or MAC

### Static IP (Recommended)

Assign a static IP to prevent changes:

=== "In Tasmota"

    1. Go to plug web interface
    2. **Configuration** > **Configure WiFi**
    3. Enter static IP settings

=== "In Router"

    Create a DHCP reservation for the plug's MAC address.

---

## :material-power: Power Control

### Manual Control

Toggle power from Bambuddy:

1. Go to printer card
2. Click the power icon :material-power:
3. Select **On** or **Off**

Or from Settings > Smart Plugs:

- Click the power toggle for any plug

### Power Status

| Icon | Status |
|:----:|--------|
| :material-power:{ style="color: #4caf50" } | On |
| :material-power:{ style="color: #9e9e9e" } | Off |
| :material-power:{ style="color: #f44336" } | Unreachable |

---

## :material-robot: Automation

### Powers the printer

Deleting a printer deletes the plugs linked to it.

Linking a plug to a printer serves two different purposes, and Bambuddy needs to know which one you mean:

- The plug **feeds the printer** — switching it off really does take the printer down.
- The plug feeds an **accessory** that follows the print cycle — a filter fan, a chamber light, an enclosure heater. The printer stays on.

The **Powers the printer** toggle appears on the plug (card and add/edit dialog) as soon as a printer is linked, and is **on** by default:

| Setting | Effect when the plug switches off |
|---------|-----------------------------------|
| **On** (default) | The printer is immediately shown as offline, without waiting for its connection to time out |
| **Off** | The printer's status is left alone — only the plug switches off |

Turn it **off** for accessory plugs. Otherwise their auto-off marks the printer offline, which shows the printer as **Unknown** and stops the queue from dispatching to it.

The setting also decides which plug the queue power-cycles when it needs to bring an offline printer back: if several plugs are linked, the one marked **Powers the printer** is used for the boot wait, and the rest are switched on afterwards.

#### Which plug the printer card shows

A printer card has one **Power** row — a plug name, its current draw, and the auto-off and on/off buttons. When several plugs are linked to the same printer, Bambuddy picks the one for that row in this order:

1. The plug can be switched — a Home Assistant script can only be run, and an MQTT plug is monitor-only, so neither answers the on/off button
2. **Powers the printer** is on
3. The plug is enabled
4. **Show on Printer Card** is on
5. The plug can report watts, so the row shows a figure rather than `--`
6. Oldest plug, if several are still equal

Every one of these is a preference, and none of them excludes a plug: a printer whose only plug is an accessory, is disabled, is hidden, or is monitor-only still gets its Power row, because that row is where the on/off button lives. **Powers the printer** ranks above **Show on Printer Card** deliberately — hiding the plug that really feeds the printer should not hand the power buttons to a filter fan.

Whether a plug can report watts is read from its configuration — a Home Assistant plug with a **Power Sensor** entity, an MQTT plug with a power topic, a REST plug with a power path, or any Tasmota device. It is approximate on purpose, since asking every plug for a live reading would slow down every card: a Home Assistant plug with no power sensor may still report a figure from the switch entity's own attributes, and a Tasmota device without energy metering is counted as though it had it. It only ever breaks a tie between plugs that are equal on everything above.

The plug in the Power row is not repeated in the Home Assistant button row below it. A printer whose only entities are scripts is the exception: it falls back to showing one of them in the Power row, and that script keeps its one-click button in the row underneath.

!!! note "Existing plugs"
    Plugs configured before this setting existed are treated as **Powers the printer**, which is the behaviour they already had. Only change it where the plug really is an accessory.

### Auto Power On

Automatically turn on printer before prints:

1. Enable **Auto Power On** for the plug
2. When a queued print is ready:
   - Bambuddy turns on the plug
   - Waits for printer to boot and connect (up to 3 minutes)
   - Waits until the AMS has reported the filament in every occupied slot
     (up to a minute), so the filament match sees what is loaded
   - Starts the print

This works for a job pinned to one printer and for a job queued against a
printer class (**Any X1C**, a Slicer Pipeline whose target type is **Printer
class**). For a class job, Bambuddy first looks for a printer of that class
that is already on and free; only if there is none does it switch one on.

Which printer it picks:

- Printers that are **waiting for a plate-clear acknowledgment** are passed
  over. Switching one on would only leave it idling behind the plate-clear
  gate. If every candidate is waiting on that, nothing is switched on and the
  job's waiting reason says the printers are offline. The acknowledgment does
  not need the printer switched on — clear the plate from the printer card
  while it is still powered down and the next queue check can wake it.
- Printers whose file is not compatible with the class are never switched on.
- Printers whose **loaded filament cannot print the job** are passed over. A
  printer keeps its last reported AMS and external-spool trays after the power
  goes, so Bambuddy can tell that the machine at the other end of the farm is
  the one holding the colour the job asks for, and switches on only that one.
  A printer it has never heard from -- one that has been off since Bambuddy
  last started -- is still switched on, because no reading is not the same as
  no filament.
- **One printer per queue check.** With several class jobs queued and several
  printers off, they come up one per check rather than all at once.

A job pinned to one printer does not switch that printer on either while it
waits for a plate-clear acknowledgment, so Auto Off and a manual off stay in
effect; the job waits with `Waiting for plate confirmation: X1C-2` and the
printer is switched on once you confirm the plate. To have it switched on
anyway, turn on **Switch on a printer waiting for plate confirmation** (see
[Printers That Are Switched Off](print-queue.md#printers-that-are-switched-off)).
Class jobs pass such a printer over whatever that setting says.

A printer with no enabled **Auto Power On** plug is never switched on. When
that is why a job is waiting, its waiting reason says so explicitly --
`Offline, no Auto On smart plug: X1C-2` -- rather than the plain `Offline:`
used for printers Bambuddy can bring back itself.

When the plug fails to switch a printer on, the queue's [To Do List](print-queue.md#to-do-list) shows **Printer did not power on** for that printer while a job waits for it.

### Auto Power Off

Automatically turn off after prints:

1. On the smart plug card, open **Automation Settings** and enable **Auto Off**
2. Pick a **Turn Off Delay Mode**:
    - **Time**: turn off **Delay (minutes)** after the print completes (1–60, default 5)
    - **Temp**: turn off once the printer has cooled down. **Wait for** picks what has to cool:
        - **Nozzle**: the nozzle below **Nozzle threshold (°C)** (30–100, default 70). On a dual-nozzle H2, both nozzles.
        - **Bed**: the bed below **Bed threshold (°C)** (20–100, default 35)
3. After the print completes, Bambuddy waits as set and turns off the plug. If a print starts in the meantime, the plug stays on.

!!! note "Not while an AMS dries"
    Turning the plug off would stop a drying cycle, so an auto-off waits while any AMS on the printer dries, also one started on the printer or in Bambu Handy ([#3660](https://github.com/maziggy/bambuddy/issues/3660)). Once the last cycle has ended, the plug goes off after the **Drying delay** when [Auto Off After Drying](#auto-off-after-ams-drying) is on, else after the **Delay (minutes)** above. The same goes for a queue job's **Power off printer when done**. A print that starts meanwhile still keeps the plug on.

The nozzle cools in a few minutes, the bed much later. Pick **Bed** when the printer should stay powered until the print can come off a cool bed.

!!! tip "Bed Cooled notification"
    Keep the bed threshold at or below the **Bed Cooled** [notification](notifications.md#print-events) threshold (**Settings** > **Notifications**, default 35°C). The notification is then sent before the printer loses power.

!!! note "Temp mode gives up after an hour"
    If the nozzle or bed is still above its threshold an hour after the print, Bambuddy stops waiting and leaves the plug **on**. In a warm enclosure the bed may never reach a low threshold: raise it, or use **Time**.

By default, auto-off is **one-shot** — it disables itself after each print and must be re-enabled manually. To keep auto-off active between prints, enable the **Keep Enabled** toggle under the Auto Off settings. This is useful for accessories like chamber filters (e.g., BentoBox on a Home Assistant switch) that should always power off when a print completes.

### Auto Off After AMS Drying

Cut power automatically after an AMS filament drying cycle (immediate, scheduled, or automatic) completes. Independent of the print-finish Auto Off above — drying-finish has its own toggle and its own delay because the AMS chamber stays warm longer than the hotend after a dry cycle.

1. On the smart plug card, enable **Auto Off After Drying**
2. Set **Drying delay (minutes)** — the default is **10 minutes** to give the AMS time to cool off before power is cut
3. After any AMS attached to the linked printer finishes drying:
    - Wait the configured number of minutes
    - Turn off the plug

Bambuddy detects drying completion at the MQTT layer by watching for the AMS `dry_time` field falling from a positive value to `0`, so the toggle fires for:

- :material-check: Queue-triggered auto-drying
- :material-check: Ambient (humidity-threshold) auto-drying
- :material-check: Manually-started drying from the printer card

A cycle cut off while the printer was out of sight, for example by a power loss, is not a finished cycle and switches nothing off ([#3662](https://github.com/maziggy/bambuddy/issues/3662)). Bambuddy tells it apart on the printer's first report after the gap: the cycle was cut off when its countdown could not have run out in that time, or when Bambuddy switched the plug off under it. A cycle that could have finished while the printer was unreachable still counts as finished.

!!! note "Per-AMS routing"
    The trigger is **plug-vs-printer-level**, not per-AMS. If your printer has multiple AMS units on one plug, the auto-off starts whenever **any** of them finishes a cycle, and waits while another one still dries. Per-AMS targeting (separate plug for AMS only, or different plugs for AMS 0 vs AMS 1 on dual-AMS printers) is not currently supported.

### Safety Checks

Auto power-off includes safety checks:

- :material-check: Only triggers after successful prints
- :material-check: Waits for cooldown
- :material-check: Waits while an AMS dries
- :material-check: Checks for queued prints
- :material-check: Verifies printer is idle

---

## :material-lightning-bolt: Energy Monitoring

Track power consumption:

### Real-time Data

| Metric | Description |
|--------|-------------|
| **Power (W)** | Current draw |
| **Voltage (V)** | Line voltage |
| **Current (A)** | Amperage |
| **Energy (kWh)** | Cumulative |

### Per-Print Tracking

Enable energy tracking to record:

- Energy per print
- Electricity costs
- Efficiency comparisons

[:material-arrow-right: Energy Tracking](energy.md)

### Power Alerts

Get a notification when a plug's power draw leaves a range, for example a printer drawing far more than usual, or one that stopped drawing power in the middle of a job. Set it in the plug's **Edit** dialog under **Power Alerts**:

| Field | Description |
|-------|-------------|
| **Alert if above (W)** | Alert when the power rises above this value |
| **Alert if below (W)** | Alert when the power falls below this value |

Leave a field empty to switch that direction off.

- **Checked in the background,** about once a minute, whether or not Bambuddy is open in a browser.
- **One alert per crossing:** you're told when the power leaves the range, and again only after it has been back inside it. A printer idling below the low value is reported once, not every few minutes. Two alerts from the same plug are at least 5 minutes apart.
- **The low value only counts while the plug reports itself switched on,** so turning a printer off (by hand or with [Auto Power Off](#auto-power-off)) doesn't report "power low". A plug that can't report whether it is on (a REST plug without a status URL, an MQTT plug with only a power topic) gets no low alerts; the high value works for every plug.
- **An unreachable plug** is tried again after 10 minutes rather than every minute. MQTT plugs are checked every minute regardless, since their values arrive on their own.
- **Sent as the Printer Error event**, titled "Printer Error: Power High" or "Power Low", to every notification provider with **Printer Error** turned on. If the plug is linked to a printer, a provider limited to other printers doesn't get it.
- After a restart, a plug that is still outside its range is reported once more.

---

## :material-chart-line: Power Dashboard

View power statistics:

- Current power draw
- Energy over time
- Cost calculations
- Peak usage

---

## :material-console: Tasmota Commands (Technical Reference)

Bambuddy uses these Tasmota HTTP commands for direct Tasmota integration:

| Action | Command |
|--------|---------|
| Turn On | `http://{ip}/cm?cmnd=Power%20On` |
| Turn Off | `http://{ip}/cm?cmnd=Power%20Off` |
| Status | `http://{ip}/cm?cmnd=Status%200` |
| Energy | `http://{ip}/cm?cmnd=Status%208` |

### Testing Manually

```bash
# Turn on
curl "http://192.168.1.100/cm?cmnd=Power%20On"

# Get status
curl "http://192.168.1.100/cm?cmnd=Status%200"
```

---

## :material-shield-alert: Safety Considerations

### Don't Cut Power Mid-Print

Auto power-off is safe because:

- Only triggers after print completion
- Waits for cooldown
- Checks printer state

**Never** manually power off during printing!

### Surge Protection

Consider adding surge protection:

- Protects printer electronics
- Protects smart plug
- Especially important for unstable power

### Fire Safety

Smart plugs have current limits:

- Most handle 10-15A
- 3D printers typically draw 3-8A
- Check your plug's rating

---

## :material-help-circle: Troubleshooting

### Tasmota: Plug Not Responding

1. Check plug is powered
2. Verify IP address is correct
3. Ensure plug is on same network
4. Check if Tasmota web interface loads
5. Verify no firewall blocking

### Home Assistant: Plug Shows Offline

1. Check HA connection in Settings > Network
2. Click **Test Connection** to verify
3. Ensure the access token hasn't expired
4. Verify HA is reachable from Bambuddy's network
5. Check if entity exists in HA

### Home Assistant: Entities Not Loading

1. Verify HA URL is correct (include port if needed)
2. Check access token has correct permissions
3. Try regenerating the access token
4. Ensure HA integration is enabled

### REST/Webhook: Plug Not Responding

1. Test the URL directly with `curl`:
   ```bash
   curl -X POST "http://your-device:8080/api/endpoint" -d "ON"
   ```
2. Verify the URL is reachable from Bambuddy's network
3. Check that headers are valid JSON (if configured)
4. Ensure the HTTP method matches what the target API expects
5. Check the target service's logs for errors

### REST/Webhook: Status Not Updating

1. Verify the Status URL returns valid JSON
2. Test the JSON path against the actual response:
   ```bash
   curl "http://your-device:8080/api/status"
   ```
3. Ensure the ON Value matches exactly what the API returns (case-sensitive)
4. Check that the State JSON Path correctly navigates to the state field

### Auto Power-Off Not Working

1. Check feature is enabled
2. Check the **Turn Off Delay Mode**: with **Temp**, the plug stays on if the nozzle or bed is still above its threshold an hour after the print
3. Ensure print completed successfully
4. Check for queued prints (won't power off if more queued)

### Power Data Incorrect

1. Not all plugs have power monitoring
2. For Tasmota: Calibrate in **Configuration** > **Configure Other**
3. For HA: Check if entity has power attributes or configure separate energy sensors
4. Check plug specifications

### Home Assistant: No Energy Data

Many HA plugs expose energy data as separate sensor entities, not as switch attributes:

1. When adding/editing the plug, expand **Energy Monitoring (Optional)**
2. Select the appropriate power sensor (W)
3. Select energy today and total sensors (kWh) if available
4. The sensors should appear in the dropdown if they have power/energy units

---

## :material-lightbulb: Tips

!!! tip "Start Simple"
    Start with manual power control before enabling automation.

!!! tip "Test Cooldown"
    Monitor a few prints to find the right cooldown temperature for your printer.

!!! tip "Label Plugs"
    If you have multiple plugs, label them physically to match Bambuddy names.

!!! tip "Dedicated Circuit"
    If possible, put printers on a dedicated circuit to avoid tripping breakers.

!!! tip "Energy Baseline"
    Track energy for a week to establish your typical consumption baseline.
