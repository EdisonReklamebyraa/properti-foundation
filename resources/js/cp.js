// Control panel extensions used by the foundation's fieldsets.

// Used by `if: multipleAssets` conditions in foundation fieldsets.
Statamic.$conditions.add("multipleAssets", ({ target }) => {
  return target.length == 1;
});
