# Changelog

All notable changes to `properti/foundation`. Versions follow semver:
a change that needs a site to edit its own files (blueprints, overridden
views, site.css/site.js) is a **major** version.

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
