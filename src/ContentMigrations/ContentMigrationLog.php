<?php

namespace Properti\Foundation\ContentMigrations;

/**
 * Per-environment record of which content migrations have already run, so a
 * normal deploy doesn't re-scan every entry once an environment is up to date.
 *
 * The log lives outside git (see .gitignore) because it's inherently
 * per-environment — local, staging and production each need their own record
 * of what's been migrated.
 */
class ContentMigrationLog
{
    private const PATH = 'content-migrations-log.json';

    public static function hasRun(string $migration): bool
    {
        return in_array($migration, static::executed(), true);
    }

    public static function markAsRun(string $migration): void
    {
        $executed = static::executed();

        if (in_array($migration, $executed, true)) {
            return;
        }

        $executed[] = $migration;

        static::write($executed);
    }

    /**
     * @return array<string>
     */
    private static function executed(): array
    {
        $path = static::path();

        if (! file_exists($path)) {
            return [];
        }

        return json_decode(file_get_contents($path), true) ?: [];
    }

    private static function path(): string
    {
        return storage_path('app/'.self::PATH);
    }

    /**
     * @param  array<string>  $executed
     */
    private static function write(array $executed): void
    {
        $path = static::path();

        if (! is_dir(dirname($path))) {
            mkdir(dirname($path), 0755, true);
        }

        file_put_contents($path, json_encode($executed, JSON_PRETTY_PRINT));
    }
}
