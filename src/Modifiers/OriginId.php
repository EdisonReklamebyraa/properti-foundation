<?php

namespace Properti\Foundation\Modifiers;

use Statamic\Facades\Entry;
use Statamic\Modifiers\Modifier;

/**
 * Turns an entry ID into the ID of its origin (default site) entry.
 *
 * Entry pickers on a localized entry may store the localized entry's ID,
 * while templates often query the default locale. Usage: {{ value | origin_id }}
 */
class OriginId extends Modifier
{
    public function index($value, $params, $context)
    {
        if (! is_string($value) || $value === '') {
            return $value;
        }

        $entry = Entry::find($value);

        if (! $entry) {
            return $value;
        }

        return $entry->root()->id();
    }
}
