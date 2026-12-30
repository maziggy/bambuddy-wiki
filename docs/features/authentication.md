# Authentication

Bambuddy includes an optional authentication system that allows you to secure your instance with user accounts and group-based permissions. This feature is completely optional and can be enabled or disabled at any time.

## Overview

When enabled, authentication provides:

- **User Accounts**: Create multiple users with unique credentials
- **Group-Based Permissions**: 80+ granular permissions organized by feature
- **Printer Access per Group**: Limit a team to its own printers on a shared fleet
- **Customizable Groups**: Create custom groups or use default system groups
- **Secure Authentication**: JWT tokens with password hashing using PBKDF2
- **User Activity Tracking**: See who uploaded archives, library files, queued prints, and started prints
- **Advanced Auth via Email**: Optional SMTP-based user onboarding and self-service password resets

## Permissions and Groups { #groups-permissions }

### Default Groups

Bambuddy comes with three default system groups:

| Group | Description | Permissions |
|-------|-------------|-------------|
| **Administrators** | Full access to all features | All permissions |
| **Operators** | Control printers and manage content | Printer control, queue, archives, projects, library |
| **Viewers** | Read-only access | View printers, archives, queue, projects |

### Permission Categories

Permissions follow a `resource:action` pattern. Categories include:

- **Printers**: read, create, update, delete, control, files, ams_rfid, clear_plate
- **Archives**: read, create, update_own, update_all, delete_own, delete_all, reprint_own, reprint_all
- **Queue**: read, create, update_own, update_all, delete_own, delete_all, reorder, start_unreviewed
- **Library**: read, upload, update_own, update_all, delete_own, delete_all
- **Projects**: read, create, update, delete
- **Inventory**: read, create, update, delete, view_assignments
- **Camera**: view, view_own (see [Watching Only Your Own Prints](#watching-only-your-own-prints))
- **Cloud**: auth (login/logout and read/write cloud profiles)
- **Settings**: read, update, backup, restore
- **Users/Groups**: read, create, update, delete
- And many more...

!!! note "Administrators only, whatever a group is granted"
    Some actions decide who can sign in, so only an administrator can take them, even in a group that holds the matching permission:

    - creating, changing and deleting users and groups, and removing a user's 2FA. The group editor marks these permissions as taking effect only for administrators. Viewing users and groups (`users:read`, `groups:read`) can be granted to any group
    - LDAP (its settings, the connection test, searching the directory and adding LDAP users), SSO providers, and the mail server and its test mail
    - local sign-in, the session policy, the External URL (password-reset and welcome links point there) and the Prometheus metrics endpoint
    - restoring or downloading a full backup, choosing the folder local backups are written to, and resetting all settings
    - connected apps (adding, changing, rotating the secret, removing)

    A group with `settings:update` keeps every other setting. A Git backup restore run by a non-administrator leaves the sign-in and mail server settings as they are.

!!! tip "Printing an Archive Again"
    Every way of printing an existing archive again needs `archives:reprint_own` (own archives) or `archives:reprint_all` (anyone's): queueing it, adding it to an order, running a slicer pipeline on it, and re-slicing it with the built-in slicer. A user who may see an archive can still download its file, so `archives:read_all` together with `library:upload` lets them upload that file to the library and print it from there. Grant read access with that in mind.

!!! tip "Cloud Profiles Are Per-User"
    When authentication is enabled, each user has their own independent Bambu Cloud login. User A logging into Cloud does not affect User B's session. To use Cloud Profiles, a user needs the `cloud:auth` permission — this single permission covers login, logout, and all cloud profile operations (reading, creating, editing, deleting presets). The `settings:read` permission is NOT required for cloud profiles.

!!! tip "Separating Inventory Access from AMS Assignments"
    The `inventory:view_assignments` permission controls whether spool-to-AMS-slot assignment data is visible on the Printers page. This is separate from `inventory:read`, which controls access to the full Inventory page. Grant only `inventory:view_assignments` to let users see what's loaded in each AMS slot without exposing the full spool inventory.

### Ownership-Based Permissions

For archives, queue items, and library files, permissions are split into "own" and "all" variants:

| Permission Type | Description |
|-----------------|-------------|
| `*_own` | User can only modify items they created |
| `*_all` | User can modify any item (includes `*_own` capability) |

**Examples:**

- `archives:delete_own` - Delete only archives you uploaded
- `archives:delete_all` - Delete any archive
- `queue:update_own` - Edit only queue items you added
- `library:update_all` - Rename/move any library file

An archive's cost and its filament weight are what later prints of it are charged from, so `archives:update_own` covers them only partly: it can fill in the weight of an archive that was archived without its 3MF and has none, since such an archive cannot be printed again. Any other change to the weight, and setting the cost through the API, needs `archives:update_all`.

**Default Group Assignments:**

| Group | Permissions |
|-------|-------------|
| Administrators | All `*_all` permissions (full access) |
| Operators | All `*_own` permissions (own items only) |
| Viewers | No update/delete permissions (read-only) |

**Ownerless Items:**

Items created before authentication was enabled (or by deleted users) have no owner. These "ownerless" items require `*_all` permission to modify.

Library **folders** have an owner too, the user who made them. With `library:read_own` a user sees only their own folders, folders an admin shared with everyone, and the folders holding their files; they add files only to their own and shared folders. `library:delete_own` deletes your own folder when everything in it is yours, or an empty folder without an owner. See [File Manager → Folder Ownership & Sharing](file-manager.md#folder-ownership-sharing) and [Deleting Folders](file-manager.md#deleting-folders).

### Users in Multiple Groups

Users can belong to multiple groups. Permissions are **additive** - a user has all permissions from all their groups combined.

### Jobs That Wait for Review

Use this when staff should look at every job before it prints, for example in a school or FabLab where students submit their own jobs.

Without **Print Without Review** (`queue:start_unreviewed`), a user can still queue jobs, but every job they queue waits with a **Waiting for review** badge until someone with `queue:update_all` starts it with :material-play: **Play**. The print dialog tells them so. Users with `queue:update_all` are the reviewers, so their own jobs never wait. They can't start their waiting jobs themselves, also not by switching off manual start in the editor, and they can't start jobs from a virtual printer that have no owner yet.

To set it up, create a group for the students with `queue:create` and the "own" queue permissions, and leave **Print Without Review** off. Give the staff `queue:update_all`. Combined with "own" read permissions, students only see their own jobs and files.

It applies to every way a job is queued: the print dialog, the file manager, more runs of a batch, pipelines, API keys, the webhook and virtual printers in Queue mode reached with a [personal access code](#personal-access-codes-for-slicers). A key queues like its owner, and a key whose owner needs review can't start waiting jobs through the webhook.

Administrators and the Operators group have the permission. On upgrade, every group that could queue, start or run jobs was given it once, so nothing changes until you take it away from a group. Groups you create afterwards don't have it until you tick it.

### Watching Only Your Own Prints

**View Camera** (`camera:view`) opens a printer's camera whatever it is printing. To let people watch only their own prints, for example friends who queue jobs on your printer, give their group **View Camera During Own Prints** (`camera:view_own`) instead.

With it, a printer's camera opens only while the print running there came from a queue job the user created. A job that waited for review and was started by someone else still counts as theirs. A print that did not come from a queue job, such as one started on the printer's screen or sent straight from a slicer, belongs to no one, and neither does a job without an owner.

- The camera icon on the printer card works only during their print. At other times it is greyed out and its tooltip says why.
- The live view and the snapshot end as soon as the print ends or another one starts on that printer, and an open camera window says so. They can be opened again while the print runs, also after Bambuddy restarts. Right after a print starts, the camera opens once Bambuddy has recorded the new print (after it has fetched the print's file).
- The camera window has no **Diagnose** button for them.
- It covers the live view, the snapshot and the camera icon. The Cam Wall, the **Cameras** button in the sidebar, plate detection, external camera tests, and [long-lived camera tokens](camera.md#long-lived-camera-tokens) still need `camera:view`. Timelapses and finish photos belong to the archive and follow the archive permissions.
- [Printer access](#printer-access) still applies: their own print on a printer they can't use stays out of reach.
- API keys can't use it. A key reaches cameras through **Read Status**, which is `camera:view`.

Users with `camera:view` don't need it. No default group has it, apart from Administrators.

### Personal Access Codes for Slicers

With authentication on, every user has a personal 8-digit access code for [virtual printers](virtual-printer.md#connecting-a-slicer-as-a-user). Binding a virtual printer in Bambu Studio or OrcaSlicer with it signs the slicer in as that user: files they send belong to them, queue jobs made from them are theirs (so the review gate, printer access and filament access apply), and the File Manager shows the files as theirs.

The code is checked at every sign-in, so it stops working as soon as the user loses a permission it needs:

| Needed | When |
|---|---|
| an active account and **library:upload** | always |
| **queue:create** | the virtual printer is in Queue mode |
| **printers:read** and access to the printer | the virtual printer has a target printer |
| **printers:control** | for the slicer's commands (stop, pause, AMS) to reach the target printer |
| **camera:view** | for the slicer's camera view |

Personal codes don't work in Proxy mode, which signs in with the real printer's code. Users see and replace their code under **Connect slicer** in the account menu, or in **Settings → Virtual Printer**. Five wrong codes within a minute from one address block further sign-ins from it for the rest of that minute.

### Printer Access

Permissions decide *what* a user may do. **Printer access** decides *on which printers*. Use it when several teams share one Bambuddy, or to keep a printer free for a training session.

Printer access has its own page: **Settings → Authentication → Printer access** (admins only). Pick a group, switch on **Limit members to the printers and locations chosen here**, and choose what the group may use:

- **Whole location**: every printer whose location matches, now and later. A printer added to "Lab A" reaches the Lab A team without anyone ticking it.
- **Single printers**: tick them one by one, on top of any locations.

Members of that group then see and control only those printers:

- The printer list and dashboard, camera streams, the queue and batches, archives, projects, statistics, print log, pipeline runs, maintenance, smart plugs, Home Assistant sensors, library folder links to archives, notification providers and their log, the printers on the System page, virtual printers, spool assignments, scheduled drying, failure detection and firmware leave the other printers out.
- Live updates for the other printers don't reach them.
- Notification providers set to all printers are left out too; a limited user creates providers for their own printers.
- Virtual printers that bridge to one of the other printers are left out, and they can't point one at such a printer. System health findings come without their log lines.
- Opening one of the other printers, or an archive or job from one, by its address answers as if it didn't exist.

How it combines:

| Situation | Printers the user sees |
|-----------|------------------------|
| In no group with printer access switched on | All printers (the default, so nothing changes until you limit a group) |
| In one limited group | That group's printers |
| In several limited groups | All of those groups' printers together |
| In a limited group and in a group without the switch (e.g. Operators) | Only the limited group's printers. A group without the switch never widens access |
| In a limited group with no printers or locations chosen | None |
| Administrator | All printers, always |

A typical setup keeps the permissions in one group (for example **Operators**) and the printers in a second group per team (**Team A**, **Team B**), and puts each user in both.

Things that follow the same rule:

- **API keys** reach only the printers of the user who created them, even if the key itself allows more. A key limited to some printers has to queue to a specific printer: "Any <model>" jobs and pipelines aimed at a printer class are refused for it. See [API Keys](api-keys.md).
- **Camera stream links, Cam Wall and streaming-overlay tokens** show only the printers of whoever created them.
- **Queued jobs**: a job for "Any <model>" only goes to a printer its owner may use. A job pinned to a printer that was later taken away from its owner waits, showing the reason, until access returns or you move it to another printer. Deleting a limited user while keeping their items stages their "Any <model>" jobs for a manual start, so you decide where they run.

#### Working with many printers and groups

- **By group** lists the groups on the left, with a search and a filter for limited and not limited groups. On the right, the selected group's printers are grouped by location. Each location shows how many of its printers the group reaches and has a **Whole location** box.
- Search by name, model, serial or location, and filter by location, model, or whether the group has access. **Tick all shown** and **Untick all shown** act only on the printers the filters leave, so "all X1C in Lab B" is one search and one click.
- **By printer** lists every printer with the limited groups that reach it. A group that reaches it through its location is marked with a pin and is changed under **By group**. A group that has it ticked can be removed there, and **Give access to…** adds one. The page also names the users who are in no limited group, because they see every printer whatever the groups say.
- **Who has access** in a printer card's menu opens **By printer** on that printer.
- Changes from either view are collected and saved together, or discarded, from the bar at the bottom.

A location given to a group that no printer has any more (renamed or emptied) stays listed with the group so you can remove it.

#### Moving printers between locations

With locations given to groups, a printer's location is an access setting. The printer edit dialog names the groups a move affects, and only an admin can move a printer into or out of a location a limited group has. Locations are matched exactly, apart from leading and trailing spaces, which are removed when you save the printer.

Printers you add are only reached by limited groups that have the printer's location. Otherwise, tick them for each group that should have them.

!!! note
    Printer access limits what Bambuddy shows and does. It cannot stop someone who has a printer's access code from sending a job to it directly from a slicer on the network.

### Filament Access

Printer access decides *on which printers* a group may print. **Filament access** decides *with which filaments*. Use it when friends or students share your printer, but some spools (an expensive PAHT-CF, a colour you are saving) are yours only.

Filament access is set in the group editor: **Settings → Users → Groups**, edit a group, **Filament access** card. Switch on **Limit filaments** and choose how the rules work:

- **Block these filaments**: members may use every filament except those the rules name.
- **Allow only these filaments**: members may use only the filaments the rules name. With no rules, an allow list blocks every filament, and the card warns you.

Each rule names one of:

- **Material type**: the type the AMS reports, such as `PETG` or `PAHT-CF`. It matches by name (upper and lower case don't matter): `PETG` does not match `PETG-CF`, which is a different type. `PA-CF`, `PA12-CF` and `PAHT-CF` count as one material, because the printer treats them as one: a rule naming any of them covers all three.
- **Filament ID**: the slicer's filament preset ID, the one an AMS slot reports (`GFG03` is Bambu PETG Matte, `GFA00` Bambu PLA Basic). Use it to block one product and leave the rest of its material type open. For third-party filaments, it is the ID of your preset.

A rule you type but don't add with **Add rule** is added when you press **Save**.

How it combines:

| Situation | Filaments the user may print with |
|-----------|-----------------------------------|
| In no group with filament access switched on | All filaments (the default, so nothing changes until you limit a group) |
| In one limited group | What that group's rules allow |
| In several limited groups | A filament any of those groups allows |
| In a limited group and in a group without the switch (e.g. Operators) | Only what the limited group allows. A group without the switch never widens access |
| Administrator | All filaments, always. The Administrators group can't be limited |
| Authentication switched off | All filaments |

A filament Bambuddy can't identify (it reports neither a type nor an ID) is not blocked.

#### What members see

- **Print dialog**: slots holding a filament they can't use are greyed out in the slot picker, with the reason when you point at them ("Your group can't use PETG (GFG03)"). Bambuddy never picks such a slot by itself.
- If the file itself needs a filament they can't use, the dialog says so ("This file uses a filament your group can't print with: PETG (GFG03)") and **Print** stays disabled.
- The queue API (`POST /queue/`, which the print dialog also uses) refuses such a file with the same message. Jobs queued in other ways, such as **Add to queue** for several files in the file manager, webhooks or pipelines, are queued and then wait in the queue (see below).

#### Queued jobs

The queue checks every job again before it starts, so a rule also covers jobs that were queued before it existed, and jobs from webhooks, pipelines, API keys and virtual printers (with a personal access code). A job is judged by the rules of the user who queued it.

- **A free slot the job may use**: the job prints from it. Slots with a blocked filament are never chosen, and a job that was set to one is moved to an allowed slot.
- **The file needs a blocked filament**: the job **waits**, with the reason on its row ("This file needs a filament the job creator's group can't print with: PETG (GFG03)"). It is not failed: it starts by itself once you relax the rule.
- **It would print from a blocked spool**: the job waits ("It would print from a loaded spool the job creator's group can't print with: PETG (GFG03)") and starts by itself once you relax the rule or load an allowed spool.
- **A file that doesn't list its filaments** can't be judged from the file, so the printer's spools are: the job waits while the printer holds a spool the creator may not use that it could print from.
- **Print anyway** doesn't get around it. It still skips the colour and type check for other users, but for a limited user it never lets the printer choose from a blocked slot.
- **External spool**: a job printing with the AMS off uses the external spool, and that spool is checked like an AMS slot. On a single-nozzle printer, a spool on the holder doesn't hold a job the AMS feeds. On a dual-nozzle printer (H2D, H2C) every loaded external spool is checked, since either one may feed the job. On an H3C or a P3C only the external inputs the job is mapped to are checked, or all of them when it is mapped to none.
- **Filament overrides**: a slot swapped to another filament is judged by the slot it prints from, both when the job is queued and when it starts.

!!! note
    Filament access applies to jobs Bambuddy can link to a user. Jobs without one are not limited: files sent to a virtual printer with its own shared access code, proxy mode, printing straight from a slicer over the network, and API keys created before keys had an owner.

    Don't give a limited group the **printers:control** permission: it lets members relabel an AMS slot or the external spool (for example set a PAHT-CF spool to PLA), and filament access reads the label the slot reports.

## Enabling Authentication

### First-Time Setup

1. Navigate to any page in Bambuddy
2. You'll be redirected to the **Setup Page** if authentication is not configured
3. Choose to **Enable Authentication**
4. Create your admin account:
   - Enter a username
   - Enter a password (minimum 6 characters)
5. Click **Enable Authentication**

The first user is automatically added to the **Administrators** group.

### From Settings (When Already Running)

1. Go to **Settings** → **Users** tab
2. Click **Activate Authentication**
3. You'll be redirected to the Setup Page
4. Complete the setup as described above

## Managing Users

### Creating Users

#### Standard Mode

1. Log in as an administrator
2. Go to **Settings** → **Users** tab
3. Click **Add User**
4. Fill in:
   - Username
   - Password (minimum 6 characters)
   - Confirm Password
   - Groups (select one or more)
5. Click **Create**

#### With Advanced Auth (Email)

When [Advanced Auth via Email](#advanced-auth-via-email) is enabled:

1. Go to **Settings** → **Users** tab
2. Click **Add User**
3. Fill in:
   - Username
   - Email address
   - Groups (select one or more)
4. Click **Create** — the system generates a secure random password and emails it to the user automatically

No one besides the new user sees the password, making this inherently more secure than manually assigning passwords.

### Editing Users

1. Go to **Settings** → **Users**
2. Click the edit icon next to a user
3. Modify username, password, or group assignments
4. Click **Save**

### Deleting Users

1. Go to **Settings** → **Users**
2. Click the delete icon next to a user
3. If the user has created any archives, queue items, or library files, you'll be asked what to do:
   - **Delete user AND their items** - Removes the user and all content they created
   - **Delete user, keep items** - Removes the user but keeps their content (items become "ownerless")
4. Confirm deletion

Note: You cannot delete yourself or the last administrator. Ownerless items require `*_all` permission to modify.

## Managing Groups

### Viewing Groups

1. Go to **Settings** → **Users** → **Groups** tab
2. View all groups with their permission counts

### Creating Custom Groups

1. Go to **Settings** → **Users** → **Groups** tab
2. Click **Add Group** — this opens the full-page group editor
3. Enter group name and description
4. Use the permission grid to select permissions:
   - **Search**: Filter permissions by name using the search bar
   - **Select All / Clear All**: Bulk-select or deselect all permissions
   - **Category checkboxes**: Toggle all permissions in a category at once
   - Each category card shows a count badge (e.g., "5/7") for selected permissions
5. Click **Save**

### Editing Groups

1. Click the edit icon next to a group — this opens the full-page group editor
2. Modify name, description or permissions. The editor shows a summary of the group's [printer access](#printer-access) with a link to change it, and the group's [filament access](#filament-access)
3. Click **Save**

Note: System groups (Administrators, Operators, Viewers) cannot be deleted.

### Adding Users to Groups

1. Go to **Settings** → **Users** → **Groups** tab
2. Click on a group to view details
3. Click **Add User** and select a user
4. Or edit a user and select their groups

## When Bambuddy Doesn't Answer

If Bambuddy, or its database, isn't answering when a page loads, a browser with a saved sign-in shows "Can't reach Bambuddy. Retrying…" instead of the login page. The saved sign-in is kept, and the page appears by itself once Bambuddy answers. Only an answer from Bambuddy goes to the login page: a sign-in that is invalid or expired, or a deactivated account.

## Changing Your Password

Any authenticated user can change their own password:

1. Click the **account icon** (the person) in the sidebar footer, next to logout, and choose **Change Password** (the same menu holds **Connect slicer**, for [personal access codes](#personal-access-codes-for-slicers))
2. Enter your current password
3. Enter your new password
4. Confirm the new password
5. Click **Change Password**

## :material-translate: Choosing Your Language

Every user can choose the language of the interface. No permission is needed, so a user who cannot open Settings can still switch to their own language ([#3623](https://github.com/maziggy/bambuddy/issues/3623)).

1. Click the **account icon** (the person) in the sidebar footer
2. Pick a language in the **Language** list. Each language is shown by its own name

The interface changes at once.

**With authentication off** there is no account menu. Click the **globe icon** in the sidebar footer (on a phone, open the menu first) and pick the language there.

The choice is kept **per browser**:

- It is saved in the browser you made it in. Another browser, another device, or another user in the same browser has their own
- It does not change anything for other users and does not change an install-wide setting
- Clearing the site data of the browser resets it

!!! info "SpoolBuddy display language"
    **Settings → General → SpoolBuddy display language** is the language of the **SpoolBuddy displays**. It needs the `settings:update` permission. It does not set the language of anyone's browser, and a browser that never chose a language still uses the one the browser reports. Changing it in a browser also switches that browser's interface to the same language.

!!! note "Login page"
    There is no language picker on the login page. It uses the language this browser used last, or the one the browser reports.

## Forgot Password

### With Advanced Auth (Email)

If [Advanced Auth via Email](#advanced-auth-via-email) is enabled, users can reset their own password:

1. Click **"Forgot your password?"** on the login page
2. Enter your username or email address
3. A link to set a new password is emailed to you (valid for 1 hour, usable once)
4. Open the link, enter your new password twice, and log in with it

Admins can also trigger a password reset from User Management with a single click — the user is emailed the same link.

### Without Advanced Auth

If email-based auth is not enabled:

1. Contact your Bambuddy administrator
2. They can reset your password in User Management
3. Log in with the temporary password and change it

## Disabling Authentication

If you need to disable authentication:

1. Log in as an administrator
2. Go to **Settings** → **Users** tab
3. Click **Disable Authentication**
4. Confirm the action

**Warning**: Disabling authentication removes access control. All features become accessible without login.

## Advanced Auth via Email

Advanced Authentication adds SMTP-based email integration for streamlined user onboarding and self-service password management. This is an optional feature that can be enabled or disabled independently of basic authentication.

### Setting Up SMTP

1. Go to **Settings** → **Email** tab
2. Configure your SMTP server:
   - **SMTP Host** — Your mail server (e.g., `smtp.gmail.com`)
   - **SMTP Port** — Typically `587` (TLS) or `465` (SSL)
   - **Username** — SMTP login (if authentication is required)
   - **Password** — SMTP password or app-specific password
   - **From Address** — Sender email shown in outgoing messages
   - **External URL** — Your Bambuddy instance URL (used in email links)
3. Enable **Advanced Authentication**
4. Use the **Test Email** button to verify your configuration. It sends with what the form holds, saved or not.

!!! note "Saved password"
    The saved SMTP password is never shown again; leave the field empty to keep it. If you change the host, port or security, enter the password again (without authentication, the saved password is removed instead).

### How It Works

Once enabled:

- **User creation**: Admins enter a username and email address. The system generates a secure random password and emails it directly to the user. No one else sees the password.
- **Admin password reset**: In User Management, admins can click a reset button to email the user a link to set a new password — one click, no manual entry.
- **Self-service reset**: Users can click "Forgot your password?" on the login screen to receive a link to set a new password via email without contacting an admin.
- **Email validation**: The system validates email addresses since email is the sole mechanism for password delivery.
- **Case-insensitive login**: Usernames and email addresses are not case-sensitive when logging in.

### Email Templates

Bambuddy includes customizable notification templates for:

- **Welcome Email** — Sent when a new user account is created. Bambuddy adds the login details (username and password) at the end of the text and in a box above the login button; the template cannot place the password itself
- **Password Reset** — Sent when a password reset is requested (by admin or self-service). Bambuddy adds the reset link at the end of the text and as a button; the template cannot place the link itself
- **User Print Started Email** — Sent when a user's print job begins
- **User Print Completed Email** — Sent when a user's print job finishes successfully
- **User Print Failed Email** — Sent when a user's print job fails
- **User Print Stopped Email** — Sent when a user's print job is cancelled

Templates can be edited in **Settings** → **Notifications** → **Message Templates**.

!!! note "These are distinct from the provider-level Print Completed / Failed / Stopped templates"
    The four `User Print … Email` templates are the per-user emails sent **directly to the user who submitted the print** (SMTP only, requires Advanced Auth and the user's opt-in). The provider-level **Print Completed / Failed / Stopped** templates in **Settings → Notifications → Message Templates** are the broadcast events sent through whatever notification providers the admin has configured (ntfy, Pushover, Telegram, Discord, Email, Webhook, Home Assistant). The " Email" suffix on the user templates is how Bambuddy distinguishes the two paths in the Message Templates list (#1792).

### Per-User Email Notifications

When Advanced Auth is enabled, individual users can opt in to email notifications for their own print jobs. This is separate from the global notification system — it only emails the user who submitted the print.

#### Enabling User Notifications

1. Go to **Settings** → **Notifications** tab
2. Enable **User Notifications**
3. SMTP must be configured (see [Setting Up SMTP](#setting-up-smtp))

#### Managing Your Preferences

1. Click **Notifications** in the sidebar (visible when User Notifications are enabled)
2. Toggle notifications for each event type:
   - **Print Job Starts** — Email when your print begins
   - **Print Job Finishes** — Email when your print completes successfully
   - **Print Errors** — Email when your print fails
   - **Print Job Stops** — Email when your print is cancelled
3. Click **Save**

!!! info "Requires Email Address"
    Users must have an email address on their account to receive notifications. The email address can be set by an administrator in User Management.

!!! tip "Permission Required"
    The `notifications:user_email` permission is required to access the Notifications page. Administrators and Operators have this by default. Viewers do not.

### Enabling/Disabling

Advanced Auth can be toggled on or off at any time without affecting basic authentication or existing user accounts. When disabled, user creation and password resets revert to the standard manual workflow.

---

## LDAP Authentication

Bambuddy supports LDAP/Active Directory authentication, allowing users to log in with their directory credentials. LDAP users coexist with local accounts — the local admin remains as a fallback when the LDAP server is unreachable.

### Setting Up LDAP

1. Go to **Settings** → **Authentication** → **LDAP** tab
2. Configure your LDAP server:
   - **Server URL** — `ldaps://ldap.example.com:636` for LDAPS or `ldap://ldap.example.com:389` for StartTLS
   - **Security** — StartTLS (upgrades plain connection to TLS) or LDAPS (TLS from the start)
   - **Bind DN** — Service account DN for searching users (e.g., `cn=admin,dc=example,dc=com`)
   - **Bind Password** — Service account password
   - **Search Base** — Where to search for users (e.g., `dc=example,dc=com`)
   - **User Search Filter** — LDAP filter to find users. `{username}` is replaced with the login name
     - Active Directory: `(sAMAccountName={username})`
     - OpenLDAP: `(uid={username})`
3. Click **Test Connection** to verify, then **Save**. The test uses what the form holds, so you can try settings before saving them, and it works while LDAP is still disabled. The saved bind password is never shown again; leave the field empty to keep it, but enter it again if you change the server URL or security. If it reports that the server refused StartTLS, the server only offers LDAPS (lldap is one): choose **LDAPS** and use its `ldaps://` URL and port
4. Click **Enable** to activate LDAP authentication

!!! warning "TLS Required"
    Plaintext LDAP is not supported. All connections use either StartTLS or LDAPS to encrypt credentials in transit.

### User Provisioning

There are two ways to create LDAP users in BamBuddy:

- **Auto-provision** (toggle in LDAP settings) — When enabled, a BamBuddy account is automatically created on the user's first successful LDAP login. Group mapping (below) runs at provision time.
- **Manual provision** — Open **Add User** (either from the **Users** page or from **Settings → Authentication**) and switch to the **LDAP** tab. The tab only appears when LDAP is enabled in settings. Type at least 2 characters to search your directory across `sAMAccountName`, `uid`, `mail`, `displayName`, and `cn` — the filter spans both Active Directory and OpenLDAP layouts, so attributes the directory doesn't recognise are silently skipped. Pick a user from the results and click **Provision user** — BamBuddy re-resolves the entry via the service-account bind, creates the account with `auth_source=ldap` and no local password, and applies the same group mapping as the auto-provision path. Users that already exist in BamBuddy are marked **Already provisioned** in the results so you can't accidentally duplicate them.

Other LDAP-user behaviour:

- **Email sync** — The user's email address from LDAP is synced on each login.
- **Auth source** — LDAP users are tagged with `auth_source=ldap` and shown with an "LDAP" badge in user management.

### Group Mapping

LDAP groups can be mapped to BamBuddy groups for automatic role assignment. The mapping is configured as a JSON object in the LDAP settings:

```json
{
  "cn=PrintFarm_Admins,ou=groups,dc=example,dc=com": "Administrators",
  "cn=PrintFarm_Operators,ou=groups,dc=example,dc=com": "Operators",
  "cn=PrintFarm_Viewers,ou=groups,dc=example,dc=com": "Viewers"
}
```

- Keys are LDAP group DNs (case-insensitive matching)
- Values are BamBuddy group names
- Membership is read from the user's `memberOf` attribute (Active Directory, lldap, OpenLDAP with the memberof overlay, 389-DS), from `groupOfNames` / `groupOfUniqueNames` groups that list the user in `member` / `uniqueMember`, and from POSIX groups (`memberUid`)
- Groups are found anywhere in the directory, not only under the **Search Base**, so a Search Base of `ou=people,dc=example,dc=com` still finds groups under `ou=groups,dc=example,dc=com`
- A user's POSIX **primary** group — the one their `gidNumber` points at — counts as full membership, the same as Unix treats it
- Group membership is synced on every login
- [Printer access](#printer-access) follows the mapped groups: map a directory group to a group limited to its printers, and its members see only those. A change in the directory takes effect at the user's next login

!!! tip "No Mapping? No Problem"
    If no group mapping is configured, LDAP users are created without any group. Admins can manually assign groups in BamBuddy afterward.

!!! info "Directories without POSIX groups"
    The POSIX lookups above need your directory to define the `posixGroup` object
    class in its published schema. Some directories do not — lldap is the common
    one: it marks every account it creates as `posixAccount`, but its groups are
    only ever `groupOfNames` / `groupOfUniqueNames`. There is nothing to configure. BamBuddy notes the
    absence in the log and maps groups from `memberOf` and from the groups that
    list the user, which is where those directories keep membership anyway.

!!! info "Why groups are asked as well as `memberOf`"
    Outside Active Directory, `memberOf` can be incomplete. Plain OpenLDAP has
    none unless the memberof overlay is loaded, and the overlay tracks only the
    group class it was set up for and only groups changed after it was loaded.
    So on every directory except Active Directory, BamBuddy also searches for
    `groupOfNames` and `groupOfUniqueNames` entries that list the user. The
    service account (**Bind DN**) needs read access to the groups for this. On
    lldap, a service account in `lldap_strict_readonly` has it; a plain lldap
    user can't read other users either, so LDAP login would not work at all.

### Password Management

LDAP users cannot change their password through BamBuddy — passwords are managed by the LDAP server. The following features are automatically disabled for LDAP users:

- Change Password button (hidden in UI)
- Forgot Password (skipped for LDAP emails)
- Admin Password Reset (blocked with error message)

### Local Admin Fallback

Local accounts always work regardless of LDAP status. If the LDAP server is unreachable, LDAP authentication fails gracefully and falls back to local authentication. This ensures administrators can always access BamBuddy.

!!! info "Same Username"
    If a local user and an LDAP user have the same username, the local account takes priority. LDAP will not override an existing local account.

---

## Two-Factor Authentication (2FA)

Bambuddy supports per-user opt-in two-factor authentication via either **TOTP** (time-based one-time password, compatible with Google Authenticator, Authy, 2FAS, and any standard TOTP app) or **Email OTP** (a 6-digit code delivered to the user's registered email). Each user independently decides whether to enable 2FA and which method to use.

2FA is configured from **Settings → Authentication → Two-Factor Auth**. The tab header shows a green bullet when 2FA is active for your account.

### Enabling TOTP

1. Settings → Authentication → Two-Factor Auth → **Set up TOTP**
2. Scan the displayed QR code with your authenticator app, or paste the secret manually
3. Enter the 6-digit code your app currently shows to confirm
4. Bambuddy displays **10 single-use backup codes** — save them in a password manager or print them. They are shown **only once**
5. On next login, after entering username + password, Bambuddy prompts for the TOTP code

### Enabling Email OTP

1. Settings → Authentication → Two-Factor Auth → **Set up Email OTP**
2. Bambuddy emails a 6-digit setup code to your registered address
3. Enter the code to confirm; email 2FA is now active
4. Requires [Advanced Auth via Email](#advanced-auth-via-email) to be configured (for SMTP delivery)

### Backup Codes

Each enrolled TOTP user receives 10 backup codes. Any backup code can substitute for the TOTP code once — after use it is consumed. Regenerate a fresh set any time from Settings → Two-Factor Auth (invalidates all prior codes).

### Security Properties

- **Brute-force protection** — per-user **and** per-IP rate limits on every verify attempt
- **Replay protection** — a TOTP code cannot be accepted twice within the same 30-second window, on any of: setup, enable, verify, disable, backup-code regenerate
- **Single-use challenge** — the pre-auth token issued between password and 2FA verification is a DB-backed single-use token bound to the browser via an HttpOnly cookie. It cannot be replayed on a different browser or reused after a successful verify
- **Constant-time backup-code check** — all stored hashes are iterated on every attempt so the matching position in the list does not leak through timing
- **Silent-replacement guard** — replacing an active TOTP requires verifying the current code first

### Admin Reset

When a user has lost access to their authenticator, an administrator can remove their 2FA (authenticator app, email codes and backup codes):

1. Go to **Settings** → **Users** and click **Edit** on the user
2. Under **Two-factor authentication**, click **Disable 2FA**
3. Enter **your own** password and click **Confirm**. Administrators who sign in through LDAP or SSO usually have no password and are not asked; if your SSO account was given one, Bambuddy asks for it after the first **Confirm**

The user is signed out everywhere: sessions issued before the reset stop working. They sign in with their password alone and can set 2FA up again. If the user had no 2FA, Bambuddy says so; they are still signed out.

The control is not shown on your own account; use your own 2FA settings there.

---

## Single Sign-On (OIDC / SSO)

Bambuddy integrates with any standards-compliant OpenID Connect provider — **PocketID**, **Authentik**, **Keycloak**, **Google Workspace**, **Azure AD**, etc. The login page renders an SSO button for every enabled provider.

OIDC providers are configured from **Settings → Authentication → SSO / OIDC** (admin only). The tab header shows a green bullet when at least one provider is enabled.

### Adding a Provider

1. Create a client on your identity provider with redirect URI `https://<your-bambuddy>/api/v1/auth/oidc/callback`
2. Settings → Authentication → SSO / OIDC → **Add Provider**
3. Fill in:
    - **Name** — display name shown on the login page
    - **Issuer URL** — must start with `https://` (HTTP is rejected; private/loopback/link-local IPs are rejected to prevent SSRF)
    - **Client ID / Client Secret** — from the IdP. The client secret is encrypted at rest
    - **Scopes** — default `openid email profile` (the `openid` scope is required)
    - **Icon URL** (optional) — public HTTPS URL of a PNG/JPEG/WebP/GIF (≤ 1 MB). Bambuddy fetches it once and serves it from a same-origin proxy, so the strict Content-Security-Policy doesn't block external icon hosts on the login page

4. Toggle **Enabled** — the SSO button appears on the login page immediately

### Configuring a Provider via Environment Variables

Deployments managed by a compose file, Helm chart or GitOps repo have no one to
click through the settings UI. One provider can therefore be defined entirely
from the environment — it is written to the database on startup and re-applied
on every boot.

Set the four required variables; the provider activates only when all four have
a value (empty, or nothing but whitespace, counts as unset). Surrounding
whitespace is trimmed from all four — a secret mounted from a Kubernetes
`stringData` block carries a trailing newline that would otherwise be part of
the value:

```bash
BAMBUDDY_OIDC_NAME=Keycloak
BAMBUDDY_OIDC_ISSUER_URL=https://sso.example.com/realms/main
BAMBUDDY_OIDC_CLIENT_ID=bambuddy
BAMBUDDY_OIDC_CLIENT_SECRET=your-client-secret
```

Everything else is optional and shown here with its default:

| Variable | Default | Notes |
|---|---|---|
| `BAMBUDDY_OIDC_SCOPES` | `openid email profile` | `openid` is required |
| `BAMBUDDY_OIDC_ENABLED` | `true` | Whether the SSO button appears |
| `BAMBUDDY_OIDC_AUTO_CREATE_USERS` | `false` | Create a local account on first sign-in |
| `BAMBUDDY_OIDC_AUTO_LINK_EXISTING` | `false` | See the safety rule below |
| `BAMBUDDY_OIDC_EMAIL_CLAIM` | `email` | Claim to read the address from |
| `BAMBUDDY_OIDC_REQUIRE_EMAIL_VERIFIED` | `true` | Reject unverified addresses |
| `BAMBUDDY_OIDC_ICON_URL` | *(none)* | Same rules as the UI icon field |
| `BAMBUDDY_OIDC_AUTOLOGIN` | `false` | Redirect straight to this provider |
| `BAMBUDDY_OIDC_AUTOLOGIN_REMEMBER` | `false` | Keep autologin sign-ins after the tab or app is closed |
| `BAMBUDDY_OIDC_DEFAULT_GROUP` | *(none)* | Group new users land in — a group **name**, see below |
| `BAMBUDDY_OIDC_GROUP_CLAIM` | `groups` | Claim to read IdP groups from — see [Group Sync](#group-sync) |
| `BAMBUDDY_OIDC_GROUP_MAPPING` | *(none)* | JSON object mapping IdP groups to BamBuddy group **names** |

Booleans accept `true`, `1` or `yes` for on and `false`, `0` or `no` for off
(case-insensitive). Leaving a variable out, or setting it to an empty value,
gives you the default from the table above.

Anything else — `on`, `y`, `enabled` — is **rejected** rather than guessed at:
the whole configuration is skipped, a log line names the variable that could not
be read, and a provider that was already running is left exactly as it was. The
alternative would be `BAMBUDDY_OIDC_REQUIRE_EMAIL_VERIFIED=on` quietly meaning
*off*.

!!! note "`BAMBUDDY_LOCAL_LOGIN` is deliberately more forgiving"
    The recovery flag is read on the login request itself, not at startup, so a
    rejected value there would return an error from the very endpoint the flag
    exists to keep reachable. An unrecognised value simply counts as off.

`BAMBUDDY_OIDC_ISSUER_URL` is held to the same policy as an issuer entered in
the UI: `https://` only, with private, loopback, link-local, cloud-metadata,
numeric-encoded and IPv4-mapped hosts all rejected. An in-cluster address such
as `http://keycloak:8080` is therefore refused — one log line, no SSO button and
no other signal — so use the externally reachable HTTPS issuer even when
Bambuddy and the IdP sit in the same cluster.

#### It is read-only in the UI

The provider appears in **Settings → Authentication → SSO / OIDC** like any
other, marked *(Environment Managed)* with a lock, but without edit, delete or
enable controls. Startup rewrites the row from the environment on every boot, so
a change made here would be reverted at the next restart — the API refuses it
outright instead of accepting a change that cannot last.

Providers you created in the UI are untouched and stay fully editable. Both
kinds work side by side — with one exception, below.

#### The provider is identified by its name

!!! warning "The provider is matched by name — a name clash adopts an existing one"
    On every boot the environment provider is found by its `BAMBUDDY_OIDC_NAME`.
    If a provider you already created in the UI carries that **exact name**,
    startup adopts that row instead of creating a second one: its issuer, client
    ID and secret are overwritten from the environment and it becomes
    environment-managed and read-only. Accounts already linked to it keep their
    link, but the provider is otherwise taken over — and unsetting the variables
    later releases it as a former environment-managed row, not as the provider
    you originally built. Give the environment provider a name that no UI
    provider uses, unless you deliberately intend to repoint that one from the
    environment.

!!! note "Renaming releases the previous provider"
    `BAMBUDDY_OIDC_NAME` is the identity, so changing it does not rename the
    row — it takes over (or creates) the row with the new name and **releases**
    the previous one: disabled, unlocked, editable in the UI again, and no
    longer the autologin target. Nothing is deleted, so accounts linked to the
    old provider keep their link; re-add the old name and it comes back with
    those links intact.

#### Groups, autologin and multiple replicas

!!! note "The default group is named, not numbered"
    With `BAMBUDDY_OIDC_AUTO_CREATE_USERS=true`, accounts created on first
    sign-in land in the group named by `BAMBUDDY_OIDC_DEFAULT_GROUP`; without
    it they get **Viewers**. It matches the group name **exactly**, including
    case — group IDs are handed out per installation, so an ID in a compose file
    would point at a different group on the next deployment.

    A name that matches no group is **refused**: the provider is left exactly as
    it was, the reason is logged, and the app still starts. Silently falling
    back to Viewers would mint under-privileged accounts for as long as the typo
    lives — and because the provider is locked, the UI could not correct it.

    On a **first** boot there is nothing to leave as it was, so nothing is
    created and no SSO button appears until the name matches. Create the group
    first, then set the variable.

    Removing the variable clears the group again on the next boot: the
    environment is the whole truth for this row, so a group it no longer names
    does not linger.

!!! note "Autologin is exclusive"
    Only one provider can be the autologin target. Setting
    `BAMBUDDY_OIDC_AUTOLOGIN=true` therefore clears the autologin flag on every
    other provider on each boot — including one you set in the UI, which will
    not stay set while the environment claims it.

    It runs the other way too, but only until the next boot: turning autologin on
    for another provider in the UI clears it on the environment-managed row as
    well, and the environment does not take it back until the next restart
    re-applies the config. Until then the UI choice wins.

!!! note "Running more than one replica"
    Startup finds the provider by name and inserts it if it is missing. When two
    replicas boot at the same time they can both find nothing and both attempt
    the insert; the unique constraint on the name lets the first win and turns
    the second into a caught error, so no duplicate row is created and nothing
    breaks. The replica that lost the race logs
    `BAMBUDDY_OIDC_* could not be applied: IntegrityError` once — it reads more
    alarming than it is, it is expected on a simultaneous boot, and it needs no
    action.

#### Removing the variables disables, it does not delete

Unset the variables and the provider is switched off, not removed. Accounts
linked to it keep their link, and re-adding the variables brings the provider
back with those links intact — deleting the row would drop them permanently.

It also stops being environment-managed: the lock disappears and the provider
becomes editable in the UI again. A provider the API still refused to touch,
with no configuration left behind it, would be a dead end reachable only through
the database.

!!! warning "Auto-link needs verified email addresses"
    `BAMBUDDY_OIDC_AUTO_LINK_EXISTING=true` binds an OIDC identity to an
    existing local account with the same address. With the default
    `BAMBUDDY_OIDC_EMAIL_CLAIM=email` this is refused unless
    `BAMBUDDY_OIDC_REQUIRE_EMAIL_VERIFIED=true` — an identity provider that
    does not verify addresses would let anyone claim someone else's account.

    A rejected configuration is logged and skipped; the app still starts and
    any previously applied provider is left as it was.

!!! tip "Locked out?"
    `BAMBUDDY_LOCAL_LOGIN=true` re-enables username and password sign-in. See
    [Recovery](#recovery-bambuddy_local_logintrue) below.

### Group Sync

OIDC providers can sync the user's groups from the identity provider into
BamBuddy groups on every login — the same behaviour the LDAP group mapping has
had since the beginning. Two per-provider settings control it:

- **Group Claim** — the JWT claim that carries the user's groups at the IdP.
  Defaults to `groups`. Providers put groups in different claims (Keycloak:
  `groups` as an array after a client mapper; Authentik: `groups` as an array;
  some setups use `roles` or a custom claim), so the claim name is configurable
  like the Email Claim. Namespaced claims such as `app/roles` are accepted
  too, for Auth0. The claim value may be a JSON array or a
  space/comma-separated string — both are accepted. The claim is read from the
  **ID token** only, not from the userinfo endpoint: make sure your IdP puts the
  groups into the ID token (in Keycloak, the group mapper's *Add to ID token*
  switch; elsewhere often a scope such as `groups` that has to be added to
  **Scopes**).
- **Group Mapping** — which IdP group maps to which BamBuddy group. The admin
  picks the pairs; names do not have to match. With no mapping configured the
  feature is off and the provider behaves exactly as before.

```json
{
  "fablab-staff": "Operators",
  "students": "Viewers"
}
```

The provider form builds the mapping as rows, with the BamBuddy side limited to
existing groups, so an unknown group cannot be entered by accident. A row with
only one side filled in, or a second row for an IdP group already mapped above
(compared ignoring case), is flagged and blocks **Save** until you complete or
remove it. A row left completely empty is simply skipped:

![OIDC provider form with Group Claim and Group Mapping rows](../assets/settings-oidc-group-sync.png)

How the sync behaves:

- **Runs on every SSO login**, not just when the account is created.
- **Only the mapped slice is managed.** Groups named in the mapping follow the
  IdP; any other group on the user is a manual assignment and survives logins
  unchanged. Promoting a user into a non-mapped group therefore sticks — the
  same rule the LDAP sync settled on after #1292.
- **Revocation propagates.** Losing the IdP group removes the mapped BamBuddy
  group at the next login.
- **[Printer access](#printer-access) follows the groups.** An IdP group mapped
  to a group limited to its printers limits its members the same way, from
  their next login.
- **Matching is case-insensitive** on the IdP side, and a missing claim simply
  means "no mapped groups" — it never blocks a login that already
  authenticated. Neither does a sync that fails: the error is logged and the
  user keeps the groups they had.
- **The Default Group is not re-applied.** It is assigned once, when the
  account is created; the sync never puts it back, so moving a user out of it
  sticks.

> **Deleting a mapped group:** removing a BamBuddy group does not rewrite any
> provider's mapping. The mapping row is flagged in the form (red border, the
> stale name shown as *(deleted)*) until you pick a replacement or remove the
> row; at sync time a dangling entry is skipped.

> **Renaming a mapped group has the same effect.** Mappings store group
> **names**, so renaming a non-system BamBuddy group turns its mapping row
> into an orphan just like a deletion does — and users who already hold that
> group keep it, because the group is no longer in the set the mapping
> manages. The LDAP group mapping behaves the same way.

Via environment variables, the same two settings are `BAMBUDDY_OIDC_GROUP_CLAIM`
(default `groups`) and `BAMBUDDY_OIDC_GROUP_MAPPING` (a JSON object whose values
are BamBuddy group **names**, not IDs):

```bash
BAMBUDDY_OIDC_GROUP_MAPPING={"fablab-staff":"Operators","students":"Viewers"}
```

Like `BAMBUDDY_OIDC_DEFAULT_GROUP`, a mapping value that matches no group is
**refused** — the whole provider configuration is skipped, the reason is
logged, and the app still starts. Invalid JSON, a value that is not a group
name (such as `null` or a number), and two IdP groups that differ only by case
are rejected the same way, with the reason in the log.
Removing the variable clears the mapping on the next boot.

### Provider Icons

If an **Icon URL** is configured, Bambuddy fetches the image server-side at save time and caches the bytes in the database. The SSO button on the login page then loads the icon from a same-origin proxy at `/api/v1/auth/oidc/providers/{id}/icon` — never from the IdP's host directly.

Why proxy: the SPA's `img-src` Content-Security-Policy is intentionally strict (`'self' data: blob:`), so hot-linking arbitrary IdP icon hosts would be blocked. The proxy keeps the CSP locked down while still letting admins point at any public icon URL, and as a side effect keeps anonymous users' IP addresses out of the IdP's access logs on every login page render.

Each provider card in **Settings → Authentication → SSO / OIDC** has two icon-related buttons (visible only when relevant):

- **Refresh icon** (🔄) — re-fetches from the stored URL. Use after the IdP has updated its icon, or to retry after a transient fetch failure.
- **Remove icon** (🚫) — removes the icon entirely. Clears both the URL and the cached bytes; the provider stays enabled and renders the default Shield fallback on the login page. To re-add an icon, edit the provider and enter the URL again.

Neither button is offered for an environment-managed provider: its icon comes from `BAMBUDDY_OIDC_ICON_URL` and is re-applied on every boot, so the API refuses both calls. Change the variable instead.

#### What's allowed

| Constraint | Detail |
|---|---|
| Scheme | `https://` only — HTTP and other schemes are rejected |
| Format | PNG, JPEG, WebP, GIF (SVG is not supported) |
| Size | 1 MB hard cap — streamed and aborted early past the limit |
| Redirects | Not followed — the URL must respond with the image directly |
| Host | Public internet only — private/RFC-1918, loopback, link-local, cloud-metadata, multicast and numeric-encoded IPs are rejected as SSRF risks |

A failed fetch surfaces as a precise error in the admin UI (e.g. *"Icon URL returned HTTP 404"*, *"Icon URL response is missing a Content-Type header"*) and the provider save is rolled back — there is no half-configured state.

### Account Linking & Auto-Provisioning

Two independent toggles per provider:

| Toggle | Default | Effect |
|--------|:-------:|--------|
| **Auto-create users** | Off | On first successful SSO login, create a new BamBuddy account for the verified email. Off → unknown emails are rejected |
| **Auto-link existing accounts** | Off | On first successful SSO login where the verified email matches an existing local user, link the two accounts. Off → admins must pre-link manually to prevent silent takeover by an attacker-controlled IdP |
| **Email Claim** | `email` | JWT claim used as the user's email identity. Set to `preferred_username` or `upn` for Azure Entra ID. Custom claims bypass the `email_verified` check entirely |
| **Require Email Verified** | On | Only accept the email claim if the provider marks it as verified (`email_verified: true`). Disable only when the provider never sends this flag (e.g. Azure Entra ID) or when using a custom Email Claim |
| **Group Claim** | `groups` | JWT claim that carries the user's IdP groups — see [Group Sync](#group-sync) |
| **Group Mapping** | *(empty)* | IdP group → BamBuddy group pairs; empty disables group sync |

Auto-link is gated by an additional check: if the target user already has any OIDC link, a second IdP cannot auto-link to the same account.

> **Security constraint:** Auto-link requires both **Require Email Verified** to be on and **Email Claim** set to `email`. Using a custom claim (e.g. `preferred_username`) or disabling the verified-flag check automatically blocks auto-linking — this is enforced at the UI and database level. The reasoning: auto-linking based on an unverified or non-standard claim could allow an attacker-controlled IdP to silently take over a local account.

### Autologin & disabling local login

Two related options for operators who run their own OIDC SSO and want exactly one auth path. Both live under **Settings → Authentication → SSO / OIDC** (admin only).

#### Disable local username/password login

The **Disable local username/password login** toggle (above the provider list) hides the credentials form on the login page and rejects `POST /auth/login` for local accounts. LDAP keeps its own `ldap_enabled` switch and is **not** affected — a delegated directory has its own policy and lockouts and is closer to SSO than to local credentials.

When the toggle is on:

- `POST /auth/login` rejects username + password with HTTP 401 — the response wording is identical to wrong-password so credential-stuffing tools cannot distinguish "local disabled" from "wrong password" across an install fleet
- `POST /auth/forgot-password` rejects with HTTP 403 — the reset link wouldn't grant access anyway
- The login page hides the credentials form, the **Keep me signed in on this device** checkbox, and the Forgot Password link, leaving only the OIDC provider buttons

**Safety refusals.** Saving the toggle is refused with HTTP 400 in two cases:

| Condition | Reason |
|---|---|
| No OIDC provider is enabled | Nobody could authenticate |
| The calling admin has no OIDC link | You would lock yourself out |

#### Autologin

The **Autologin** toggle on each provider (in the provider edit form) redirects unauthenticated visitors directly to that provider's authorize URL on mount — no manual click on the provider button. At most one provider can carry this flag at a time; turning it on for one provider clears it on every other.

The login page never gets stuck on a dead IdP:

1. The authorize-URL fetch is raced against a 5-second timeout
2. On timeout or fetch error the redirect is aborted, the page renders normally, and a sticky amber banner explains *"Automatic SSO sign-in failed. Pick a provider below to continue."*
3. `https://<your-bambuddy>/login?fallback=local` always skips the autologin redirect — bookmark this if you want the option to land on the normal login page

If the provider returns an error or Bambuddy cannot finish the sign-in after the provider redirects you back, the login page shows the error. Select the provider button when you are ready to try again.

Disabling a provider also clears its autologin effect even if the flag stays set on the row.

An autologin sign-in skips the login form, so there is no **Keep me signed in on this device** checkbox to tick: by default the sign-in lasts until the tab or app is closed, and the next visit goes through the provider again. Turn on **Keep autologin sign-ins** below the Autologin toggle (`BAMBUDDY_OIDC_AUTOLOGIN_REMEMBER=true` for the env-managed provider) to keep it like a ticked **Keep me signed in on this device**, until the [Session Policy](#session-policy) lifetime ends. This is what a phone home-screen app needs to stay signed in. Leave it off where people share a computer.

#### Recovery: `BAMBUDDY_LOCAL_LOGIN=true`

If your SSO provider becomes unreachable while local login is disabled, set the env var on the server and restart Bambuddy:

```sh
BAMBUDDY_LOCAL_LOGIN=true
```

Accepted truthy values: `true`, `1`, `yes` (case-insensitive). The env var:

- Bypasses the gate on `/auth/login` so username + password is accepted again
- Bypasses the gate on `/auth/forgot-password`
- Flips the reported `local_login_enabled` on `/auth/advanced-auth/status` back to `true` so the login page shows the credentials form (matching what the route will actually accept)

Combined with `/login?fallback=local`, this is the documented "SSO is broken, let me back in" path — no DB editing required. The env var lives in `.env.example`. Unset it and restart once the IdP is healthy again.

### Security Properties

- **PKCE (S256)** on every authorization request — safe for public clients without a secret
- **`email_verified` enforcement** — the IdP must explicitly mark the email as verified; unverified claims are ignored
- **Issuer / `aud` / `nonce` validation** on every callback — replayed or cross-client ID tokens are rejected
- **State single-use** — the OIDC `state` is a DB-backed single-use token that is atomically consumed on callback
- **Discovery-document SSRF hardening** — every URL pulled from the provider's `/.well-known/openid-configuration` (authorization_endpoint, token_endpoint, jwks_uri) is validated for scheme (http(s) only) **and** for private/loopback/link-local host IPs, so a compromised IdP cannot redirect the server's outbound calls at `169.254.169.254`, RFC1918, or loopback
- **`/oidc/authorize` rate-limited** per-IP to prevent discovery-document request amplification
- **OIDC users blocked from local password change / reset** — credentials live at the IdP, not in BamBuddy

## Email Claim

Defines which JWT claim from the provider's ID token is used as the user's email identity. Default is `email` (works with most providers). For **Azure Entra ID**, set this to `preferred_username` or `upn` — Entra ID always populates these with the user's UPN (e.g. `user@contoso.com`) but does not send an `email_verified` flag.

Only use claim names you fully trust. Custom claims bypass the `email_verified` check entirely (see below).

---

## Require Email Verified

When enabled (default), BamBuddy only accepts the email claim if the provider explicitly marks it as verified (`email_verified: true` in the ID token). This prevents unverified addresses from being used as identity anchors.

Disable this only when:

- The provider never sends `email_verified` (e.g. Azure Entra ID), **or**
- You are using a custom **Email Claim** (e.g. `preferred_username`) — in that case the verified-flag check is skipped automatically regardless of this setting.

> **Note:** If **Auto-link existing accounts** is enabled, `Require Email Verified` must be on and **Email Claim** must be `email`. This is enforced at the UI and database level to prevent account takeover.

### Trailing-Slash Tolerance

Both the admin-supplied issuer URL and the `issuer` claim returned by the discovery document are normalised (trailing slashes stripped) before the PyJWT `iss` check, so a provider that disagrees with itself by one byte (e.g. stores `https://idp/` but returns `https://idp` in the discovery doc) still works.

---

## MFA At-Rest Encryption

Bambuddy can encrypt sensitive secrets — TOTP authenticator keys and OIDC client secrets — in the database using symmetric [Fernet](https://cryptography.io/en/latest/fernet/) encryption (AES-128-CBC + HMAC-SHA256). Encryption is transparent: existing plaintext rows keep working even after a key is introduced, and users never have to re-enroll unless they choose to migrate legacy rows.

### Where to find it

**Settings → Authentication → Security**

The **MFA Encryption Status** card is at the top of this sub-tab and refreshes automatically every 30 seconds.

### Status overview

| Colour | Meaning |
|--------|---------|
| 🟢 **Green** | Encryption is active and all secrets are encrypted. No action required. |
| 🟠 **Orange** | Encryption is active with an **auto-generated** key. Back up the key file or set `MFA_ENCRYPTION_KEY` explicitly. |
| 🟡 **Yellow** | Encryption is active but **legacy plaintext rows** still exist. Re-save the OIDC provider or re-enroll the user's authenticator to migrate them. |
| 🔴 **Red** | Encrypted records exist but the key is **no longer available**. Recovery required. |
| ⚪ **Grey** | Encryption is not configured and no encrypted rows exist yet. Secrets are stored in plaintext. |

!!! info "Orange + Yellow together"
    Both can appear at the same time — auto-generated key active **and** legacy plaintext rows still present.

Below the banner the card shows row counts for **Encrypted rows** and **Legacy plaintext rows**, broken down by OIDC providers and TOTP secrets.

### What the user sees

The card is read-only:

1. A coloured banner with the current state (see table above).
2. A 2-column row-count grid: encrypted vs. legacy plaintext, for OIDC and TOTP.

Configuration is done via environment variable or the filesystem — there are no buttons on the card.

### How encryption works

On startup the key is resolved in this order:

1. **`MFA_ENCRYPTION_KEY` env var** — URL-safe base64, decoding to exactly 32 bytes (Fernet format).
2. **`DATA_DIR/.mfa_encryption_key`** — read if present and valid. A corrupted file is **not** overwritten — Bambuddy refuses to destroy already-encrypted rows.
3. **Auto-generate** — if neither exists, a new Fernet key is written to `DATA_DIR/.mfa_encryption_key` with permissions `0600`. Status turns **orange**.
4. **Plaintext fallback** — if the filesystem is read-only or the file is unreadable, secrets remain in plaintext. Status: **grey** (clean) or **red** (encrypted rows exist but key is gone).

#### Generating a key manually

```bash
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

Add to `.env`:

```env
MFA_ENCRYPTION_KEY=<your-generated-key>
```

Restart Bambuddy. The card turns green once all secrets have been re-saved or re-enrolled.

!!! tip "Production deployments"
    Setting `MFA_ENCRYPTION_KEY` explicitly is recommended — it separates the key from the backup data.

#### Migrating legacy plaintext rows

- **OIDC provider** — open the provider, re-enter the client secret, save.
- **TOTP user** — disable and re-enroll the authenticator app.

### Backups

Local backup ZIPs (**Settings → Backup**) automatically include `DATA_DIR/.mfa_encryption_key` so each ZIP is self-contained.

!!! warning "Treat backup ZIPs as sensitive"
    Anyone with the ZIP can decrypt the OIDC client secrets and TOTP secrets stored inside.

### Recovery: broken decryption (red status)

Red appears when encrypted rows exist but the current key can no longer decrypt them (key file deleted, replaced, or `MFA_ENCRYPTION_KEY` changed).

**To recover:**

1. Restore the original key — either the `.mfa_encryption_key` file or the previous `MFA_ENCRYPTION_KEY` value.
2. Restart Bambuddy.
3. The card returns to green (or orange/yellow if legacy rows remain).

!!! warning "Key rotation is not supported"
    If the original key is lost, affected users must re-enroll their authenticators and OIDC client secrets must be re-entered manually.

---

## Security Details

### Password Storage

Passwords are never stored in plain text. Bambuddy uses PBKDF2-SHA256 hashing with a secure salt for password storage.

### Token Authentication

- Bambuddy uses JWT (JSON Web Tokens) for authentication
- Tokens expire after the configured **Session Policy** lifetime — default **24 hours**, configurable up to **30 days** (see [Session Policy](#session-policy) below)
- Tokens are stored in the browser's localStorage
- Each API request includes the token for validation

### Session Policy

Administrators can extend the default 24-hour session lifetime under **Settings → Users → Session Policy**. This is the right knob if Bambuddy is exposed as a PWA on your phone, on a kiosk you trust, or behind a VPN where the every-24-hour re-login is more friction than security.

**Choices:**

- **24 hours** *(default)* — Bambuddy's audit baseline. Recommended for any deployment reachable from a network you don't fully control.
- **7 days** — Reasonable for home-lab LAN setups behind a router/firewall.
- **30 days** — The hard ceiling. Recommended only for trusted single-user deployments (e.g. local Docker, Tailscale-only access).
- **Custom** — Any whole number of hours from 1 to 720.

**Important behaviour:**

- The setting applies to **new logins only**. Already-issued tokens keep their original expiry — lowering the value does not retroactively log existing users out, and raising it does not retroactively extend them. That includes your own session: after changing the value, the card says so. Sign out and back in to use the new lifetime now.
- Only an administrator can change it.
- The **Keep me signed in on this device** checkbox on the login screen (called "Remember Me" before 1.4.2) only controls whether the token persists across browser restarts (localStorage vs sessionStorage). The Session Policy controls how long the token itself remains valid.
- API keys, camera-stream tokens, media tokens, WebSocket tokens, and slicer-download tokens have their own independent lifetimes and are **not** affected by this setting.

!!! warning "Security tradeoff"
    Longer sessions mean a stolen token has a longer blast radius. The 24-hour default exists for that reason. Bumping to 7 or 30 days is a per-deployment call — make it only on environments you trust.

### Best Practices

1. **Use Strong Passwords**: Choose passwords with at least 8 characters, mixing letters, numbers, and symbols
2. **Limit Admin Access**: Only add users to Administrators group when necessary
3. **Create Custom Groups**: Define groups matching your team's needs
4. **Use Least Privilege**: Give users only the permissions they need
5. **Regular Password Changes**: Consider changing passwords periodically
6. **Logout on Shared Devices**: Always log out when using shared computers

## User Activity Tracking

When authentication is enabled, Bambuddy tracks who performs key actions:

### What's Tracked

| Activity | Where It Shows |
|----------|----------------|
| **Archive uploads** | Archive cards show "Uploaded by {username}" |
| **Library file uploads** | File cards show "Uploaded by {username}" |
| **Queue additions** | Queue items show who added the print job |
| **Print starts** | Printer cards show "Started by {username}" during active prints |

### How It Works

- User tracking is automatic when logged in
- Information displays on cards and list items
- When auth is disabled, tracking fields are hidden
- Historical data is preserved even if the user is later deleted

### Privacy Note

User activity tracking helps teams understand who is using the system. If you prefer anonymous operation, simply disable authentication.

---

## Backup & Restore

User accounts and groups are included in backups:

- Enable **Include Users** and **Include Groups** options when creating a backup
- Passwords are NOT included in backups for security
- When restoring users, temporary passwords are generated
- Administrators must share these temporary passwords with users
- Users should change their passwords after restoration
- Group assignments are preserved during restore

## Troubleshooting

### Forgot Admin Password

If you forget your admin password and cannot log in:

1. Stop the Bambuddy service
2. Access the database directly
3. Delete the users table entries
4. Restart Bambuddy
5. Re-run the setup process

### Session Expired

If you see "Session expired" or get redirected to login:

- Your JWT token has expired
- The default token lifetime is **24 hours**; an administrator can extend it under **Settings → Users → Session Policy** up to 30 days (see [Session Policy](#session-policy))
- Simply log in again to continue

### Cannot Access a Feature

If a button or feature is disabled:

- Hover over it to see what permission is required
- Ask an administrator to add you to a group with that permission
- Or create a custom group with the needed permissions

### Cannot Access Settings

If you cannot access the Settings page:

- You need `settings:read` permission
- Ask an administrator to add you to a group with settings access
- Operators group has settings access by default
