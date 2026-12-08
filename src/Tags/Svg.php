<?php

namespace Properti\Foundation\Tags;

use Illuminate\Support\Facades\File;
use Properti\Foundation\ServiceProvider;
use Statamic\Support\Str;
use Statamic\Tags\Svg as BaseSvg;

/**
 * Statamic's {{ svg }} tag, with the foundation's icons as a fallback.
 *
 * The core tag only looks in the site's resources/ and public/ folders. This
 * keeps that lookup (so a site can override an icon by adding
 * resources/svg/<name>.svg) and, if nothing is found there, falls back to the
 * package's resources/svg.
 */
class Svg extends BaseSvg
{
    protected static $handle = 'svg';

    public function index()
    {
        $src = (string) $this->params->get('src');

        if ($src !== '' && ! Str::startsWith(mb_strtolower(trim($src)), '<svg') && ! $this->existsInSite($src)) {
            $name = ltrim(Str::ensureRight($src, '.svg'), '/');
            $directory = ServiceProvider::path('resources/svg');

            // The core tag only resolves files inside its own cascade, which
            // includes resource_path() itself. Hand it a path relative to that,
            // so the file goes through exactly the same reading, sanitizing and
            // attribute handling as a site icon would.
            if (File::exists("{$directory}/{$name}") && Str::startsWith($directory, base_path().'/')) {
                $this->params->put('src', '../'.Str::after($directory, base_path().'/').'/'.$name);
            }
        }

        return parent::index();
    }

    private function existsInSite(string $src): bool
    {
        $name = Str::ensureRight($src, '.svg');

        foreach ([resource_path('svg'), resource_path(), public_path('svg'), public_path()] as $location) {
            if (File::exists($location.'/'.ltrim($name, '/'))) {
                return true;
            }
        }

        return false;
    }
}
