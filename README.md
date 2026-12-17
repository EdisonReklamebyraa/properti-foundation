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

Things Statamic only reads from the site itself (blueprints, collection and
global set definitions, navigation, taxonomies, forms, `sites.yaml`, a few
`config/statamic` files, the Vite/CSS/JS entry points and `.gitignore`) ship
in `stubs/` and are written into the site by `php artisan properti:install`.
See [Site files](#site-files-propertiinstall).

What only the **site** repo holds: `.env`, its content (entries, globals,
navigation trees, assets, users), any overrides, and site-only code.

## Use case 1: cloning a site

A site repo contains everything: code, blueprints, content and assets.

```sh
git clone https://github.com/EdisonReklamebyraa/<site>.git && cd <site>
composer install
cp .env.example .env && php artisan key:generate   # then add STATAMIC_LICENSE_KEY
npm ci && npm run build
```

On the server, editors' CP changes are committed (as `[BOT]`) and pushed back
to the repo by Statamic's git automation, so `git pull` gets them locally. Set
in the server's `.env`:

```
STATAMIC_GIT_ENABLED=true
STATAMIC_GIT_PUSH=true
```

The server must be able to push to the site repo (a deploy key with write
access), and the deploy script should skip `[BOT]` commits so a pushed CP edit
doesn't trigger a deploy of itself.

Only form submissions (`storage/forms`, personal data) and the per-environment
content-migration log stay out of git.

## Use case 2: a new site

```sh
composer create-project statamic/statamic <site> && cd <site>
composer config repositories.foundation '{"type": "vcs", "url": "https://github.com/EdisonReklamebyraa/properti-foundation.git", "no-api": true}'
composer config repositories.style-preview '{"type": "vcs", "url": "https://github.com/EdisonReklamebyraa/properti-style-preview.git", "no-api": true}'
composer config repositories.imagemap '{"type": "vcs", "url": "https://github.com/EdisonReklamebyraa/properti-imagemap.git", "no-api": true}'
composer config repositories.pinpoint '{"type": "vcs", "url": "https://github.com/EdisonReklamebyraa/properti-pinpoint.git", "no-api": true}'
composer require properti/foundation
php artisan properti:install --new-site
npm install && npm run build
```

The four repositories aren't on Packagist, so Composer must be told where
they are; `properti/foundation` then brings in `properti/style-preview`,
`properti/imagemap` and `properti/pinpoint` (fieldtypes its fieldsets use) by
itself.

`--new-site` removes Statamic's starter views and home page (they would hide
the foundation's), installs every stub, adds the foundation's Composer scripts
and npm dependencies, and turns on Statamic Pro (needed for nb/en/de). Then
`git init`, commit, and push to the site's new repo.

## Use case 3: changing the foundation

1. Work in a clone of this repo. To try a change in a site before releasing,
   point the site at your clone:
   ```sh
   composer config repositories.foundation-local '{"type": "path", "url": "../properti-foundation", "options": {"symlink": true}}'
   composer require properti/foundation:@dev
   ```
   (Undo both before committing the site.)
2. Make the change:
   - templates, module fieldsets, JS/CSS, icons, translations: edit them here
   - blueprints, a new global set, collection, navigation, form, config: add
     or edit the file under `stubs/` (same path as in a site)
   - content that must be reshaped: add a dated migration in
     `database/content-migrations/`
3. Update `CHANGELOG.md`, commit, tag and push:
   `git tag v2.0.1 && git push && git push --tags`
4. In each site: `composer update properti/foundation`. This runs
   `properti:install` (updates site files) and `content:migrate`. Review the
   diff, commit with `composer.lock`, push. The deploy then runs
   `composer install`, which installs exactly that version.

Note: `composer install` on its own never upgrades. It installs what
`composer.lock` says. The upgrade is the `composer update` in step 4.

## Site files (`properti:install`)

For each file in `stubs/`, the command:

- **creates** it if the site doesn't have it
- **updates** it if the site hasn't changed it since the last install
- **skips and lists** it if the site has changed it (merge by hand, or
  `--overwrite=<path>` / `--force`)

It knows which is which from `properti-foundation.json` in the site root, which
records what it last installed. Commit that file. It never deletes a site
file; files the foundation stops shipping are listed. It also warns about site
views that override foundation views.

Options: `--dry-run`, `--force`, `--overwrite=<path>`, `--new-site`.

## Overriding in a site

Never edit files in `vendor/`. Use the extension points instead:

- **A view**: copy it to the same path under the site's `resources/views/`
  (e.g. `resources/views/modules/hero.antlers.html`). To wrap rather than
  replace, include the original as `{{ partial:foundation::modules/hero }}`.
- **A fieldset**: edit it in the CP. Statamic saves the change to
  `resources/fieldsets/vendor/foundation/<handle>.yaml` in the site and uses
  that instead. Use "Reset" in the CP to go back to the package's version.
- **A translation**: edit it in the Translation Manager (Tools), or by hand in
  the site's `resources/lang/<locale>/properti.php`. `properti:install` copies
  the foundation's strings there and appends keys added later; a key that is
  missing or empty there falls back to the foundation's. (The Laravel way,
  `resources/lang/vendor/foundation/<locale>/properti.php`, still works, under
  it.) CP labels: the site's `resources/lang/<locale>.json`.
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
