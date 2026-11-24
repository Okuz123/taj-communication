# TAJ COMMUNICATION — HTTPS, Google verification and admin security

## Important distinction

- HTTPS/TLS certificate: proves the server controls the domain and encrypts browser-to-server traffic. It is provisioned for a real domain after DNS is configured. A static ZIP cannot contain a valid live certificate for an unregistered/unconnected domain.
- Google Search Console verification: a free proof-of-ownership process for Google's search tools. The unique HTML/meta/DNS token must be copied from the business owner's own Search Console property after the domain is registered. Never invent or reuse another person's token.
- Google Trust Services: Google's public TLS certificate authority. The selected hosting platform controls how certificates are issued and renewed. Do not manually add a certificate unless the host's documented workflow asks for it.
- Admin certificate: an ordinary shop website does not have a universal Google or government-issued “admin certificate”. Admin identity should be secured through separate staff accounts, strong authentication, server-side role checks and audit logs.

## Safe launch sequence

1. Have the business owner register and control the domain.
2. Deploy the site to the selected host and attach the domain.
3. Follow the host's official HTTPS/TLS setup. Enable HTTPS redirects and verify the browser shows a valid certificate.
4. Add the domain to the owner's Google Search Console account and complete the exact verification method Google supplies.
5. Connect the production authentication provider and database. Enforce customer/admin access rules server-side.
6. Do not publish until account creation, login, password recovery, account deletion/transfer, order access, backup/restore and admin authorization have been checked.

Official references:
- Google Search Console ownership verification: https://support.google.com/webmasters/answer/9008080
- Google Trust Services: https://developers.google.com/public-key-infrastructure/services
- Google Cloud Certificate Manager: https://docs.cloud.google.com/certificate-manager/docs/certificates
- Cloudflare Pages custom domains: https://developers.cloudflare.com/pages/platform/custom-domains/

This document does not claim that a certificate or Search Console verification has been installed. That cannot happen until a real domain and hosting account are configured by the owner.
