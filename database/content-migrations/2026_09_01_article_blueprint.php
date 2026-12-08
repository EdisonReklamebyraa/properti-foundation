<?php

use Properti\Foundation\ContentMigrations\ContentMigration;
use Illuminate\Support\Str;
use Statamic\Contracts\Entries\Entry;

/**
 * Sep 2026 article blueprint restructure:
 *
 *  - The article "content" field changed from a replicator to a bard field
 *    with sets. The old "text_content" set (lead + block_content) no longer
 *    exists; its paragraphs are spliced directly into the bard doc.
 *  - Every "media_source" field (used by the shared "media" set, on both
 *    articles and pages) changed from a multi-asset field into a replicator
 *    of {image, caption} rows.
 *
 * Idempotent: only ever transforms rows still in the old shape.
 */
return new class extends ContentMigration
{
    private const LEGACY_SET_TYPES = [
        'header', 'text_content', 'media', 'fact_box', 'quote_block', 'image_collage', 'content_teaser',
    ];

    public function up(): void
    {
        // No collection filter: the article "content" field lives on entries
        // using the article blueprint, but "media_source" is on the shared
        // "media" set and turns up in the pages replicator too.
        $this->eachEntry(function (Entry $entry) {
            $changed = false;

            if ($entry->blueprint()?->handle() === 'article' && is_array($entry->get('content'))) {
                $content = $entry->get('content');

                if ($this->isLegacyArticleContent($content)) {
                    $entry->set('content', $this->migrateArticleContent($content));
                    $changed = true;
                }
            }

            foreach ($entry->data()->all() as $handle => $value) {
                if (! is_array($value)) {
                    continue;
                }

                $migrated = $value;
                $fieldChanged = false;
                $this->migrateMediaSourcesRecursively($migrated, $fieldChanged);

                if ($fieldChanged) {
                    $entry->set($handle, $migrated);
                    $changed = true;
                }
            }

            return $changed;
        });
    }

    /**
     * A legacy content replicator has rows shaped like {id, type, ...fields}
     * where type is one of the old set handles. A migrated bard doc has
     * prosemirror nodes (paragraph/heading/...) or {type: set, attrs: {...}}.
     */
    private function isLegacyArticleContent(array $content): bool
    {
        foreach ($content as $row) {
            if (! is_array($row)) {
                continue;
            }

            if (array_key_exists('attrs', $row)) {
                return false;
            }

            if (in_array($row['type'] ?? null, ['paragraph', 'heading', 'bulletList', 'orderedList'], true)) {
                return false;
            }

            if (in_array($row['type'] ?? null, self::LEGACY_SET_TYPES, true)) {
                return true;
            }
        }

        return false;
    }

    private function migrateArticleContent(array $content): array
    {
        $migrated = [];

        foreach ($content as $row) {
            if (! is_array($row)) {
                $migrated[] = $row;

                continue;
            }

            // The "header" set was removed too. A bard set whose type isn't
            // in the current blueprint renders nothing at all (Statamic
            // returns it unaugmented and the doc-to-html conversion drops
            // it), so convert its heading into a real bard heading node —
            // the same shape editors get today by just typing an h3.
            if (($row['type'] ?? null) === 'header') {
                if (filled($row['heading'] ?? null)) {
                    $migrated[] = [
                        'type' => 'heading',
                        'attrs' => ['level' => 3],
                        'content' => [
                            ['type' => 'text', 'text' => $row['heading']],
                        ],
                    ];
                }

                continue;
            }

            // The "text_content" set (lead + block_content) was removed —
            // both were already prosemirror paragraph arrays, so splice them
            // directly into the bard doc as plain text.
            if (($row['type'] ?? null) === 'text_content') {
                foreach (($row['lead'] ?? []) as $node) {
                    $migrated[] = $node;
                }

                foreach (($row['block_content'] ?? []) as $node) {
                    $migrated[] = $node;
                }

                continue;
            }

            $id = $row['id'] ?? Str::lower(Str::random(8));
            $enabled = $row['enabled'] ?? true;
            $values = collect($row)->except(['id', 'enabled'])->all();

            $set = [
                'type' => 'set',
                'attrs' => [
                    'id' => $id,
                    'values' => $values,
                ],
            ];

            if ($enabled === false) {
                $set['attrs']['enabled'] = false;
            }

            $migrated[] = $set;
        }

        return $migrated;
    }

    /**
     * Walks a raw entry-data array looking for any "media_source" key whose
     * value is still the old flat list of asset filenames, and rewrites it
     * to the new replicator-row shape. Runs regardless of nesting, so it
     * covers both the article bard sets and the pages' content replicator.
     */
    private function migrateMediaSourcesRecursively(array &$value, bool &$changed): void
    {
        if (array_key_exists('media_source', $value) && is_array($value['media_source']) && $this->isLegacyMediaSource($value['media_source'])) {
            $value['media_source'] = collect($value['media_source'])->map(fn ($filename) => [
                'id' => Str::lower(Str::random(8)),
                'image' => $filename,
                'type' => 'image',
            ])->all();

            $changed = true;
        }

        foreach ($value as &$item) {
            if (is_array($item)) {
                $this->migrateMediaSourcesRecursively($item, $changed);
            }
        }
    }

    private function isLegacyMediaSource(array $mediaSource): bool
    {
        return is_string($mediaSource[0] ?? null);
    }
};
