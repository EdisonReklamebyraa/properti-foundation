<?php

namespace Properti\Foundation;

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
 *  - Translations: foundation::properti.<key>; override per key in
 *                  resources/lang/vendor/foundation/<locale>/properti.php.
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

        // The site builds the CP script (resources/js/cp.js, which imports
        // the foundation's) with its own Vite config, so it's served from the
        // site's build directory.
        Statamic::vite('app', [
            'resources/js/cp.js',
        ]);
    }

    public static function path(string $path = ''): string
    {
        return rtrim(dirname(__DIR__).'/'.ltrim($path, '/'), '/');
    }
}
