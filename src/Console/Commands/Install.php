<?php

namespace Properti\Foundation\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Properti\Foundation\ServiceProvider;
use Statamic\Facades\GlobalSet;
use Statamic\Facades\Site;
use Statamic\Facades\Stache;

/**
 * Installs and updates the site-level files every Properti site needs.
 *
 * Statamic only reads blueprints, collections, global sets, navigation,
 * taxonomies and forms from the site's own folders, so the package can't serve
 * them from vendor/ the way it serves views and fieldsets. Instead they ship as
 * stubs (in stubs/, mirroring the site's layout) and this command writes them
 * into the site, where they're committed like any other file.
 *
 * Each run, per stub:
 *  - missing in the site          → created
 *  - same as the stub             → left alone
 *  - unchanged since we last wrote it (per the manifest) → updated
 *  - changed in the site          → skipped and reported, unless --force or
 *                                   --overwrite=<path>
 *
 * The manifest (properti-foundation.json in the site root, committed) records
 * the hash of what was last installed, which is how a file the site edited is
 * told apart from one that is simply out of date.
 *
 * Runs on `composer update` (see the site's composer.json), so a developer
 * bumping the package gets the new files in the same diff as composer.lock.
 */
class Install extends Command
{
    protected $signature = 'properti:install
        {--new-site : Set up a fresh Statamic install: remove its starter views and home page, then install everything}
        {--dry-run : Show what would change without writing anything}
        {--force : Overwrite every file that differs, including files changed in the site}
        {--overwrite=* : Overwrite these files (path relative to the site root) even if changed in the site}';

    protected $description = 'Installs or updates the Properti foundation\'s blueprints, collections, globals and other site files';

    private const MANIFEST = 'properti-foundation.json';

    /**
     * What `composer create-project statamic/statamic` ships that would get in
     * the way: site views win over the foundation's, so the starter layout and
     * templates would hide Properti's.
     */
    private const STARTER_FILES = [
        'resources/views/layout.antlers.html',
        'resources/views/default.antlers.html',
        'resources/views/home.antlers.html',
        'resources/views/errors/404.antlers.html',
        'content/collections/pages/home.md',
        'content/trees/collections/pages.yaml',
    ];

    /** @var array<string, string> */
    private array $manifest = [];

    /** @var array<string, array<int, string>> */
    private array $report = ['created' => [], 'updated' => [], 'skipped' => [], 'orphaned' => []];

    public function handle(): int
    {
        $this->manifest = $this->readManifest();
        $dryRun = (bool) $this->option('dry-run');
        $installed = [];

        if ($this->option('new-site') && ! $this->prepareNewSite($dryRun)) {
            return self::FAILURE;
        }

        foreach ($this->stubs() as $relative => $source) {
            $contents = File::get($source);
            $hash = $this->hash($contents);
            $target = base_path($relative);

            if (! File::exists($target)) {
                $this->write($target, $contents, $dryRun);
                $this->report['created'][] = $relative;
                $installed[$relative] = $hash;

                continue;
            }

            $current = $this->hash(File::get($target));

            if ($current === $hash) {
                $installed[$relative] = $hash;

                continue;
            }

            $untouched = ($this->manifest[$relative] ?? null) === $current;

            if ($untouched || $this->shouldOverwrite($relative)) {
                $this->write($target, $contents, $dryRun);
                $this->report['updated'][] = $relative;
                $installed[$relative] = $hash;

                continue;
            }

            // Keep recording what we last installed, so the file stays
            // "changed in the site" rather than being adopted as ours.
            $this->report['skipped'][] = $relative;

            if (isset($this->manifest[$relative])) {
                $installed[$relative] = $this->manifest[$relative];
            }
        }

        // Files we installed before that the package no longer ships. Never
        // deleted automatically: the site may still use them.
        foreach (array_keys($this->manifest) as $relative) {
            if (! isset($installed[$relative]) && ! in_array($relative, $this->report['skipped'], true)) {
                $this->report['orphaned'][] = $relative;
            }
        }

        $this->syncTranslations($dryRun);
        $changed = $this->mergeJsonFiles($dryRun);

        if ($this->updateEnvFile('.env.example', $this->exampleEnv(), $dryRun)) {
            $changed[] = '.env.example';
        }

        if ($this->option('new-site') && $this->updateEnvFile('.env', ['STATAMIC_PRO_ENABLED' => 'true'], $dryRun)) {
            $changed[] = '.env';
        }

        if (! $dryRun) {
            ksort($installed);
            $this->writeManifest($installed);

            if ($this->report['created'] || $this->report['updated']) {
                Stache::clear();
            }

            array_push($this->report['created'], ...$this->ensureGlobalLocalizations());
        }

        $this->summarise($dryRun, $changed);

        return self::SUCCESS;
    }

