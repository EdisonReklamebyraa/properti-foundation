/**
 * Project phases on a property item's page: clicking a phase in the overview
 * map opens that phase's map in place, with a button back to the overview.
 */
class ExplorerPhases {
  constructor() {
    document.querySelectorAll("[data-explorer-phases]").forEach((root) => this.init(root));
  }

  init(root) {
    const overview = root.querySelector("[data-explorer-overview]");
    const phases = [...root.querySelectorAll("[data-explorer-phase]")];

    const show = (view) => {
      [overview, ...phases].forEach((el) => {
        el.hidden = el !== view;
      });
      root.querySelectorAll(".highlight").forEach((el) => el.classList.remove("highlight"));
    };

    // Capture phase, so this runs before propertyExplorer's click handler, which
    // would navigate to the phase's own page. Explorers without a map here still do.
    root.addEventListener(
      "click",
      (e) => {
        const area = e.target.closest("[data-explorer-id]");
        const phase = area && phases.find((el) => el.dataset.explorerPhase === area.dataset.explorerId);
        if (!phase) return;
        e.stopPropagation();
        show(phase);
        phase.querySelector("h3")?.focus({ preventScroll: true });
      },
      true,
    );

    root.querySelectorAll("[data-explorer-back]").forEach((button) => {
      button.addEventListener("click", () => show(overview));
    });
  }
}

export default ExplorerPhases;
