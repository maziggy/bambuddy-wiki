---
title: Printer Reservations
description: Keep printers free for a purpose on a weekly schedule
---

# Printer Reservations

A reservation keeps one or more printers free for a purpose on a weekly schedule, for example "Robotics club, Mondays 15:00–05:00" or "Long prints, every weekend". The queue does not start jobs into a reservation, the timeline shows it, and each printer card says who the printer is kept free for.

A reservation reserves capacity for a **purpose**, not for a person. It stores who created it and an optional label, but the creator gets no special rights to print into it: their jobs are held like everyone else's.

---

## :material-calendar-clock: Managing Reservations

Open the **Queue** page, switch to **Timeline** and click **Reservations**. Each reservation has:

| Field | Description |
|-------|-------------|
| **Label** | Free text shown on the timeline and the printer card, e.g. a project or group |
| **Printers** | One or more printers. Only printers you have access to are offered |
| **Days** | The weekdays the window starts on |
| **All day** / **Start** and **End** | The window. An end before the start runs past midnight |
| **Valid from** / **Valid until** | Optional first and last day. Leave them empty for a reservation that repeats forever |

A range past midnight belongs to the day it starts on: **Mon 15:00–05:00** runs from Monday 15:00 into Tuesday 05:00, and is only active on Tuesdays if Tuesday is ticked too. Times are in the server's time zone (`TZ`), so a reservation keeps its wall-clock time across daylight saving changes.

Two reservations can't overlap on the same printer. Saving one that would is refused with the reservation it collides with. Windows that only touch (one ends at 05:00, the next starts at 05:00) are fine.

---

## :material-tray-full: What the Queue Does

On every dispatch path (print dialog, queue, reprints, File Manager, virtual printers), a job with **Respect reservations** on:

- does not start on a printer that is reserved **now**, and
- does not start when its **estimated end** would run into a reservation.

There is no grace period: any overlap counts. A job without a time estimate is only held while the printer is reserved right now.

The job stays queued, staged for manual start, and its row says why, e.g. *Reserved: H2D (Robotics club) until Tue 05:00 — start it by hand to override*. A job for **any printer of a model** goes to a free printer of that model instead when there is one.

### The Respect reservations option

- **Per job** — the **Respect reservations** checkbox in the print and queue dialogs. On by default. Turn it off for a job that may print into reservations.
- **Per virtual printer** — a **Respect printer reservations** setting on queue-mode virtual printers, stamped onto every job they queue. On by default.

### Starting a held job by hand

Starting a held job (▶ on the queue, or **Start Print** in the To-do list) asks first: **Start despite the reservation?** shows the reason, and **Start anyway** starts the job and turns off its **Respect reservations**, so the queue doesn't hold it again.

---

## :material-printer-alert: On the Printer Card

While a reservation runs, the printer card shows **Reserved for X until …**, X being the label (or the creator when there is none), for the whole window, printing or not.

A print started **outside Bambuddy** (from the slicer or the touchscreen) during a reservation turns that into a warning, and sends the **Print During Reservation** [notification](notifications.md). The warning stays until the next print starts or this one ends.

---

## :material-timeline-clock: On the Timeline

The queue's **Timeline** draws each reservation as a band in its printers' lanes, behind the jobs, with its label, creator and times on hover.

---

## :material-shield-account: Permissions

Reservations have permissions of their own, split like the queue's, with the creator as the owner:

| Permission | Allows |
|------------|--------|
| `reservations:read_own` / `reservations:read_all` | See your own / all reservations |
| `reservations:create` | Create reservations |
| `reservations:update_own` / `reservations:update_all` | Change your own / any reservation |
| `reservations:delete_own` / `reservations:delete_all` | Delete your own / any reservation |

Everything is limited to the printers the user has access to. Operators can see all reservations and create and change their own; Viewers can see all. On upgrade, every group gets the reservation twins of the queue permissions it already has, and any queue read permission grants `reservations:read_all`.

Holding a job back works the same for everyone, whatever their permissions: permissions decide who may manage reservations, not who may print into them.

---

## :material-api: API

| Endpoint | Description |
|----------|-------------|
| `GET /api/v1/printer-reservations` | List reservations |
| `POST /api/v1/printer-reservations` | Create; `409` when it overlaps another on the same printer |
| `PUT /api/v1/printer-reservations/{id}` | Update; `409` on overlap |
| `DELETE /api/v1/printer-reservations/{id}` | Delete |
| `GET /api/v1/printer-reservations/occurrences?start=&end=` | Concrete windows in a range (UTC, at most 62 days) |

Queue items and virtual printers have a `respect_reservations` field. `POST /api/v1/queue/{id}/start` answers `409` with `{"code": "reserved", "reason": "..."}` while a reservation is in the way; send it again with `?override_reservation=true` to start anyway. The printer status has `reservation_warning` while a print started outside Bambuddy runs in a reservation.
