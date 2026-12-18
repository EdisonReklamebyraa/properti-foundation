// Expands the table to the right of a property explorer map to the full width,
// showing every column, and collapses it again (button or Escape).
//
// On large screens the box slides left over the map. Every column is shown from
// the start, at the width it will have when expanded, and the first three keep
// the width they had collapsed: the moving box only reveals or hides columns,
// so nothing reflows while it moves or when it stops.
const SLIDE_MS = 400; // matches the transition in property_explorer.css

class ExplorerTableExpand {
  constructor() {
    this.desktop = window.matchMedia("(min-width: 64rem)");
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    document.querySelectorAll("[data-explorer-table]").forEach((layout) => this.init(layout));
  }

  init(layout) {
    const toggle = layout.querySelector(".explorer-table-toggle");
    const panel = layout.querySelector(".explorer-table-panel");
    const table = layout.querySelector(".property_explorer_table");
    const headCells = table ? [...table.querySelectorAll("thead tr:first-child > *")] : [];
    if (!toggle || !panel || !table) return;

    let expanded = false;
    let timer = null;
    let collapsedWidths = null;

    const setOffset = () => {
      const offset = panel.getBoundingClientRect().left - layout.getBoundingClientRect().left;
      layout.style.setProperty("--explorer-table-offset", `${offset}px`);
    };

    // Fixed layout at the full width: the first three columns as they were
    // collapsed, the rest sharing what is left.
    const lockColumns = () => {
      const full = layout.clientWidth;
      const kept = collapsedWidths.reduce((sum, w) => sum + w, 0);
      const extra = headCells.length > 3 ? Math.max(0, full - kept) / (headCells.length - 3) : 0;
      table.style.tableLayout = "fixed";
      table.style.minWidth = "0";
      table.style.width = `${Math.max(full, kept)}px`;
      headCells.forEach((cell, i) => {
        cell.style.width = `${i < 3 ? collapsedWidths[i] : extra}px`;
      });
    };

    const unlockColumns = () => {
      ["tableLayout", "minWidth", "width"].forEach((prop) => (table.style[prop] = ""));
      headCells.forEach((cell) => (cell.style.width = ""));
    };

    const setLabel = () => {
      const label = expanded ? toggle.dataset.labelCollapse : toggle.dataset.labelExpand;
      toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
      toggle.setAttribute("aria-label", label);
      toggle.setAttribute("title", label);
    };

    const animate = (done) => {
      clearTimeout(timer);
      layout.classList.add("is-animating");
      timer = setTimeout(() => {
        layout.classList.remove("is-animating");
        if (done) done();
      }, SLIDE_MS);
    };

    const expand = () => {
      expanded = true;
      setLabel();
      if (!this.desktop.matches) {
        clearTimeout(timer);
        layout.classList.add("is-expanded", "is-showing-all");
        return;
      }
      if (!layout.classList.contains("is-showing-all")) {
        collapsedWidths = headCells.slice(0, 3).map((cell) => cell.getBoundingClientRect().width);
      }
      setOffset();
      lockColumns();
      layout.classList.add("is-showing-all", "is-expanded");
      if (!this.reducedMotion.matches) animate();
    };

    const collapse = () => {
      expanded = false;
      setLabel();
      const finish = () => {
        if (expanded) return;
        layout.classList.remove("is-showing-all");
        unlockColumns();
      };
      layout.classList.remove("is-expanded");
      if (this.desktop.matches && !this.reducedMotion.matches && collapsedWidths) {
        animate(finish);
      } else {
        clearTimeout(timer);
        layout.classList.remove("is-animating");
        finish();
      }
    };

    toggle.addEventListener("click", () => {
      if (expanded) {
        collapse();
      } else {
        expand();

        // Event tracking in Clicky
        if (typeof clicky == "object") {
          clicky.goal("Property Explorer: Expanded table");
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && expanded) {
        collapse();
        toggle.focus();
      }
    });

    // Keep the expanded box and its columns lined up with the layout
    window.addEventListener("resize", () => {
      if (!expanded) return;
      if (this.desktop.matches && collapsedWidths) {
        setOffset();
        lockColumns();
      } else {
        unlockColumns();
      }
    });
  }
}

export default ExplorerTableExpand;
