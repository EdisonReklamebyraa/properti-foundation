<?php

namespace App\Support;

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

    /**
     * Transitional: the first version of this tooling was a single
     * purpose-built command that logged itself by command name to its own
     * file. Map that entry onto the migration file it became, so environments
     * that already ran it don't re-scan on the deploy that introduces the
     * generic runner. Safe to delete once every environment has deployed
     * past this — the migrations are idempotent, so the worst a lost entry
     * costs is one wasted scan.
     */
    private const LEGACY_PATH = 'content-modifications-log.json';

    private const LEGACY_NAMES = [
        'content:migrate-2026-09-article-blueprint' => '2026_09_01_article_blueprint.php',
    ];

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
    public static function executed(): array
    {
        $path = static::path();

        if (! file_exists($path)) {
            return static::legacyExecuted();
        }

        return json_decode(file_get_contents($path), true) ?: [];
    }

    /**
     * @return array<string>
     */
    private static function legacyExecuted(): array
    {
        $path = storage_path('app/'.self::LEGACY_PATH);

        if (! file_exists($path)) {
            return [];
        }

        $legacy = json_decode(file_get_contents($path), true) ?: [];

        return array_values(array_unique(array_map(
            fn ($name) => self::LEGACY_NAMES[$name] ?? $name,
            $legacy
        )));
    }

    private static function path(): string
    {
        return storage_path('app/'.self::PATH);
    }

    private static function write(array $executed): void
    {
        $path = static::path();

        if (! is_dir(dirname($path))) {
            mkdir(dirname($path), 0755, true);
        }

        file_put_contents($path, json_encode($executed, JSON_PRETTY_PRINT));
    }
}
