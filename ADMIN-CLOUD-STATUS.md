# TAJ COMMUNICATION — current admin/cloud integration status

## Current source state

The full v108 storefront and admin application has been restored to `main`. The admin entry point `admin.html` forwards to `index.html#/admin`.

Admin authentication uses Supabase Auth email/password and checks `public.taj_is_admin()` on login/session restore. The live project has one `owner` role record, and both `taj_is_admin()` and `taj_is_owner()` exist.

## Cloud-backed data areas present in the application/database

The restored cloud workspace and the connected database include the following application areas:

- Product catalogue and published product settings
- Shared shop orders, guest enquiries, order workflow stages and status history
- Customer profiles, order messages, edit requests and notifications
- Admin alerts and audit logs
- Manual UPI payment submissions and review status
- Shared site settings used by the design, popup and communication tools
- Visitor events, security reports and IP blocklist records

The live project has the corresponding tables and RLS is enabled on the exposed application tables. The source restore did not create duplicate tables or apply historical migrations.

## Important limits

- A browser export/PDF is a downloaded file, not a server-managed backup or restore point.
- WhatsApp tools prepare drafts or customer-facing handoffs; automated WhatsApp Business delivery requires a separately configured provider and approved templates/consent.
- SIM issuance/KYC, recharge transactions and lender/EMI decisions remain external provider processes.
- Do not treat the candidate roadmap as a statement that every item exists. Staff invitations, fully managed multi-factor flows, multi-branch support, automated campaign scheduling/delivery analytics and provider integrations require additional implementation and testing.
- Confirm every admin tab against the live project before production use; no browser-only flag should grant an admin role.

## Supabase security follow-up

The current Supabase security check reports:
- Leaked-password protection is disabled.
- 16 SECURITY DEFINER RPCs are executable by the authenticated role. The sampled admin RPCs contain explicit `taj_is_admin()` checks, but the complete set should be reviewed before launch.
- Performance warnings also identify RLS policy expressions that can be optimized with scalar subqueries.

Do not remove RLS or revoke permissions indiscriminately: the application needs authorised admin RPC access. Review each function's internal authorization check and grant scope before changing permissions.

## Deployment

The GitHub repository is connected to Cloudflare Pages. The Cloudflare bot reported a Pages build in progress for the pull-request preview. Verify the production deployment for the merged `main` commit in Cloudflare Pages before announcing the live release.
