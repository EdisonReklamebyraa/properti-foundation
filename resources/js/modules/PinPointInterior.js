class PinPointInterior {
  constructor() {
    this.init();
  }

  init() {
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest(".pinpoint-image__annotationKeyInner, .pinpoint-image__annotationKey");

      // Keep open if clicking inside the hover box
      if (!trigger && e.target.closest(".pinpoint-image__annotationHover")) return;

      if (trigger) {
        const annotation = trigger.closest(".pinpoint-image__annotation");
        if (!annotation) return;

        const link = trigger.closest("a");
        if (link) e.preventDefault();

        const isOpen = annotation.classList.contains("is-open");

        // close others (both states)
        document.querySelectorAll(".pinpoint-image__annotation.is-open, .pinpoint-image__annotation.is-force-closed").forEach((el) => {
          if (el !== annotation) el.classList.remove("is-open", "is-force-closed");
        });

        if (isOpen) {
          // close even if still hovering
          annotation.classList.remove("is-open");
          annotation.classList.add("is-force-closed");
        } else {
          // open
          annotation.classList.add("is-open");
          annotation.classList.remove("is-force-closed");
        }

        return;
      }

      // click outside closes everything
      document.querySelectorAll(".pinpoint-image__annotation.is-open, .pinpoint-image__annotation.is-force-closed").forEach((el) => el.classList.remove("is-open", "is-force-closed"));
    });

    // When mouse leaves the annotation area, allow hover behavior again
    document.addEventListener("mouseout", (e) => {
      const annotation = e.target.closest(".pinpoint-image__annotation");
      if (!annotation) return;

      // leaving the annotation (relatedTarget is outside)
      if (!annotation.contains(e.relatedTarget)) {
        annotation.classList.remove("is-force-closed");
      }
    });
  }
}

export default PinPointInterior;
