# Aura Academy LK

Admin-only academy management portal built with HTML, CSS, JavaScript and Supabase.

## Current Phase 02 foundation

- Secure email/password login using Supabase Auth.
- Admin allow-list verification against `public.admin_users`.
- Dashboard overview counts.
- Student create, list, search and edit.
- Course creation and listing.
- Batch creation and listing.
- Responsive desktop/mobile layout.

## 1. Configure Supabase

1. Open your Supabase project.
2. Go to **Project Settings → API** (or **Data API / API Keys**, depending on the dashboard layout).
3. Copy the **Project URL**.
4. Copy the **anon / publishable public key**. Never use the `service_role` or secret key in browser code.
5. Open `config.js` in this repository and replace the two placeholder values.

Example:

```js
window.AURA_CONFIG = {
  supabaseUrl: "https://YOUR-PROJECT-REF.supabase.co",
  supabaseAnonKey: "YOUR-ANON-PUBLIC-KEY"
};
```

The anon/publishable key is intended for browser use; database access is protected by Row Level Security. Keep the service role key private.

## 2. Confirm the first admin

In Supabase **Authentication → Users**, confirm the admin user exists. In **SQL Editor**, confirm the same Auth user's UUID is in `public.admin_users`:

```sql
select au.user_id, au.display_name, u.email
from public.admin_users au
join auth.users u on u.id = au.user_id;
```

Only users in this allow-list can enter the dashboard.

## 3. Enable GitHub Pages

1. Open this repository → **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)`, then Save.
4. Wait for GitHub Pages to publish. The URL will be shown on the Pages settings screen.

## 4. Security notes

- Do not commit passwords, service-role keys, or other secrets.
- Do not enable public admin sign-up. Create admin accounts in Supabase Authentication and add their UUID to `admin_users` from the SQL Editor.
- Keep Row Level Security enabled on all academy tables.
- Public registration is not exposed by this admin portal yet.
- Payment posting, invoice numbering, ledger transactions, refunds and certificate issuance still require audited database RPCs before operational use.

## 5. Development

This is a static site. Open `index.html` through a local static server or publish with GitHub Pages. Changes committed to `main` are automatically reflected after Pages deployment completes.