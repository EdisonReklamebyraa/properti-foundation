# properti/foundation

The shared foundation for Properti sites: everything a site gets from us and
must keep getting updates for. Each site is a thin Statamic project that
requires this package, so a fix ships as **tag a release, bump the sites**
instead of a merge into every site branch.

## What's in here

| Path | What | Registered as |
| --- | --- | --- |
| `resources/views` | Layout, templates, modules, partials | Fallback view location (site wins), also `foundation::` |
| `resources/fieldsets` | Module fieldsets | `foundation::<handle>` |
| `resources/js`, `resources/css` | Front-end sources | Imported by the site's Vite build via `@foundation` |
| `resources/svg` | Icons for `{{ svg:... }}` | Fallback after the site's `resources/svg` |
| `lang/<locale>/properti.php` | Template strings | `{{ trans:foundation::properti.<key> }}` |
| `lang/<locale>.json` | CP labels | JSON translations (site's own JSON wins) |
| `database/content-migrations` | Content migrations | Run by `php artisan content:migrate` |
| `src/` | Modifiers, dictionaries, tags, commands | Autoloaded by Statamic |

What stays in the **site** repo: `.env` and `config/`, collection/global/form
blueprints (kept thin, built from `foundation::` fieldsets via `import`),
forms, navigation and taxonomy config, `resources/css/site.css` and
`resources/js/site.js` entry points, and any site-only code.

## Installing in a site

```jsonc
// composer.json
"require": { "properti/foundation": "^1.0" }
```

```js
// vite.config.js
resolve: {
  alias: {
    "@foundation": fileURLToPath(new URL("./vendor/properti/foundation/resources", import.meta.url)),
  },
},
// and refresh: [...refreshPaths, "vendor/properti/foundation/resources/views/**"]
```

```css
/* resources/css/site.css */
@import "tailwindcss";
@import "../../vendor/properti/foundation/resources/css/foundation.css";
@source "../views";
@source "../../content";
```

```js
// resources/js/site.js, resources/js/cp.js, resources/js/fslightbox.js
import "@foundation/js/site.js";   // or cp.js / fslightbox.js
```

The site also needs the npm packages listed under `peerDependencies` in
`package.json`.

`composer install`/`update` must run `php artisan content:migrate` (already in
the site's `post-install-cmd`/`post-update-cmd`), so content migrations shipped
in a release run on deploy.

## Overriding in a site

Never edit files in `vendor/`. Use the extension points instead:

- **A view**: copy it to the same path under the site's `resources/views/`
  (e.g. `resources/views/modules/hero.antlers.html`). To wrap rather than
  replace, include the original as `{{ partial:foundation::modules/hero }}`.
- **A fieldset**: edit it in the CP. Statamic saves the change to
  `resources/fieldsets/vendor/foundation/<handle>.yaml` in the site and uses
  that instead. Use "Reset" in the CP to go back to the package's version.
- **A translation**: `resources/lang/vendor/foundation/<locale>/properti.php`
  with only the keys you change. CP labels: the site's `resources/lang/<locale>.json`.
- **An icon**: `resources/svg/<name>.svg` in the site.
- **Styles/JS**: add them after the foundation import in `site.css`/`site.js`.

An override opts that file out of future updates, so keep them few. If more
than one site needs the same change, make it a feature of the package
(a fieldset option or a new module) instead.

## Content migrations

When a release changes a foundation fieldset in a way that needs existing
content reshaped, add a dated migration to `database/content-migrations/` in
this package (see `src/ContentMigrations/ContentMigration.php`). Sites keep
their own migrations in their own `database/content-migrations/`. Both run in
one filename-ordered sequence and share one log, so filenames must be unique.

## Releasing

1. Update `CHANGELOG.md`.
2. Tag: `git tag v1.2.0 && git push --tags`.
3. Bump sites: `composer update properti/foundation`, then build and deploy.
   This can be automated across the fleet with Renovate or a script that
   triggers deploys.

Breaking changes, meaning anything that requires a site to edit its own
blueprints, overrides or entry points, need a major version.

## Current status

The package still lives in `properti-master-v3` as a Composer path repository
(`addons/properti/foundation`, symlinked into `vendor/`) while existing sites
move onto it. To move it into its own repository with history:

```sh
git subtree split -P addons/properti/foundation -b foundation-split
# push foundation-split to the new repo as main, tag v1.0.0, then in each site
# replace the path repository with a vcs repository and require ^1.0
```
