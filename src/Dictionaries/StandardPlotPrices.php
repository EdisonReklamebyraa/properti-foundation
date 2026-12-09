<?php

namespace Properti\Foundation\Dictionaries;

use Statamic\Dictionaries\BasicDictionary;
use Statamic\Facades\GlobalSet;

class StandardPlotPrices extends BasicDictionary
{
    protected string $valueKey = 'price';
    protected string $labelKey = 'label';

    protected function getItems(): array
    {
        $global = GlobalSet::find('settings');

        if (! $global) {
            return [];
        }

        return $global->inDefaultSite()->data()->get('standard_plot_prices') ?? [];
    }
}
