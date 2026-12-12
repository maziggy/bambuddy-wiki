---
title: Connected Apps
description: Let external applications sign people in with their Bambuddy account ("Sign in with Bambuddy")
keywords:
  - connected apps
  - sign in with bambuddy
  - single sign-on
  - sso
  - oauth
  - pkce
  - client id
  - client secret
  - integration
  - mobile app
  - native app
  - access token
---

# Connected Apps

A connected app is an external application that lets people sign in with their Bambuddy account instead of a separate password. When the app is opened from Bambuddy's sidebar, sign-in happens without the user doing anything.

There are two kinds of app:

| Kind | Examples | Has a secret | What it gets at sign-in |
|---|---|---|---|
| **Server app** | Bambuddy Orders, an MCP server, any web app with its own backend | Yes | The user's name, email address, groups and permissions. A Bambuddy session too, only if an admin allows it to **act as the user**. |
| **Mobile or desktop app** | The Bambuddy Android app, a desktop tool | No (an installed app can't keep one) | The user's name, email address, groups and permissions, and a Bambuddy session, so it can use Bambuddy as that user. |

No app ever receives the user's password. A server app that is not allowed to act as the user does not receive their Bambuddy session either: it decides from the name, groups and permissions what the person may do in the app.

!!! note "Requires authentication"
    Connected apps only work while Bambuddy authentication is enabled. With authentication off there are no accounts to sign in with, so apps must use their own login.

---

## :material-link-variant: Adding an App

Only an administrator can add, change or remove connected apps: an app's callback URL decides where people's sign-ins are sent.

1. Go to **Settings** > **API Keys** > **Connected Apps**.
2. Enter a name and the app's **callback URL**. The app's documentation gives this URL; it must match exactly, including the port and path.
3. Choose the **Type**: **Server app** or **Mobile or desktop app**.
4. For a server app that should call Bambuddy as the person who signed in, tick **May act as the user** (see [Apps that act as the user](#apps-that-act-as-the-user)).
5. Click **Add app**.
6. Copy the **client ID** and, for a server app, the **client secret** into the app's settings. A mobile or desktop app has no secret.

A server app's callback URL is an `http://` or `https://` address. A mobile or desktop app's callback uses the app's own scheme, such as `bambuddy://oauth` or `com.example.app:/callback`. Web addresses and schemes the browser opens itself (`javascript:`, `data:`, `file:`, `blob:`, `intent:`, `about:` and the like) are refused, as are uppercase schemes, spaces, backslashes and `#` fragments.

!!! warning "The secret is shown once"
    The client secret is displayed only right after adding the app (or creating a new secret). If it is lost, click **New secret** and paste the new one into the app. The old secret stops working immediately.

To show the app in Bambuddy's sidebar, add it as an [external link](external-links.md).

### What users see

The first time someone signs in to a server app, Bambuddy asks them once:

> *Order Desk wants to sign you in. Signed in to Bambuddy as martin.*

They choose **Allow** or **Cancel**. After that, sign-in is automatic. If someone isn't logged in to Bambuddy yet, they see Bambuddy's normal login page first, including two-factor authentication, OIDC and LDAP if configured.

An app that gets a Bambuddy session says so on that screen:

> *Assistant will be able to act as martin: it gets a Bambuddy session and can do everything you can, until that session ends.*

A mobile or desktop app asks **every time**, with one more line:

> *If you did not just start signing in from this app, choose Cancel.*

Any app on a phone can register the same callback scheme as another app and start a sign-in that rides on the browser's Bambuddy login. The click on **Allow** is what stops that, so it is never skipped.

### Apps that act as the user

A server app with **May act as the user** receives a Bambuddy session for the person who signs in, as a mobile or desktop app does. It can then call Bambuddy's API with that person's own permissions instead of a shared [API key](api-keys.md). This suits, for example, an MCP server that lets an AI assistant use Bambuddy: the person signs in at Bambuddy's own login page, and the assistant can do what that person may do, nothing more.

That includes everything that person may do as an admin: an app an admin signs in to can, for example, add users or change settings, and what it creates or changes stays after its access ends. The form that adds an app says so. What an app can't do with its session is create anything that would outlive it: no API key, no long-lived camera token, and no sign-in to another connected app.

It is off for every app unless an admin turns it on. Turning it on asks everyone for permission again, since they agreed only to share who they are. Turning it off ends the sessions the app was given.

### How long an app's session lasts

A session handed to an app follows the rules of the Bambuddy login it came from:

- It lasts at most as long as the [Session Policy](authentication.md#session-policy) under **Settings** > **Users** allows (24 hours by default), and never longer than the browser login that approved it. Approving from a login that is 20 hours old gives the app about 4 hours.
- It ends when the user changes or resets their password, or is disabled, like any other login.
- It ends when the app is disabled or deleted, or a server app loses **May act as the user**. Enabling the app again does not bring it back. Live updates the app has open (its WebSocket) close at the same moment.

There is no refresh: when the session ends, the app sends the person through sign-in again. If their browser is still logged in to Bambuddy, that is one click on **Allow** for a mobile or desktop app, and automatic for a server app they already allowed.

### Your own connected apps

Every user sees the apps they let in under **Account** > **Connected apps** in the account menu: each server app they allowed, and each app that currently holds a Bambuddy session for them. For each app the page shows:

- its type (server app, or mobile or desktop app) and whether an admin has disabled it,
- what it may do: **Can act as you** (it has a Bambuddy session and can do everything you can) or **Knows who you are** (username, email address, groups and permissions),
- when they allowed it (a mobile or desktop app shows **Asks you at every sign-in** instead), the last sign-in, and until when its session lasts.

**Revoke** takes back what the user allowed the app, at once and only for them:

- the sessions the app holds for them end,
- sign-ins they approved that the app has not finished yet are dropped,
- the next sign-in asks for their permission again.

An app that only knows who they are never had a Bambuddy session; if it keeps them signed in to itself, they sign out there too. Other users keep their access. The page lists only the user's own apps; admins manage the apps themselves, below.

### Managing apps

| Action | Effect |
|---|---|
| **Disable** | Nobody can sign in through the app until it is enabled again. Sessions the app was given end. |
| **May act as the user** (server apps) | On: the app also gets a Bambuddy session at sign-in, and everyone is asked again. Off: the sessions it was given end. |
| **New secret** (server apps) | Replaces the secret. The app stops working until it has the new one. |
| **Delete** | Removes the app and everyone's consent, and ends the sessions it was given. Adding it again asks everyone again. |

Removing a user's account or disabling it also stops their sign-in to every app, and ends the sessions apps hold for them.

### The Bambuddy mobile app

The Bambuddy Android app is listed as a built-in mobile app (client ID `bambuddy-mobile`, callback `bambuddy://oauth`), so nobody has to type its client ID. It is **disabled** until an admin enables it. It can be enabled and disabled, but not renamed, changed or deleted. While it is enabled, the app can offer **Sign in in browser**, which also works for people who sign in to Bambuddy with OIDC or LDAP and have no password to type into the app.

---

## :material-code-braces: For App Developers

Bambuddy implements the OAuth 2.0 authorization-code flow with PKCE (RFC 7636), with native apps as in RFC 8252. The result of a sign-in is the user's identity. A mobile or desktop app, and a server app allowed to act as the user, also receive an access token: a Bambuddy login token for that user. Other server apps keep their own session and call Bambuddy's API with an [API key](api-keys.md).

### 1. Check that sign-in is available

`GET /api/v1/auth/status` returns `auth_enabled`. If it is `false`, don't start the flow; use your own login.

A mobile or desktop app can ask, without signing in, whether it may sign in at all:

```http
GET {bambuddy}/api/v1/connect/clients/{client_id}
```

```json
{ "client_id": "bambuddy-mobile", "name": "Bambuddy mobile app", "enabled": true }
```

`enabled` is `false` while the app or Bambuddy authentication is off: don't offer the sign-in button then. Unknown client IDs and server apps answer `404`.

### 2. Send the browser to Bambuddy

```
GET {bambuddy}/connect/authorize
    ?client_id=bba_...
    &redirect_uri={your registered callback URL}
    &state={random value you check on return}
    &code_challenge={base64url(SHA-256(code_verifier)), no padding}
    &code_challenge_method=S256
```

Only `S256` is accepted. `redirect_uri` must be exactly the registered URL. A mobile or desktop app opens this page in the system browser (a Custom Tab on Android), not in a WebView.

### 3. Handle the callback

Bambuddy sends the browser to your callback URL with either:

- `?code=...&state=...` on success, or
- `?error=access_denied&state=...` if the user clicked Cancel.

Check that `state` matches what you sent. If the request itself was invalid (unknown app, disabled app, wrong callback URL), Bambuddy shows an error page and does **not** redirect.

### 4. Exchange the code

A server app does this from its server, with its secret. A mobile or desktop app sends no `client_secret` at all; one that sends a secret is refused.

```http
POST {bambuddy}/api/v1/connect/token
Content-Type: application/json

{
  "grant_type": "authorization_code",
  "code": "...",
  "redirect_uri": "{your registered callback URL}",
  "client_id": "bba_...",
  "client_secret": "bbs_...",
  "code_verifier": "..."
}
```

Response:

```json
{
  "user": {
    "id": 7,
    "username": "martin",
    "email": "martin@example.com",
    "is_admin": false,
    "groups": ["Operators"],
    "permissions": ["queue:create", "queue:read_all", "..."]
  },
  "issued_at": "2026-09-26T10:00:00Z"
}
```

For a mobile or desktop app, or a server app allowed to act as the user, the response also has:

```json
{
  "access_token": "eyJ...",
  "token_type": "bearer",
  "expires_in": 86399,
  "expires_at": "2026-09-27T10:00:00Z"
}
```

Send it as `Authorization: Bearer {access_token}` on Bambuddy's API, as the web UI does. It carries the `auth_time` of the browser login that approved it and expires no later than that login (see [How long an app's session lasts](#how-long-an-apps-session-lasts)); there is no refresh token. `POST /api/v1/auth/logout` with it ends it. Other server apps get exactly the response above, without these fields.

Errors:

| Status | `detail` | Meaning |
|---|---|---|
| 401 | `{"error": "invalid_client"}` | Unknown client ID, wrong or missing secret (server app), a secret sent by a mobile or desktop app, or app disabled |
| 400 | `{"error": "invalid_grant"}` | Code unknown, expired, already used, issued to another app, callback URL or verifier mismatch, the user was disabled, or the browser login that approved it has ended |
| 400 | `{"error": "auth_disabled"}` | Bambuddy authentication is off |
| 429 | | Too many failed exchanges; wait and retry |

### Rules a code follows

- Valid for **60 seconds**, usable **once**. A failed exchange spends it.
- Bound to the app it was issued to, its registered callback URL and the PKCE challenge.
- For a server app, redeemable only with its client secret, which never leaves the app's server. A mobile or desktop app has no secret; PKCE and the user's click on **Allow** protect its codes.
- Bambuddy stores only a hash of the code and of the secret.

---

## :material-help-circle: Troubleshooting

**"Can't sign you in": this sign-in request isn't valid**
:   The app is not registered, is disabled, or sent a callback URL that differs from its registration. Compare the URL character by character, including `http`/`https`, the port and any trailing `/`.

**The app says the exchange failed with `invalid_client`**
:   The secret in the app is wrong or was replaced. Create a new secret and paste it into the app. For a mobile or desktop app, check that it sends no secret and that the app is enabled.

**A mobile or desktop app's callback URL is refused**
:   It must use the app's own scheme in lowercase, such as `myapp://oauth`. `http(s)://` addresses belong to server apps, and schemes the browser opens itself (`javascript:`, `data:`, `file:` and the like) are never accepted.

**The app's Bambuddy session ends sooner than expected**
:   It never outlasts the browser login that approved it. Sign in to Bambuddy again in the browser, then sign in to the app again. An admin can make logins last longer with the [Session Policy](authentication.md#session-policy).

**Sign-in inside Bambuddy's sidebar shows the login page every time**
:   Bambuddy's login lasts for the browser tab. Tick **Remember Me** at login to keep it across tabs.
