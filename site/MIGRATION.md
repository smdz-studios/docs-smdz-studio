# Fumadocs preview

This preview runs alongside the existing Docsify site. It does not change the production deployment.

## Local development

From the repository root: cd site; npm install; npm run dev.
For a static preview: npm run build; npm start.

The build imports the existing docs and resources directly, preserving the original Markdown files. Sidebar groups are derived from the existing platform navigation. The static export includes the current CNAME and an index for browser-side search. Existing hash routes are resolved at runtime when a mapping is available.

## Before production

- Verify the preview workflow, commit a lockfile and review dependency advisories.
- Check all old route aliases and heading anchors, internal links, external links and all media.
- Verify the portal filters, dark/light themes and mobile layout.
- Review legacy HTML classes and replace remaining Docsify-only behaviors with native components.
- Review 5Metrics, Bridge version loading, announcements, visitor notifications and localization separately; the preview does not execute old plugins or visitor-tracking scripts.
- Set GitHub Pages source to GitHub Actions and add a deployment workflow only after review. The current Pages site is not changed by this preview.

