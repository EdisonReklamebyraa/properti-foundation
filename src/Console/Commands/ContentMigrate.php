<?php

namespace App\Console\Commands;

use App\Support\ContentMigration;
use App\Support\ContentMigrationLog;
use Illuminate\Console\Command;
use Illuminate\Support\Collection;
use RuntimeException;
use Throwable;

/**
 * Runs the pending content migrations in database/content-migrations/.
 *
 * The flat-file counterpart to `artisan migrate`: content isn't version
 * controlled, so blueprint changes that need existing content reshaped have
 * to run against the real data on every environment. Wired into composer's
 * post-install-cmd and post-update-cmd, so a deploy picks up new migrations
 * without anyone editing composer.json again — adding one means dropping a
 * dated file in database/content-migrations/, nothing else.
 */
class ContentMigrate extends Command
{
    protected $signature = 'content:migrate
        {--dry-run : Report what would change without saving anything}
        {--force : Run migrations again even if the log says they already ran}
        {--only=* : Run only these migrations (filename, with or without .php), regardless of the log}
        {--pending : List the migrations that would run, without running them}';

    protected $description = 'Runs pending content migrations against this environment\'s content files';

    public function handle(): int
    {
        $migrations = $this->discover();

        if ($migrations->isEmpty()) {
            $this->components->info('No content migrations found.');

            return self::SUCCESS;
        }

        $pending = $migrations->filter(fn (string $file) => $this->shouldRun($file))->values();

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
        $files = glob(database_path('content-migrations/*.php')) ?: [];

        // Sorted by filename so the date prefixes give a deterministic order,
        // the same way Laravel orders database migrations.
        sort($files);

        return collect($files)->map(fn (string $path) => basename($path));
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
            $migration = require database_path("content-migrations/{$file}");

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
