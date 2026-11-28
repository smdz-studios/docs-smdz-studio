# Beta deployment

Create an independent Cloudflare Pages project connected to this repository. Set production branch to `fumadocs-migration`, root directory to `site`, build command to `npm run build`, output directory to `out`, and `NODE_VERSION` to `22`. Disable other branch previews if desired. Keep `DOCS_PRODUCTION` unset so beta remains noindex and does not include the production CNAME.

After the first successful deployment, add `beta.docs.smdz-studios.com` in the Pages project's Custom domains tab. In the existing authoritative DNS provider add only a CNAME named `beta.docs` pointing at the actual project hostname ending in `.pages.dev`. Do not alter the existing `docs` record or change nameservers. Enable the custom domain before creating the CNAME. Wait for DNS verification and HTTPS activation. The existing GitHub Pages production site remains independent.

The Pages project production branch is only the beta environment. No actual SMDZ production release occurs from it.
