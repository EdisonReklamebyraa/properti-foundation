// Expands the table to the right of a property explorer map to the full width,
// showing every column, and collapses it again (button or Escape).
class ExplorerTableExpand {
  constructor() {
    document.querySelectorAll("[data-explorer-table]").forEach((layout) => this.init(layout));
  }

  init(layout) {
    const toggle = layout.querySelector(".explorer-table-toggle");
    const label = layout.querySelector(".explorer-table-toggle-label");
    if (!toggle) return;

    const set = (expanded) => {
      layout.classList.toggle("is-expanded", expanded);
      toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
      if (label) {
        label.textContent = expanded ? toggle.dataset.labelCollapse : toggle.dataset.labelExpand;
      }
    };

    toggle.addEventListener("click", () => {
      const expanded = !layout.classList.contains("is-expanded");
      set(expanded);

      // Event tracking in Clicky
      if (expanded && typeof clicky == "object") {
        clicky.goal("Property Explorer: Expanded table");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && layout.classList.contains("is-expanded")) {
        set(false);
        toggle.focus();
      }
    });
  }
}

export default ExplorerTableExpand;
