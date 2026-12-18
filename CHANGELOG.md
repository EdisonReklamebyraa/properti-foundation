# Changelog

All notable changes to `properti/foundation`. Versions follow semver:
a change that needs a site to edit its own files (blueprints, overridden
views, site.css/site.js) is a **major** version.

## v2.5.0

### Added
- "Sortable?" toggle on the Property Explorer module (shown when "Show Table"
  is on). Each column heading gets a chevron and sorts the table when clicked;
  a second click reverses it. Numbers (price, area, heights, unit numbers)
  sort as numbers, text such as "Solgt" after them and empty cells last.
  Works in both table layouts, collapsed and expanded.

### Changed
- The table to the right of the explorer: the expand button sits in its own
  row above the map, so the table lines up with the map's top and bottom.
- Collapsed, that table fits its panel without scrolling sideways: unit names
  wrap, the columns are a little tighter, and between 1024 and 1279 px wide
  the text is 14 px.

### Fixed
- The map kept a bottom margin in the table-to-the-right layout, which made the
  table 80 px taller than the map.

## v2.4.1

### Changed
- The table to the right of the explorer: the map spans columns 1–8 of a
  12-column grid and the table 9–12. The expand button is an icon only (the
  panel icon from the design), with its label for screen readers and as a
  tooltip.
- Expanding slides the table over the map to the full width and back again.
  Every field is there from the start and is revealed as the table widens;
  unit, price and area keep their width, so nothing jumps. No animation on
  small screens or with reduced motion.

## v2.4.0

### Added
- The Property Explorer module has a "Table Layout" choice when "Show Table" is
  on: below the explorer (as before, and the default) or to the right of it.
  To the right, the table is as tall as the map and shows unit, price and
  area. A button at the top expands it over the map to the full width with
  every field, and collapses it again (Escape works too). On small screens the
  table sits below the map.
- New template strings `show_all_fields` and `show_fewer_fields` (nb, en, de).
  `properti:install` adds them to the site's `resources/lang/<locale>/properti.php`.

## v2.3.0

### Added
- Template strings can be edited in the Translation Manager
  (`ryanmitchell/statamic-translation-manager`, installed per site).
  `properti:install` copies the foundation's `lang/<locale>/properti.php`
  into the site's `resources/lang/<locale>/properti.php` (nb, en, de), and on
  later runs appends keys the foundation has added without changing strings
  already in the site. Values from an existing
  `resources/lang/vendor/foundation/<locale>/properti.php` are carried over.
- The site's `resources/lang/<locale>/properti.php` wins over the
  foundation's strings key by key; a key missing or empty there falls back to
  the foundation's. Templates keep using `foundation::properti.<key>`.

### Upgrading
- Commit the new `resources/lang/<locale>/properti.php` files. From then on
  they're the site's own: change strings there or in the Translation Manager.

## v2.2.6

### Fixed
- The hover box on property explorer maps followed the screen when the page was
  scrolled, and covered the content below. It now stays where it was on the
  map, goes under the fixed header, and closes when the mouse leaves the map.

## v2.2.5

### Fixed
- The heading in "Connected Items" was empty on property item pages when an
  explorer was picked in that section.

## v2.2.4

### Changed
- The image and floor plan arrows on property item pages sit on the image's
  edges again, half outside it, and no longer have a shadow. They are still
  round and vertically centred (v2.2.3 had moved them inside the image).

## v2.2.3

### Changed
- The image and floor plan arrows on property item pages are round, vertically
  centred and fully inside the image, with a light shadow so they show on white
  floor plans.

## v2.2.2

### Changed
- Even spacing on property item pages: the same distance between all modules
  (as on regular pages), and one rhythm for fact boxes, headings and buttons in
  the text content. Buttons that follow each other now have space between them.

### Fixed
- The arrows by a contact person's email and phone number were white on white
  when a dark fact box came earlier on the page.

## v2.2.1

### Changed
- The "Explorer" field in "Connected Items" and the Items Teaser module has an
  instruction text explaining what it does: it shows the explorer's items as
  cards, and only when no items are selected.

## v2.2.0

### Added
- Review links for drafts: requires `transformstudios/review` ^6.0 (on
  Packagist), and the page, article page, article and property item
  blueprints get a "Review" field at the top of the sidebar. It copies a
  public link to an unpublished entry or its working copy, for people without
  a CP user. The link lasts 6 months; anyone who has it can see the draft.
  The button only works over HTTPS.
- Updated automatically by `properti:install` on sites that haven't changed
  those blueprints; sites that have can add the field themselves
  (`type: review`, in a blueprint, not a fieldset).
- The addon uses `pixelfear/composer-dist-plugin`, which a site must allow
  in its `config.allow-plugins` (Properti sites already do, for the imagemap).

## v2.1.5

### Changed
- The back link on property item and property explorer pages now reads "Back"
  and goes to the previous page when that is on the site (`BackLink.js`).
  Otherwise it goes where it did before: the property explorer one level up,
  or the "Leisure Property Overview" page for leisure properties.
- The `property_explorers/partials/back_link` partial takes `fallback_url`
  instead of `explorer_url`, and no longer takes `link_label`.
- Translation key `foundation::properti.back` (nb, en, de) replaces
  `back_to_leisure_properties`.

## v2.1.4

### Added
- Setting "Leisure Property Overview" (Settings > Properties): the page that
  lists the leisure properties.
- Translation key `foundation::properti.back_to_leisure_properties` (nb, en, de).

### Changed
- Leisure property pages link back to the page chosen in "Leisure Property
  Overview" instead of to a property explorer. Until a page is chosen they
  have no back link, so choose one after updating.
- "Standard Plot Price" on property items can be cleared. The item then uses
  its own price.