    /**
     * @return array<string, string> relative site path => absolute stub path
     */
    private function stubs(): array
    {
        $root = ServiceProvider::path('stubs');
        $stubs = [];

        foreach (File::allFiles($root, true) as $file) {
            $relative = str_replace(DIRECTORY_SEPARATOR, '/', $file->getRelativePathname());

            // Dotfiles can't ship under their real name (a stub .gitignore
            // would apply to the package itself), so they're stored as
            // "dot-<name>".
            $relative = preg_replace('#(^|/)dot-#', '$1.', $relative);

            $stubs[$relative] = $file->getPathname();
        }

        ksort($stubs);

        return $stubs;
    }

    private function shouldOverwrite(string $relative): bool
    {
        return $this->option('force')
            || $this->option('new-site')
            || in_array($relative, $this->option('overwrite'), true);
    }

    private function prepareNewSite(bool $dryRun): bool
    {
        if (File::exists(base_path(self::MANIFEST))) {
            $this->components->error('This site already has the foundation installed (properti-foundation.json exists). --new-site is only for a fresh Statamic install.');

            return false;
        }

        foreach (self::STARTER_FILES as $relative) {
            if (File::exists($path = base_path($relative))) {
                if (! $dryRun) {
                    File::delete($path);
                }

                $this->line('  <fg=yellow>'.($dryRun ? 'Would remove' : 'Removed')." Statamic starter file</> {$relative}");
            }
        }

        return true;
    }

    /**
     * Site views that take precedence over a foundation view of the same
     * name. Deliberate overrides are fine, but they should be known.
     *
     * @return array<int, string>
     */
    private function overriddenViews(): array
    {
        $package = ServiceProvider::path('resources/views');
        $site = resource_path('views');

        if (! File::isDirectory($site)) {
            return [];
        }

        return collect(File::allFiles($site))
            ->map(fn ($file) => str_replace(DIRECTORY_SEPARATOR, '/', $file->getRelativePathname()))
            ->filter(fn ($relative) => File::exists("{$package}/{$relative}"))
            ->map(fn ($relative) => "resources/views/{$relative}")
            ->values()
            ->all();
    }

    private function write(string $target, string $contents, bool $dryRun): void
    {
        if ($dryRun) {
            return;
        }

        File::ensureDirectoryExists(dirname($target));
        File::put($target, $contents);
    }

    private function hash(string $contents): string
    {
        // Normalise line endings so a checkout with CRLF doesn't look edited.
        return sha1(str_replace("\r\n", "\n", $contents));
    }

    /**
     * Adds what the foundation needs to the site's composer.json scripts and
     * package.json dependencies, without touching anything else in them.
     *
     * @return array<int, string> the files that changed
     */
    private function mergeJsonFiles(bool $dryRun): array
    {
        $composer = $this->mergeJson('composer.json', function (object $json) {
            $json->scripts ??= new \stdClass;

            // properti:install first, so a content migration in the same
            // release can rely on the blueprints it installs.
            $this->ensureScripts($json->scripts, 'post-update-cmd', [
                '@php artisan properti:install --ansi',
                '@php artisan content:migrate --ansi',
            ]);

            $this->ensureScripts($json->scripts, 'post-install-cmd', [
                '@php artisan content:migrate --ansi',
            ]);
        }, $dryRun);

        $package = $this->mergeJson('package.json', function (object $json) {
            $required = json_decode(File::get(ServiceProvider::path('package.json')), true);

            foreach (['dependencies', 'devDependencies'] as $section) {
                $other = $section === 'dependencies' ? 'devDependencies' : 'dependencies';

                foreach ($required['siteRequires'][$section] ?? [] as $name => $version) {
                    // Leave a version the site already pins alone, wherever
                    // it pins it.
                    if (isset($json->{$section}->{$name}) || isset($json->{$other}->{$name})) {
                        continue;
                    }

                    $json->{$section} ??= new \stdClass;
                    $json->{$section}->{$name} = $version;

                    $sorted = (array) $json->{$section};
                    ksort($sorted);
                    $json->{$section} = (object) $sorted;
                }
            }
        }, $dryRun);

        return array_values(array_filter([$composer, $package]));
    }

