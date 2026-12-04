<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Store architecture
- Public store reads/writes go through server functions in src/lib/store.functions.ts using supabaseAdmin; prices are recomputed server-side from products so the browser never sets totals.
- Admin pages use the browser Supabase client; RLS with has_role('admin') protects data. First signup becomes admin via trigger.
- Carts sync per browser session id to `carts`; "abandoned" = open, non-empty, untouched for 1h (computed at read time, no cron).
- Pixels (Meta, Google, TikTok) IDs live in `settings` and are injected client-side by components/store/Pixels.tsx; events via lib/tracking.ts.
- Product images are URLs (public storage buckets are blocked in this workspace).
- Checkout and order validation share a payment-method schema to prevent unavailable methods from being submitted directly.
- SuperFrete quotes run only server-side through the linked connector; checkout totals re-quote the chosen service before saving orders to reject manipulated or changed shipping charges.
- Shipping uses product-specific package dimensions with an admin-configured per-unit fallback; leave shipping disabled until real origin, contact and package data are configured.
- Express shipping is classified by the shared shipping helper from the carrier's full quoted range; prioritize it in checkout without changing quoted prices or deadlines so the label remains truthful for each destination.
