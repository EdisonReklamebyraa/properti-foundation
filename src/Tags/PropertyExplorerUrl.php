<?php

namespace Properti\Foundation\Tags;

use Statamic\Contracts\Entries\Entry as EntryContract;
use Statamic\Facades\Entry;
use Statamic\Facades\Site;
use Statamic\Tags\Tags;

/**
 * URL of the property explorer one level up from the current page, in the
 * current site. Null when there is no published explorer to link to.
 *
 * On a property item: the explorer picked on the item. If none is picked, the
 * explorer whose map contains the item; when several do, the one with the most
 * entries, since smaller ones are usually selections from the main explorer.
 *
 * On a property explorer: the project phases explorer whose map contains it.
 * Other explorers linking to it are ignored, since those are neighbours (one
 * phase linking to the next), not a level up.
 *
 * Usage: {{ property_explorer_url }}
 */
class PropertyExplorerUrl extends Tags
{
    protected static $handle = 'property_explorer_url';

    public function index(): ?string
    {
        $entry = Entry::find((string) $this->context->value('id'));

        if (! $entry) {
            return null;
        }

        if ($entry->collectionHandle() === 'property_explorers') {
            return $this->urlInCurrentSite($this->containingExplorer($entry, phasesOnly: true));
        }

        return $this->urlInCurrentSite($this->pickedExplorer($entry))
            ?? $this->urlInCurrentSite($this->containingExplorer($entry));
    }

    private function pickedExplorer(EntryContract $item): ?EntryContract
    {
        $id = collect($item->value('property_explorer')['explorer'] ?? null)->first();

        return $id ? Entry::find($id) : null;
    }

    private function containingExplorer(EntryContract $entry, bool $phasesOnly = false): ?EntryContract
    {
        // The map may hold the ID of the entry itself or of any of its localizations.
        $root = $entry->root();
        $ids = $root->descendants()->map->id()->push($root->id())->all();

        return Entry::query()
            ->where('collection', 'property_explorers')
            ->where('site', $root->locale())
            ->whereStatus('published')
            ->get()
            ->reject(fn ($explorer) => $explorer->id() === $root->id())
            ->filter(fn ($explorer) => ! $phasesOnly || $explorer->value('project_phases'))
            ->filter(fn ($explorer) => array_intersect($this->entryIds($explorer), $ids))
            ->sortByDesc(fn ($explorer) => count($this->entryIds($explorer)))
            ->first();
    }

    private function entryIds(EntryContract $explorer): array
    {
        return $explorer->value('estate_explorer_editor')['entries'] ?? [];
    }

    private function urlInCurrentSite(?EntryContract $explorer): ?string
    {
        $localized = $explorer?->root()->in(Site::current()->handle());

        return $localized?->status() === 'published' ? $localized->url() : null;
    }
}
