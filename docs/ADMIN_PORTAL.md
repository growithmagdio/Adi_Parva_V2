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

## How data is stored (live)

- **Login:** Firebase Authentication (email + password). Only accounts listed in Firestore `admins/{uid}` can use the portal.
- **Products, stock history, orders:** Firestore, project `adi-parva-official` (free Spark plan).
- **Photos:** Cloudinary free plan, cloud `kiyfdqzx`, unsigned preset `adi_parva_products` (folder `adi-parva/products`, public IDs can't be chosen or overwritten).
- **Website:** reads products with `status == "live"` from Firestore. Until the first product is added, it shows the built-in sample catalogue.
  Settings → "Copy sample products into the database" makes the samples editable.

The config is in `src/lib/firebase/config.ts` and `src/lib/cloudinary.ts` (env vars in `.env.example` override them).
Set `NEXT_PUBLIC_DATA_BACKEND=local` to go back to the browser-only demo.

## Security rules

`firestore.rules` must be published once: Firebase console → Firestore Database → Rules → paste → Publish.
Without it, the default rules block everything (the shop falls back to samples and admin login is refused).

## Adding another admin

1. Firebase console → Authentication → Users → Add user.
2. Firestore → `admins` → Add document, ID = the new user's UID, field `name` (string).

## Payments (after Firebase)

Razorpay (or another gateway) needs a small server function to create the payment order and verify the signature, so prices cannot be changed in the browser.
On Cloudflare this is a Pages Function / Worker. It writes the paid order into Firestore `orders`, and the admin Orders page picks it up.
Checkout already prices items from the live Firestore catalogue; saving the order itself moves to that server function in the payments stage.

## Files

- `src/app/admin/*`: portal pages
- `src/components/admin/*`: portal UI (product editor, photo manager, shell)
- `src/lib/admin/catalog.ts`: sections, styles, finishes and colours shown in the form
- `src/lib/admin/backend/`: `local.ts` (demo), `firebase.ts` (live), `index.ts` (picks one from env)
- `firestore.rules`: only accounts listed in `admins/` can change products, stock or orders
