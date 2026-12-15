# Adi Parva admin portal

Open **/admin** on the website and sign in.

| Page | What it is for |
|---|---|
| Dashboard | Products on the website, pieces in stock, low and out-of-stock alerts, orders to pack |
| Products | Search, edit, hide/show, duplicate or delete products |
| Add product | Photos, name, section and style, description, finish, size, stones, colours, price, MRP, stock |
| Stock | +1 / −1 buttons, "Update" for new stock, returns, damage or a recount; full history |
| Orders | Orders placed on the website, with status (New → Confirmed → Shipped → Delivered) |
| Settings | Change password, download/import a product backup, remove the sample products |

## Current mode: demo (browser only)

Until Firebase is connected, everything is saved in the browser used to sign in (localStorage).
It is for trying the portal; customers on other devices will not see those changes.
Photos are resized to WebP before saving, but the browser can only hold a few dozen.
Use **Settings → Download backup** to keep anything entered in demo mode; it can be imported after Firebase is connected.

Demo login: `admin@adiparva.in` with the starting password given at handover. Change it in Settings.

## Connecting Firebase (next step)

1. Create a Firebase project and a Web app. Enable **Authentication → Email/Password**, **Firestore** and **Storage**.
2. In Authentication → Users, add the client's admin email and password. Copy the user's **UID**.
3. In Firestore, create the collection `admins` with a document whose ID is that UID and a field `name` (e.g. "Adi Parva Admin").
4. Deploy the rules in this repo: `firebase deploy --only firestore:rules,storage`.
5. Set the environment variables from `.env.example` on the host (Cloudflare Pages → Settings → Environment variables), with `NEXT_PUBLIC_DATA_BACKEND=firebase`, and redeploy.
6. Sign in, use **Settings → Import backup** if there is demo data to bring across.

The portal code already has the Firebase version: `src/lib/admin/backend/firebase.ts`. It uses only the Firebase client SDK, so it runs on Cloudflare Pages without a Node server.

Still to do in the same step: point the storefront's product reads (`src/lib/data/queries.ts`) at Firestore, and write orders from checkout.

## Payments (after Firebase)

Razorpay (or another gateway) needs a small server function to create the payment order and verify the signature, so prices cannot be changed in the browser.
On Cloudflare this is a Pages Function / Worker. It writes the paid order into Firestore `orders`, and the admin Orders page picks it up.

## Files

- `src/app/admin/*`: portal pages
- `src/components/admin/*`: portal UI (product editor, photo manager, shell)
- `src/lib/admin/catalog.ts`: sections, styles, finishes and colours shown in the form
- `src/lib/admin/backend/`: `local.ts` (demo), `firebase.ts` (live), `index.ts` (picks one from env)
- `firestore.rules`, `storage.rules`: only accounts listed in `admins/` can change products, stock or orders