    /**
     * A global set is only editable in a site that has a values file for it
     * (content/globals/<site>/<handle>.yaml), so give each foundation global
     * set one in every site that lacks it. Values are content: these files are
     * only ever created, never updated or tracked in the manifest.
     *
     * @return array<int, string> the files created
     */
    private function ensureGlobalLocalizations(): array
    {
        $created = [];
        $default = Site::default()->handle();

        foreach (File::glob(ServiceProvider::path('stubs/content/globals/*.yaml')) as $stub) {
            $handle = pathinfo($stub, PATHINFO_FILENAME);

            if (! $set = GlobalSet::find($handle)) {
                continue;
            }

            foreach (Site::all() as $site) {
                if ($set->in($site->handle())) {
                    continue;
                }

                $localization = $set->makeLocalization($site->handle());

                if ($site->handle() !== $default) {
                    $localization->origin($default);
                }

                $set->addLocalization($localization);
                $created[] = "content/globals/{$site->handle()}/{$handle}.yaml";
            }

            $set->save();
        }

        return $created;
    }

    /**
     * What every Properti site's .env.example must say. Pro is required for
     * multisite (nb/en/de). Git automation is off locally; each server turns
     * it on so CP edits are committed and pushed to the site's repo.
     *
     * @return array<string, string|array{0: string, 1: bool}>
     */
    private function exampleEnv(): array
    {
        return [
            'STATAMIC_PRO_ENABLED' => 'true',
            'STATAMIC_GIT_ENABLED' => ['false', false],
            'STATAMIC_GIT_PUSH' => ['true', false],
        ];
    }

    /**
     * Sets KEY=value lines in an env file. A value given as [value, false]
     * is only added when the key is missing, never changed.
     *
     * @param  array<string, string|array{0: string, 1: bool}>  $values
     */
    private function updateEnvFile(string $relative, array $values, bool $dryRun): bool
    {
        $path = base_path($relative);

        if (! File::exists($path)) {
            return false;
        }

        $original = File::get($path);
        $contents = $original;

        foreach ($values as $key => $value) {
            [$value, $overwrite] = is_array($value) ? $value : [$value, true];
            $pattern = '/^'.preg_quote($key, '/').'=.*$/m';

            if (preg_match($pattern, $contents)) {
                if ($overwrite) {
                    $contents = preg_replace($pattern, "{$key}={$value}", $contents);
                }

                continue;
            }

            // Add it after the last line of the same prefix (STATAMIC_...)
            // so related settings stay together; otherwise at the end.
            $prefix = strstr($key, '_', true) ?: $key;

            if (preg_match_all('/^'.preg_quote($prefix, '/').'_[A-Z0-9_]*=.*$/m', $contents, $m, PREG_OFFSET_CAPTURE)) {
                [$line, $offset] = end($m[0]);
                $at = $offset + strlen($line);
                $contents = substr($contents, 0, $at)."\n{$key}={$value}".substr($contents, $at);
            } else {
                $contents = rtrim($contents, "\n")."\n{$key}={$value}\n";
            }
        }

        if ($contents === $original) {
            return false;
        }

        if (! $dryRun) {
            File::put($path, $contents);
        }

        return true;
    }

    /**
     * Makes sure each command is in the script list, in the given order
     * relative to each other, inserting a missing one before the next one
     * that is already there.
     *
     * @param  array<int, string>  $commands
     */
    private function ensureScripts(object $scripts, string $event, array $commands): void
    {
        $existing = array_values((array) ($scripts->{$event} ?? []));

        foreach ($commands as $i => $command) {
            if (in_array($command, $existing, true)) {
                continue;
            }

            $position = count($existing);

            foreach (array_slice($commands, $i + 1) as $later) {
                if (($found = array_search($later, $existing, true)) !== false) {
                    $position = $found;

                    break;
                }
            }

            array_splice($existing, $position, 0, [$command]);
        }

        $scripts->{$event} = $existing;
    }

