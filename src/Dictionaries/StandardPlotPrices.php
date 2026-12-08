<?php

namespace Properti\Foundation\Dictionaries;

use Illuminate\Support\Facades\Log;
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
        Log::info($global->inDefaultSite()->data()->get('standard_plot_prices') ?? []);
        return $global->inDefaultSite()->data()->get('standard_plot_prices') ?? [];
    }
}
