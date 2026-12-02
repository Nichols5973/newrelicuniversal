# Migrate New Relic "Platform" page to AEM (`/content/newrelic/language-masters/en/platform`)

**Source:** https://newrelic.com/platform
**Destination in AEM:** `/content/newrelic/language-masters/en/platform`. The site maps `language-masters/en` to `/`, so the live site serves it at `/platform`.
**Header and footer:** reuse the `nav` and `footer` pages already in `language-masters/en`. They are not re-migrated or changed.

> **Status: ready to execute, but nothing has run yet.** This session is still in plan mode, which only allows planning. Switch to Execute mode and I'll start at the first checklist item.
>
> Your request ("it should live in this folder when done") and your go-ahead count as approval to push the block code to GitHub and to create this page and its images in AEM Author. Nothing is published.

## Goal

Migrate the Platform page, content and design, into the project, and check it in the local preview against the source. Then create it as a Universal Editor page in the `language-masters/en` folder, using the site's existing header and footer.

## Approach

1. **Classify the page.** The Platform page is a different layout from the home page, so it gets its own page template (likely "platform"). The home template and its importer stay as they are.
2. **Analyze the page.** Identify its sections, which parts are default content (headings, text, buttons) and which need blocks.
3. **Reuse before building.** Map each block to an existing variant where it is at least 80% similar. Candidates include `cards-icon`, `cards-resource`, `cards-logos`, `tabs-product`, `hero-display` and `carousel-highlights`. Only build new variants for anything that doesn't fit.
4. **Build the importer.** Write the block mappings, the converters for any new blocks and the import script for the platform template. Reuse the existing cleanup step, which removes the cookie banner, tracking pixels and the header/footer area.
5. **Import the content.** This writes the local page `platform.plain.html`, then checks it converts cleanly to the Universal Editor format and scores it against the source text.
6. **Design.** Reuse the existing global styles (brand tokens, fonts, buttons, section styles). Only style new blocks, and any new section styles if the page needs them. Then compare the preview with the source at desktop and mobile widths.
7. **Header and footer.** Nothing to build. The header and footer code already finds the `nav` and `footer` pages in the same AEM folder, so the new page picks them up automatically.
8. **Push code to GitHub.** Commit and push any new or changed block code and component models, so the page renders and is editable in the Universal Editor.
9. **Create the page in AEM.**
   - Convert the local page to AEM's page format; this conversion was already verified on the footer.
   - Upload the page's images to `/content/dam/newrelic/images` and point the page at those images.
   - Check `/content/newrelic/language-masters/en/platform` doesn't already exist, then create it there.
   - Read the page back from AEM, confirm it matches the local version, and open it in the Universal Editor to confirm the header, footer and blocks render.
   - Nothing is published.

## Key decisions and assumptions

- **Page path:** `language-masters/en/platform`, matching the source URL `/platform`.
- **Header and footer:** used as-is from AEM. Two known gaps remain there and are not part of this task: the logos are still empty in AEM, and the mobile header and footer haven't been built.
- **Links:** newrelic.com links stay site-relative (e.g. `/pricing`). Links to other domains stay absolute.
- **Images:** go to the DAM folder already used for the site (`/content/dam/newrelic/images`). Logos and icons stay SVG.
- **Remote changes:** GitHub pushes and AEM writes only happen in Execute mode. If AEM's safety guard blocks a write, I stop and give you the exact wording to send. I don't try another way.
- **Existing page:** if a `platform` page already exists in AEM, I look at it first and don't overwrite it without your OK.

## Checklist

- [ ] Group https://newrelic.com/platform into its own page template ("platform"), leaving the home template unchanged
- [ ] Analyze the page: sections, default content vs. blocks, block variants
- [ ] Reuse existing block variants where at least 80% similar; build and validate only the new ones
- [ ] Add block and section mappings for the platform template
- [ ] Write converters for new blocks (reuse the existing cleanup and section steps)
- [ ] Write and bundle the platform import script
- [ ] Import the page into the local `platform.plain.html`; confirm it has no cookie banner, tracking pixels or header/footer content
- [ ] Check the page converts to the Universal Editor format; fix block models or converters if not
- [ ] Score the import against the source text; investigate any real missing content
- [ ] Style new blocks and any new section styles, reusing the existing global styles
- [ ] Compare the preview with the source at 1440px and 390px; aim for about 85% or better and list remaining gaps
- [ ] Confirm the reused header and footer render on the page in the preview
- [ ] Lint all changed CSS and JS
- [ ] Commit and push the new or changed block code and component models to `main` on GitHub
- [ ] Confirm AEM serves the updated code
- [ ] Upload the page's images to `/content/dam/newrelic/images`
- [ ] Check `/content/newrelic/language-masters/en/platform` doesn't already exist, then create it there in AEM Author (no publish)
- [ ] Read the page back from AEM and confirm it matches the local version
- [ ] Open the page in the Universal Editor and confirm the header, footer and blocks render
- [ ] Report what changed where (local, GitHub, AEM Author) and any remaining gaps

## Out of scope

- Re-migrating or editing the header or footer, including the missing logos and the mobile versions
- Publishing to the live site or Edge Delivery preview
- Migrating other pages
