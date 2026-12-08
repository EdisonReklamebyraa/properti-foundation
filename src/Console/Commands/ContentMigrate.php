<?php

namespace Properti\Foundation\Console\Commands;

use Properti\Foundation\ContentMigrations\ContentMigration;
use Properti\Foundation\ContentMigrations\ContentMigrationLog;
use Illuminate\Console\Command;
use Illuminate\Support\Collection;
use RuntimeException;
use Throwable;

/**
 * Runs the pending content migrations shipped by the foundation package and
 * by the site itself (both in database/content-migrations/).
 *
 * The flat-file counterpart to `artisan migrate`: content isn't version
 * controlled, so blueprint changes that need existing content reshaped have
 * to run against the real data on every environment. Wired into composer's
 * post-install-cmd and post-update-cmd, so a deploy picks up new migrations
 * without anyone editing composer.json again — adding one means dropping a
 * dated file in database/content-migrations/, nothing else.
 *
 * Migrations that reshape content for a foundation blueprint/fieldset change
 * belong in the package, so every site gets them with `composer update`.
 * Migrations for a site's own blueprints belong in that site's repo. Both run
 * in one filename-ordered sequence and share the same per-environment log,
 * keyed by filename — so filenames must be unique across the two.
 */
class ContentMigrate extends Command
{
    protected $signature = 'content:migrate
        {--dry-run : Report what would change without saving anything}
        {--force : Run migrations again even if the log says they already ran}
        {--only=* : Run only these migrations (filename, with or without .php), regardless of the log}
        {--pending : List the migrations that would run, without running them}';

    protected $description = 'Runs pending content migrations against this environment\'s content files';

    private const DIRECTORY = 'content-migrations';

    /**
     * Filename => absolute path, for every migration discovered.
     *
     * @var array<string, string>
     */
    private array $paths = [];

    public function handle(): int
    {
        $pending = $this->discover()
            ->filter(fn (string $file) => $this->shouldRun($file))
            ->values();

        if ($pending->isEmpty()) {
            $this->components->info('Nothing to migrate.');

            return self::SUCCESS;
        }

        if ($this->option('pending')) {
            $this->components->info($pending->count().' content migration(s) pending:');
            $pending->each(fn (string $file) => $this->line("  {$file}"));

            return self::SUCCESS;
        }

        $dryRun = (bool) $this->option('dry-run');

        if ($dryRun) {
            $this->components->warn('Dry run — nothing will be saved and nothing will be logged.');
        }

        $failed = $pending->sum(fn (string $file) => $this->runMigration($file, $dryRun));

        $this->newLine();

        if ($failed > 0) {
            $this->components->error(
                "{$failed} error(s). The affected migrations were not logged and will be retried on the next run."
            );

            return self::FAILURE;
        }

        return self::SUCCESS;
    }

    /**
     * @return Collection<int, string>
     */
    private function discover(): Collection
    {
        $this->paths = [];

        foreach (static::directories() as $directory) {
            foreach (glob($directory.'/*.php') ?: [] as $path) {
                $file = basename($path);

                // The log is keyed by filename, so two migrations with the same
                // name would be indistinguishable. Fail loudly instead of
                // silently running only one of them.
                if (isset($this->paths[$file])) {
                    throw new RuntimeException(
                        "Content migration [{$file}] exists in both {$this->paths[$file]} and {$path}. Rename the site's copy."
                    );
                }

                $this->paths[$file] = $path;
            }
        }

        // Sorted by filename so the date prefixes give a deterministic order
        // across package and site, the same way Laravel orders database
        // migrations.
        $files = array_keys($this->paths);
        sort($files);

        return collect($files);
    }

    /**
     * Package migrations first, then the site's own.
     *
     * @return array<int, string>
     */
    public static function directories(): array
    {
        return [
            dirname(__DIR__, 3).'/database/'.self::DIRECTORY,
            database_path(self::DIRECTORY),
        ];
    }

    private function shouldRun(string $file): bool
    {
        if ($only = $this->option('only')) {
            return collect($only)
                ->map(fn (string $name) => str_ends_with($name, '.php') ? $name : "{$name}.php")
                ->contains($file);
        }

        return $this->option('force') || ! ContentMigrationLog::hasRun($file);
    }

    /**
     * @return int Number of failures, so the caller can sum them.
     */
    private function runMigration(string $file, bool $dryRun): int
    {
        $this->newLine();
        $this->line("<fg=yellow>Migrating:</> {$file}");

        $start = microtime(true);

        try {
            $migration = require $this->paths[$file];

            if (! $migration instanceof ContentMigration) {
                throw new RuntimeException(
                    "{$file} must return an instance of ".ContentMigration::class.'.'
                );
            }

            $migration->run($this->output, $dryRun);
        } catch (Throwable $e) {
            $this->line("<fg=red>Failed:</>    {$file} — {$e->getMessage()}");

            return 1;
        }

        $this->line(sprintf(
            '%s %s <fg=gray>(%d scanned, %d %s, %d failed, %sms)</>',
            $migration->failed() > 0
                ? '<fg=red>Incomplete:</>'
                : '<fg=green>Migrated:</>  ',
            $file,
            $migration->scanned(),
            $migration->changed(),
            $dryRun ? 'would change' : 'changed',
            $migration->failed(),
            number_format((microtime(true) - $start) * 1000),
        ));

        // A migration that hit errors stays out of the log so the next run
        // retries it, rather than recording it as done while some entries were
        // never migrated.
        if ($migration->failed() > 0) {
            return $migration->failed();
        }

        if ($dryRun) {
            return 0;
        }

        // Nothing scanned means there was no content here to be authoritative
        // about — a fresh clone runs composer install before any content has
        // been synced down. Logging that would mark the migration done and
        // leave the content that arrives later un-migrated forever, so leave
        // it pending instead; a no-op re-scan next deploy is the cheap option.
        if ($migration->scanned() === 0) {
            $this->line('  <fg=yellow>No entries found — leaving pending until there is content to migrate.</>');

            return 0;
        }

        ContentMigrationLog::markAsRun($file);

        return 0;
    }
}