Both blueprints are updated automatically by `properti:install` on sites that
haven't changed them.

## v2.1.3

### Changed
- The information text in "Connected Items" on property item pages is
  right-aligned on desktop. The items teaser module on other pages is unchanged
  (it takes an optional `align_information="right"`).

## v2.1.2

### Fixed
- Hovering a link to another explorer in an explorer's map now shows the
  preview box with that explorer's name, like it does for property items.

## v2.1.1

### Fixed
- Project phases on a property item's page: the phase title no longer gets a
  blue focus outline when a phase is opened, and sits to the right of the back
  button instead of below it.

## v2.1.0

### Added
- "Back to property finder" link at the top of property item and property
  explorer pages, to the explorer one level up. New `{{ property_explorer_url }}`
  tag: on an item, the explorer picked on it, else the largest published
  explorer whose map contains it; on an explorer, the project phases explorer
  that contains it.
- Project phases on a property item's page: clicking a phase in the overview
  map opens that phase's map in place, with a button back to the overview
  (`ExplorerPhases.js`).
- Translation key `foundation::properti.back_to_explorer` (nb, en, de).

### Changed
- An explorer's map can mix property items and links to other explorers.
- Several explorer maps on one page each get their own preview box and touch
  zoom.
- Property item blueprint: "Connected Items" moved below "Property Explorer".
  Updated automatically by `properti:install` on sites that haven't changed
  their `property_item.yaml`; sites that have must move it themselves if they
  want the new order.

## v2.0.2

### Fixed
- The form module and the popup button now require a form. Without one the
  page failed to render ("Form with handle [index] cannot be found"); the CP
  now refuses to save the entry instead.

## v2.0.1

### Fixed
- Property explorer pages no longer show the leftover debug text
  "Antall: …" under "Finn din nye bolig".

## v2.0.0

Statamic 6. Needs PHP 8.3+ and Laravel 12.

### Changed
- Requires `statamic/cms` ^6.0 and
  `appswithlove/statamic-one-click-content-translation` ^6.0.
- The fieldtype addons are renamed and moved to the `properti` vendor, each in
  its own repository, rebuilt for Statamic 6 (Vue 3):
  `properti/style-preview` ^2.0 (was `edgebranding/style-preview`,
  EdisonReklamebyraa/properti-style-preview), `properti/imagemap` ^2.0 (was
  `r8edge/imagemap`, EdisonReklamebyraa/properti-imagemap) and the new
  `properti/pinpoint` ^1.0 (EdisonReklamebyraa/properti-pinpoint). **Sites
  must replace the style-preview and imagemap vcs repositories in
  composer.json with these three** before updating.
- The interior module's image uses the `pinpoint` fieldtype and tag from
  `properti/pinpoint` instead of `weareframework/pinpoint-image`, which has no
  Statamic 6 release. Saved pins keep working: the fieldtype reads the old
  format and saves the new one the next time the entry is saved. Extra fields
  on a pin (link, code, bard, markdown) are not carried over; a pin now has a
  heading and a text.
- Icon fields use a `properti` icon set the package registers, instead of the
  `directory` option Statamic 6 removed.
- Stubs follow Statamic 6: global set configs list their sites, the `parent`
  field is gone from structured collections' blueprints, `system.php` has the
  timezone options, `git.php` commits `resources/addons`, and the removed
  `assets.v6_permissions` and `static_caching.nocache_js_position` options
  are gone. `.gitignore` ignores all of `public/vendor` (published on
  `composer install`).
- The `cp.js` stub no longer carries the commented-out example fieldtype.

### Removed
- A leftover `Log::info()` in the standard plot prices dictionary that wrote
  the plot prices to the log on every request.

## v1.2.1

### Fixed
- Icons in the USP icons and map destination modules now load from the
  package (`vendor/properti/foundation/resources/svg/icons`). They pointed at
  the site's `resources/svg`, which no longer holds them, so the icons were
  missing on the page and in the CP icon picker.

## v1.2.0

### Changed
- Requires `edgebranding/style-preview` and `r8edge/imagemap` ^1.0, now in
  their own repositories (EdisonReklamebyraa/style-preview and
  EdisonReklamebyraa/properti-imagemap-new). **Sites must add both as vcs
  repositories in composer.json** before updating, and can drop their
  `addons/edgebranding/style-preview` and `addons/r8edge/imagemap` copies.

## v1.1.0

### Added
- `php artisan properti:install`: installs and updates the site files
  Statamic only reads from the site (blueprints, collections, global sets,
  navigation, taxonomies, forms, sites.yaml, Statamic config, entry points,
  .gitignore) from `stubs/`. Files a site changed are skipped and listed.
  `--new-site` sets up a fresh Statamic install.
- Requires the fieldtype addons the fieldsets use:
  `appswithlove/statamic-one-click-content-translation`,
  `weareframework/pinpoint-image`.
- The CP script is registered by the package; sites no longer do it in
  AppServiceProvider.

### Changed
- Sites track content, users and assets in git (new `.gitignore` stub), and
  git automation pushes by default (`STATAMIC_GIT_PUSH`). Form submissions are
  no longer in the git automation paths.
- `@tailwindcss/typography` is loaded by the site's `site.css` instead of
  `foundation.css` (run `properti:install` to update `site.css`).

### Fixed
- `{{ svg }}` fallback and the Vite build when the package is symlinked in
  from a local checkout.

## v1.0.0

### Added
- Extracted from `properti-master-v3`: module views, partials, layouts and
  templates; module fieldsets (namespace `foundation::`); front-end JS/CSS;
  SVG icons; `properti` translations (namespace `foundation::`) and CP label
  JSON translations; `content:migrate` and its migrations; the `origin_id`
  modifier and the `standard_plot_prices` dictionary.
