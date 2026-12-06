# VDA LLC public-site redesign

## Installation
Base repository export: commit `a45a4856b04762380ac3ae462661a6375e082c72` (uploaded ZIP, dated November 25, 2026). This is a source update, not a compiled `out/` directory. Keep a backup or use a review branch. Extract the update ZIP into your local checkout of the repository, preserving directory names. Commit the changed files together. If the repository has changed since the base commit, merge current content rather than overwriting newer CMS files, especially `data/cms.json`, `data/published.json`, and `data/seed.json`. Do not upload the ZIP itself to GitHub Pages.

The existing Publish GitHub Pages workflow runs on main after a commit. Verify the workflow passes and review the public site and admin login after deployment. Do not change redirect migration stages.

## Changes
- Editorial navy, ivory, burgundy and gold visual system; responsive homepage and site-wide public templates; existing logos retained.
- Appeals-focused homepage, VA disability service page, about page and contact form; first-claim visitors directed toward free accredited VSO assistance.
- Intake asks whether a decision exists and its date; retains existing FormSubmit destination and redirect. No sensitive records requested.
- Preserves published URLs, canonical route mapping, current calculator scripts, CMS source, OAuth configuration, deployment workflow, existing articles, SEO plan and package dependencies.
- Homepage features curated appeal guides and CMS-generated latest article cards; article sidebar links favor related topics and explicitly linked articles.
- Updates selected published metadata and corresponding unchanged draft fields; prior CMS revisions remain intact.

## Validation
- All 43 published paths preserved; all 41 seed templates retain a single H1 and unique IDs. New internal homepage destinations checked against published paths.
- Verified both calculator script bodies identical to the original seed templates. Browser smoke-tested 70% rating and spouse selection, results on the desktop right side, mobile navigation, dark-mode toggle, contact fields and homepage widths from 320 to 1440px. These tests used isolated inline templates with local assets, fallback fonts, and a storage shim; no live form submission occurred.
- Full Next.js build and repository test suite NOT verified: required npm packages unavailable in local cache; online installation did not complete. GitHub Actions must complete the normal checks before deployment.
- No independent legal or compensation-rate audit, accessibility certification, SEO ranking guarantee or live production test. Review the service language and eligibility/fee disclosures before publishing.
