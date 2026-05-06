import propertyFilter from "./propertyFilter";

class propertyExplorer {
  constructor() {
    this.property_items = document.querySelectorAll("[data-slug]");
    this.property_items_sold_toggle = document.querySelector(".property_items_sold_toggle");
    this.property_items_filter_toggle = document.querySelector(".property_items_filter_toggle");
    this.property_items_filter = document.querySelector(".property_items_filter");

    // Check if we're in explorer mode (no table/filters present)
    this.is_explorer_mode = !this.property_items_sold_toggle && !this.property_items_filter_toggle;

    if (this.property_items.length != 0) {
      this.init();
    }
  }

  init() {
    // Hide the filter as default (only if not in explorer mode)
    if (this.property_items_filter && !this.is_explorer_mode) {
      this.property_items_filter.parentElement.style.gridTemplateRows = "0fr";
    }

    this.table_selected_slug = null;

    this.property_items.forEach((item) => {
      item.addEventListener("mouseenter", () => {
        if (item.dataset.sold != "0" && window.matchMedia("(pointer: coarse)").matches) return;
        let highlightEls = document.querySelectorAll('[data-slug="' + item.dataset.slug + '"]');
        highlightEls.forEach((node) => {
          node.classList.add("highlight");
        });
      });

      item.addEventListener("mouseleave", () => {
        let highlightEls = document.querySelectorAll('[data-slug="' + item.dataset.slug + '"]');
        highlightEls.forEach((node) => {
          node.classList.remove("highlight");
        });
      });

      item.addEventListener("click", () => {
        // Don't navigate for reserved items or items not translated to the current language
        if (item.dataset.reserved == "true" || item.dataset.localized == "false") {
          return;
        }

        // For explorer mode, always navigate
        if (this.is_explorer_mode || item.dataset.objecttype == "explorer") {
          window.location = item.dataset.url;
          return;
        }

        // Sold items are non-interactive: clear any stale selection so the next tap on a non-sold item always marks first
        if (item.dataset.sold != "0") {
          if (this.table_selected_slug) {
            document.querySelectorAll('[data-slug="' + this.table_selected_slug + '"]').forEach((node) => {
              node.classList.remove("highlight");
            });
            this.table_selected_slug = null;
          }
          return;
        }

        // For property items, check if sold
        if (item.dataset.sold == "0") {
          if (item.dataset.objecttype == "property_phase_explorer") {
            if (!window.matchMedia("(pointer: coarse)").matches) {
              window.location = item.dataset.url;
            } else {
              if (item.dataset.labeled == "true") {
                window.location = item.dataset.url;
              } else {
                this.property_items.forEach((subitem) => {
                  subitem.dataset.labeled = false;
                });
                item.dataset.labeled = true;
              }
            }
          } else {
            const isMobile = window.matchMedia("(pointer: coarse)").matches;
            const isTableRow = item.classList.contains("property_item_row");

            if (isMobile && isTableRow) {
              if (this.table_selected_slug === item.dataset.slug) {
                window.location = item.dataset.url;
              } else {
                if (this.table_selected_slug) {
                  document.querySelectorAll('[data-slug="' + this.table_selected_slug + '"]').forEach((node) => {
                    node.classList.remove("highlight");
                  });
                }
                document.querySelectorAll('[data-slug="' + item.dataset.slug + '"]').forEach((node) => {
                  node.classList.add("highlight");
                });
                this.table_selected_slug = item.dataset.slug;
              }
            } else {
              window.location = item.dataset.url;
            }
          }
        }
      });
    });

    // Only set up these toggles if not in explorer mode
    if (!this.is_explorer_mode) {
      if (this.property_items_sold_toggle) {
        this.property_items_sold_toggle.addEventListener("click", (e) => {
          e.target.classList.toggle("on");
          if (e.target.classList.contains("on")) {
            this.property_items.forEach((item) => {
              if (item.dataset.sold == "1") {
                item.classList.add("hidden");
              }
            });
          } else {
            this.property_items.forEach((item) => {
              item.classList.remove("hidden");
            });
          }
          propertyFilter.reset_sqm_values();
          propertyFilter.reset_price_values();
          propertyFilter.reset_rooms_values();
          propertyFilter.reset_floor_values();
          propertyExplorer.update_floor_headings();

          // Event tracking in Clicky
          if (typeof clicky == "object") {
            clicky.goal("Property Explorer: Hide sold items");
          }
        });
      }

      if (this.property_items_filter_toggle) {
        this.property_items_filter_toggle.addEventListener("click", (e) => {
          this.property_items_filter_toggle.classList.toggle("open");
          if (this.property_items_filter_toggle.classList.contains("open")) {
            this.property_items_filter.parentElement.style.gridTemplateRows = "1fr";
          } else {
            this.property_items_filter.parentElement.style.gridTemplateRows = "0fr";
          }

          // Event tracking in Clicky
          if (typeof clicky == "object") {
            clicky.goal("Property Explorer: Enabled Filter");
          }
        });
      }
    }
  }

  static update_floor_headings() {
    // Check to see what floor headings needs to be visible in the item list
    // based on the data-floor variable and if classlist contains 'hidden'
    let property_items = document.querySelectorAll("[data-floor]");
    let visible = new Array();
    property_items.forEach((item) => {
      if (!item.classList.contains("hidden")) {
        visible.push(parseInt(item.dataset.floor));
      }
    });
    for (let i = 1; i < 20; i++) {
      let heading = document.querySelector('[data-floor-heading="' + i + '"]');
      if (heading != undefined) {
        if (visible.includes(i)) {
          heading.classList.remove("hidden");
        } else {
          heading.classList.add("hidden");
        }
      }
    }
  }
}

export default propertyExplorer;
