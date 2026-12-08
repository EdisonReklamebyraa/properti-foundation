<?php

namespace Properti\Foundation\ContentMigrations;

use Closure;
use Illuminate\Console\OutputStyle;
use Statamic\Contracts\Entries\Entry;
use Statamic\Facades\Collection;
use Statamic\Facades\Entry as Entries;
use Throwable;

/**
 * Base class for a one-off content migration.
 *
 * Content files aren't version controlled (see .gitignore), so a blueprint
 * change that needs existing content reshaped can't ride along in the commit
 * — it has to run against the real data on each environment. These are the
 * flat-file equivalent of database/migrations: dated files in
 * database/content-migrations/, run by `content:migrate`, recorded
 * per-environment by ContentMigrationLog.
 *
 * Add one by dropping a file there that returns an anonymous subclass:
 *
 *     return new class extends ContentMigration
 *     {
 *         public function up(): void
 *         {
 *             $this->eachEntry(function ($entry) {
 *                 // return true if you changed something, false to skip
 *             }, collections: ['articles']);
 *         }
 *     };
 *
 * Always make the transform idempotent — only ever touch data still in the
 * old shape. The log keeps a normal deploy from re-scanning, but --force or
 * a half-failed run can both mean a second pass.
 *
 * @see \Properti\Foundation\Console\Commands\ContentMigrate
 */
abstract class ContentMigration
{
    protected OutputStyle $output;

    protected bool $dryRun = false;

    private int $scanned = 0;

    private int $changed = 0;

    private int $failed = 0;

    /**
     * The transform. Entry-walking migrations should use eachEntry(), which
     * handles iteration, saving, counting and per-entry error isolation.
     * Anything else is fair game — just report problems through fail() so the
     * runner knows not to mark this migration as done.
     */
    abstract public function up(): void;

    public function run(OutputStyle $output, bool $dryRun): void
    {
        $this->output = $output;
        $this->dryRun = $dryRun;

        $this->up();
    }

    /**
     * Walks entries one at a time, saving any the callback reports as changed.
     *
     * @param  Closure(Entry): bool  $callback  Returns true if it changed the entry.
     * @param  array<string>|null  $collections  Defaults to every collection.
     */
    protected function eachEntry(Closure $callback, ?array $collections = null): void
    {
        $handles = $collections ?? Collection::handles()->all();

        foreach ($handles as $handle) {
            // Snapshot the ids up front. Statamic's lazy()/chunk() page through
            // the Stache by re-running the query for each chunk, so saving
            // while iterating can shift entries between pages and skip or
            // repeat them. A fixed id list can't move under us, and only one
            // entry is hydrated at a time — unlike Entry::all(), which pulls
            // every collection into memory at once.
            try {
                $ids = Entries::query()->where('collection', $handle)->pluck('id');
            } catch (Throwable $e) {
                // Don't let one unreadable collection abort the whole run —
                // count it as a failure so the migration stays pending, and
                // carry on with the rest.
                $this->fail("could not query collection [{$handle}]: {$e->getMessage()}");

                continue;
            }

            foreach ($ids as $id) {
                if (! $entry = Entries::find($id)) {
                    continue;
                }

                $this->scanned++;

                try {
                    if (! $callback($entry)) {
                        continue;
                    }

                    $this->changed++;

                    if (! $this->dryRun) {
                        $entry->saveQuietly();
                    }

                    $this->line(sprintf(
                        '%s %s (%s)',
                        $this->dryRun ? 'would migrate' : 'migrated',
                        $entry->id(),
                        $handle
                    ));
                } catch (Throwable $e) {
                    $this->fail("{$entry->id()} ({$handle}): {$e->getMessage()}");
                }
            }
        }
    }

    /**
     * Records a failure. A migration that reports any failure is left out of
     * the log, so the next deploy retries it rather than silently skipping
     * content that never got migrated.
     */
    protected function fail(string $message): void
    {
        $this->failed++;

        $this->output->writeln("  <fg=red>failed</> {$message}");
    }

    protected function line(string $message): void
    {
        $this->output->writeln("  <fg=gray>{$message}</>");
    }

    public function scanned(): int
    {
        return $this->scanned;
    }

    public function changed(): int
    {
        return $this->changed;
    }

    public function failed(): int
    {
        return $this->failed;
    }
}
