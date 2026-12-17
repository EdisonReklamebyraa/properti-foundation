<?php

namespace Properti\Foundation;

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\View;
use Statamic\Facades\Icon;
use Statamic\Providers\AddonServiceProvider;
use Statamic\Statamic;

/**
 * Wires the foundation into a site.
 *
 * Everything here is registered as a *fallback* so a site can override any
 * piece through the normal Laravel/Statamic mechanisms, without editing the
 * package:
 *
 *  - Views:        resources/views/<same path> in the site wins. The originals
 *                  stay reachable as foundation::<path>.
 *  - Fieldsets:    foundation::<handle>. Editing one in the CP saves an override
 *                  to resources/fieldsets/vendor/foundation/<handle>.yaml.
 *  - Translations: foundation::properti.<key>. The site's
 *                  resources/lang/<locale>/properti.php wins per key (that's the
 *                  file the Translation Manager edits; `properti:install` copies
 *                  the foundation's strings into it). Laravel's
 *                  resources/lang/vendor/foundation/<locale>/properti.php still
 *                  works too, under it.
 *                  JSON (CP label) strings: the site's resources/lang/<locale>.json wins.
 *  - SVGs:         resources/svg/<name>.svg in the site wins.
 *
 * Blueprints, collections, global sets, navigation, taxonomies, forms and the
 * site's entry points can't be served from here, because Statamic only reads
 * them from the site. They ship in stubs/ and `php artisan properti:install`
 * writes them into the site.
 *
 * Modifiers, dictionaries, tags and commands are autoloaded from src/ by
 * Statamic's AddonServiceProvider.
 */
class ServiceProvider extends AddonServiceProvider
{
    protected $fieldsetNamespace = 'foundation';

    protected $viewNamespace = 'foundation';

    public function bootAddon()
    {
        // Append (not prepend) so the site's resources/views is searched first.
        // This keeps entry templates, layouts and {{ partial:... }} calls
        // unnamespaced, and lets a site override any of them by dropping a file
        // at the same relative path.
        View::addLocation(static::path('resources/views'));

        // Icons for the `icon` fields in the foundation's fieldsets (`set: properti`).
        Icon::register('properti', static::path('resources/svg/icons'));

        // The site's own JSON files are loaded after these, so they win.
        $this->loadJsonTranslationsFrom(static::path('lang'));

        $this->app->booted(fn () => $this->loadSiteTranslations());

        // The site builds the CP script (resources/js/cp.js, which imports
        // the foundation's) with its own Vite config, so it's served from the
        // site's build directory.
        Statamic::vite('app', [
            'resources/js/cp.js',
        ]);
    }

    /**
     * Lays the site's resources/lang/<locale>/properti.php over
     * foundation::properti, key by key, so a string edited in the site (or in
     * the Translation Manager) wins and anything missing or left empty there
     * falls back to the foundation's.
     */
    private function loadSiteTranslations(): void
    {
        $translator = $this->app['translator'];

        foreach (glob(lang_path('*/properti.php')) ?: [] as $file) {
            $locale = basename(dirname($file));
            $lines = require $file;

            if (! is_array($lines)) {
                continue;
            }

            // Load the foundation's (and any vendor/ override) first: once a
            // group is marked as loaded, the translator won't read it again.
            $translator->load('foundation', 'properti', $locale);

            $translator->addLines(
                collect(Arr::dot($lines))
                    ->filter(fn ($line) => is_string($line) && $line !== '')
                    ->mapWithKeys(fn ($line, $key) => ["properti.{$key}" => $line])
                    ->all(),
                $locale,
                'foundation',
            );
        }
    }

    public static function path(string $path = ''): string
    {
        return rtrim(dirname(__DIR__).'/'.ltrim($path, '/'), '/');
    }
}
