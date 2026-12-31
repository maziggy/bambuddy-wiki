---
title: Connecting shops
description: Connect a Shopify store or a WooCommerce shop, or import Etsy orders from Etsy's Order Items file, in Bambuddy Orders
---

# Connecting shops

Orders takes in orders from any number of Shopify stores, WooCommerce shops and Etsy shops at the same time (Etsy shops by file), up to the number your plan includes (Starter 2, Pro 10, all kinds together). **Settings → Shops** shows how many are connected out of how many.

A disconnected shop keeps its orders and history and frees its place. Connecting a shop beyond your plan is refused with a message saying so; shops already connected are never cut off.

![Settings: a Shopify store and an Etsy shop connected](../assets/orders-settings-shops.png){ .screenshot }

---

## Shopify

Shopify no longer lets you create a "custom app" in the store admin (since 1 January 2026). You create one in Shopify's **Dev Dashboard** instead, and Orders talks to Shopify with that app's client ID and secret. The secret stays on your server.

1. Open [dev.shopify.com/dashboard](https://dev.shopify.com/dashboard) and sign in **with the account that owns your store**.
2. **Apps** → **Create app** → **Start from Dev Dashboard**, name it for example "Bambuddy Orders", **Create**.
3. Open the app's **Versions** page and fill it in:
    - **App URL**: leave the default.
    - **Webhooks API version**: the newest.
    - **Scopes** (Admin API):
        - `read_products`
        - `read_orders`
        - `read_merchant_managed_fulfillment_orders`
        - `write_merchant_managed_fulfillment_orders`

    Then **Release**.
4. On the app's overview, **Install app** (Installs card) → pick **your store** → **Install**.
5. Open the app's **Settings** and copy the **Client ID** and **Client secret**.
6. In Orders, go to **Settings → Shops**, press **Add a Shopify store**, enter your `…myshopify.com` address, the client ID and the secret, and press **Connect**. It should say "Connected to" and your shop's name.

A second store is added the same way, with its own Dev Dashboard app.

!!! warning "Same Shopify organisation"
    Shopify only hands out a token when the app and the store belong to the same Shopify organisation. If connecting fails with an error about the client or the grant, the store probably sits in another organisation, which is common when an agency or partner account created it. Create the app with the account that owns the store.

Orders reads products and paid orders (and pickup orders the buyer pays for at the counter), and marks orders fulfilled when you ship them or the buyer collects them. New orders arrive within about a minute.

## WooCommerce

Orders talks to your WooCommerce shop directly, with a REST API key you make in your own shop. The key stays on your server; nothing goes through Bambuddy's servers.

1. In WordPress, open **WooCommerce → Settings → Advanced → REST API** and press **Add key**.
2. Give it a description, for example "Bambuddy Orders", pick a user who may manage WooCommerce (an administrator or shop manager), and set **Permissions** to **Read/Write**. Orders needs write access to mark orders completed.
3. Press **Generate API key**. Copy the **consumer key** (starts with `ck_`) and the **consumer secret** (starts with `cs_`). WooCommerce shows the secret only this once.
4. In Orders, go to **Settings → Shops**, press **Add a WooCommerce shop**, enter your shop's address (for example `https://shop.example.com`), the consumer key and the secret, and press **Connect**. It should say "Connected to" and your site's name.

The shop must be reachable over **https://**. Over plain http, WooCommerce only takes the key with every request signed, and the key would cross the network readable.

**What is taken in.** Orders with the status **Processing**, which is WooCommerce's "paid, to be shipped". An order **On hold** (for example a bank transfer not received yet) comes in once you mark it paid, which makes it Processing. The first check looks back 14 days. Simple and variable products become products on **Products**, each variation a variant. What a buyer typed in through a product add-on plugin (an engraving, say) comes in as personalisation; the variation they chose (colour, size) is the variant, not personalisation. The buyer's name and address are never stored: only the country.

New orders arrive within about 2 minutes, products within 15. **Check now** asks at once.

**Cancelled, refunded or deleted.** An order set to Cancelled, Refunded or Failed in WooCommerce, moved to the bin or deleted, is cancelled in Orders as for Shopify: print jobs not started yet leave Bambuddy's queue, an order already printing waits in **To do**. An order you set to Completed in WooCommerce yourself is closed as shipped. A part refund of items counts as fewer items: Orders prints what is left. An order cancelled in WooCommerce and later set back to Processing stays cancelled in Orders. WooCommerce's own "Backordered" line on an item is not taken for personalisation.

**Shipping.** **Ship** sets the order to **Completed** in WooCommerce. WooCommerce has no tracking numbers of its own, so the carrier and tracking number go on the order as a note. With **Email each buyer the carrier and tracking number** on, the buyer sees the note and gets an email about it; off, the note is private. WooCommerce also sends its own "Completed order" email, whenever that email is switched on under **WooCommerce → Settings → Emails**; Orders can't stop it for one order.

!!! tip "If connecting fails"
    - **"didn't accept the consumer key"**: check the key, and that it wasn't revoked. Orders also tries the key as part of the address, for servers that drop the login header before WordPress sees it.
    - **"refused the request (HTTP 403)"** or **"answered with a web page"**: a security plugin, a firewall or Cloudflare blocks WooCommerce's API. Let `/wp-json/wc/` through, or allow your Orders server's address.
    - **"sends the API elsewhere"**: use the address WordPress shows under **Settings → General → Site Address**, with or without `www.` exactly as there.
    - **"can only read"**: the key was made with Read permission. Edit it in WooCommerce and choose Read/Write.

    A site with plain permalinks works too: Orders finds the API at `?rest_route=` by itself.

Each WooCommerce shop numbers its orders and products on its own, so a shop card stays with its site: once it has orders or products, its address can't be changed to another site. To move to a new site, add it as a shop of its own and disconnect the old one.

Not supported yet: tracking-number plugins (the note carries the tracking instead), local pickup, and partial shipments. An order is shipped whole.

## Etsy

Etsy doesn't let Orders connect to a shop, so Etsy orders come in from a file instead: the **Order Items** file Etsy gives every seller. Nothing reaches Etsy, and no key or gateway is involved.

### Add the shop

In **Settings → Shops**, press **Add an Etsy shop (file import)**, give it a name (Etsy's file doesn't name the shop), and press **Add shop**. It counts towards your plan's shops like any other.

### Import orders

1. In Etsy's **Shop Manager**, open **Settings → Options → Download Data**.
2. Under **Orders**, choose the month and download **Order Items**. It has one row per item sold. The other download there, **Orders**, has no items: Orders refuses it and says so.
3. In Orders, press **Import Order Items file** on the shop's card and pick the file.

The card then says what came in: new orders, orders closed because the file shows them shipped, and orders that were here already. It also lists what was left out (orders shipped before they ever came in, unpaid orders) and any row it couldn't read, with its line number. An order with a row it can't read is left out whole, so half an order is never printed.

Import as often as you like, for example every morning: uploading the same month again adds nothing twice. Orders know their Etsy order number, and items their transaction number.

**What is taken in.** Paid orders that aren't shipped yet, with their items, the buyer's choices (colour, size and so on) and personalisation. Each listing becomes a product on **Products**, and each set of choices a variant, to be set up once like any other. The buyer's name and address are in Etsy's file, but Orders never stores them: only the country, when the file gives it as a two-letter code.

Columns are found by their names, not their places, because Etsy has moved them between years.

### Ship and cancel

**Ship** closes an Etsy order in Orders only, with the carrier and tracking you type in. Mark it shipped on Etsy too, with the same tracking: Etsy then emails the buyer. An order you marked shipped on Etsy before shipping it here is closed by the next import.

The file can't say that an order was cancelled or refunded. Open the order and press **Cancelled on Etsy**: print jobs not started yet are taken out of Bambuddy's queue, and an order already printing waits in **To do**, as for a cancellation in Shopify.

### Not checked yet

The import is built from descriptions of Etsy's file, not yet from real ones. If something comes in wrong (a choice split in two, personalisation cut short, no country), please send us your Order Items file with the buyers' names and addresses blanked.

### Etsy shops connected before

An Etsy shop connected through Etsy's API before keeps its card, its orders and its history. Etsy has withdrawn our app, so it no longer syncs. Add an Etsy shop (file import) for its new orders.

Its open orders are closed the same way as orders from the file: mark them shipped on Etsy, then press **Ship** in Orders, and they close in Orders only, with the tracking you type in. A cancelled or refunded one has **Cancelled on Etsy** in its panel. Such a shop doesn't count towards your plan's shops. It can't be removed while it has orders, because they keep their history through it; its card says so.

The term "Etsy" is a trademark of Etsy, Inc. Bambuddy Orders is not endorsed or certified by Etsy, Inc.