    /**
     * Decodes to objects, not arrays, so empty {} stays {} on the way back,
     * and keeps the file's own indentation so the diff shows only what was
     * added.
     */
    private function mergeJson(string $relative, callable $merge, bool $dryRun): ?string
    {
        $path = base_path($relative);

        if (! File::exists($path)) {
            return null;
        }

        $original = File::get($path);
        $json = json_decode($original);

        if (! is_object($json)) {
            $this->components->warn("Could not parse {$relative}, left it alone.");

            return null;
        }

        $before = json_encode($json);
        $merge($json);

        if (json_encode($json) === $before) {
            return null;
        }

        $encoded = json_encode($json, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        preg_match('/^\{\R([ \t]+)/', $original, $match);
        $indent = $match[1] ?? '    ';

        if ($indent !== '    ') {
            $encoded = preg_replace_callback('/^((?:    )+)/m', fn ($m) => str_repeat($indent, strlen($m[1]) / 4), $encoded);
        }

        if (! $dryRun) {
            File::put($path, $encoded."\n");
        }

        return $relative;
    }

    /**
     * @return array<string, string>
     */
    /**
     * Copies the foundation's lang/<locale>/properti.php into the site's
     * lang path, where the Translation Manager can edit it and where it wins
     * over the foundation's (see ServiceProvider::loadSiteTranslations).
     *
     * The site owns these files, so they aren't in the manifest: a missing
     * file is created and keys the foundation added since are appended, but a
     * string already in the site is never changed. A site that overrode
     * strings the Laravel way (lang/vendor/foundation/<locale>/properti.php)
     * gets those values in the new file, so nothing on the page changes.
     */
    private function syncTranslations(bool $dryRun): void
    {
        foreach (glob(ServiceProvider::path('lang/*/properti.php')) ?: [] as $source) {
            $locale = basename(dirname($source));
            $strings = require $source;

            if (! is_array($strings)) {
                continue;
            }

            if (File::exists($override = lang_path("vendor/foundation/{$locale}/properti.php"))) {
                $strings = array_replace($strings, (array) require $override);
            }

            $target = lang_path("{$locale}/properti.php");
            $site = File::exists($target) ? require $target : [];

            if (! is_array($site)) {
                continue;
            }

            $missing = array_diff_key($strings, $site);

            if (File::exists($target) && ! $missing) {
                continue;
            }

            $this->report[File::exists($target) ? 'updated' : 'created'][] = ltrim(str_replace(base_path(), '', $target), '/');
            $this->write($target, $this->exportTranslations($site + $missing), $dryRun);
        }
    }

    /**
     * @param  array<string, mixed>  $strings
     */
    private function exportTranslations(array $strings): string
    {
        $lines = collect($strings)
            ->map(fn ($value, $key) => '    '.var_export((string) $key, true).' => '.var_export($value, true).',')
            ->implode("\n");

        return "<?php\n\n// Edited in the Translation Manager (Tools) or by hand. Wins over the\n// Properti foundation's strings; keys missing here fall back to them.\n// `php artisan properti:install` appends keys the foundation adds.\n\nreturn [\n{$lines}\n];\n";
    }

    private function readManifest(): array
    {
        $path = base_path(self::MANIFEST);

        if (! File::exists($path)) {
            return [];
        }

        return json_decode(File::get($path), true)['files'] ?? [];
    }

    /**
     * @param  array<string, string>  $files
     */
    private function writeManifest(array $files): void
    {
        File::put(base_path(self::MANIFEST), json_encode([
            '_readme' => 'Written by `php artisan properti:install`: what the foundation last installed, so it can tell a file the site changed from one that is out of date. Commit this file and don\'t edit it.',
            'files' => $files,
        ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)."\n");
    }

    /**
     * @param  array<int, string>  $merged
     */
    private function summarise(bool $dryRun, array $merged): void
    {
        $verb = fn (string $done, string $would) => $dryRun ? $would : $done;

        $sections = [
            'created' => $verb('Created', 'Would create'),
            'updated' => $verb('Updated', 'Would update'),
        ];

        foreach ($sections as $key => $label) {
            foreach ($this->report[$key] as $file) {
                $this->line("  <fg=green>{$label}</> {$file}");
            }
        }

        foreach ($merged as $file) {
            $this->line('  <fg=green>'.$verb('Added foundation settings to', 'Would add foundation settings to')."</> {$file}");
        }

        if ($this->report['skipped']) {
            $this->newLine();
            $this->components->warn('Changed in this site, so not updated. Compare with the package\'s stubs/ and merge by hand, or overwrite with --overwrite=<path>:');

            foreach ($this->report['skipped'] as $file) {
                $this->line("  {$file}");
            }
        }

        if ($this->report['orphaned']) {
            $this->newLine();
            $this->components->warn('No longer provided by the foundation (left in place, delete if unused):');

            foreach ($this->report['orphaned'] as $file) {
                $this->line("  {$file}");
            }
        }

        if ($overrides = $this->overriddenViews()) {
            $this->newLine();
            $this->components->warn('These site views override the foundation\'s (they win, and won\'t get foundation updates):');

            foreach ($overrides as $file) {
                $this->line("  {$file}");
            }
        }

        $touched = count($this->report['created']) + count($this->report['updated']) + count($merged);

        $this->newLine();

        if ($touched === 0) {
            $this->components->info('Foundation files are up to date.');
        } elseif ($dryRun) {
            $this->components->info("{$touched} file(s) would change.");
        } else {
            $this->components->info("{$touched} file(s) changed. Review and commit them with composer.lock.");
        }
    }
}
