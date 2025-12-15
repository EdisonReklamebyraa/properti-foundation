class PinPointInterior {
  constructor() {
    this.init();
  }

  init() {
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest(".pinpoint-image__annotationKeyInner, .pinpoint-image__annotationKey");

      if (!trigger && e.target.closest(".pinpoint-image__annotationHover")) return;

      if (trigger) {
        const annotation = trigger.closest(".pinpoint-image__annotation");
        if (!annotation) return;

        const link = trigger.closest("a");
        if (link) e.preventDefault();

        const isOpen = annotation.classList.contains("is-open");

        document.querySelectorAll(".pinpoint-image__annotation.is-open, .pinpoint-image__annotation.is-force-closed").forEach((el) => {
          if (el !== annotation) el.classList.remove("is-open", "is-force-closed");
        });

        if (isOpen) {
          annotation.classList.remove("is-open");
          annotation.classList.add("is-force-closed");
        } else {
          annotation.classList.add("is-open");
          annotation.classList.remove("is-force-closed");
        }

        return;
      }

      document.querySelectorAll(".pinpoint-image__annotation.is-open, .pinpoint-image__annotation.is-force-closed").forEach((el) => el.classList.remove("is-open", "is-force-closed"));
    });

    document.addEventListener("mouseout", (e) => {
      const annotation = e.target.closest(".pinpoint-image__annotation");
      if (!annotation) return;

      if (!annotation.contains(e.relatedTarget)) {
        annotation.classList.remove("is-force-closed");
      }
    });
  }
}

export default PinPointInterior;
