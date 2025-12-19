class PinPointInterior {
  constructor() {
    this.maxTooltipWidth = 200;
    this.viewportPad = 16;
    this.gapY = 12;
    this.init();
    window.addEventListener("resize", () => this.repositionOpen());
  }

  getContainer(annotation) {
    return annotation.closest(".pinpoint-image") || annotation.closest(".pinpoint_image") || annotation.parentElement;
  }

  positionTooltip(annotation) {
    const hover = annotation.querySelector(".pinpoint-image__annotationHover");
    const key = annotation.querySelector(".pinpoint-image__annotationKey");
    if (!hover || !key) return;

    const container = this.getContainer(annotation);
    if (!container) return;

    const cRect = container.getBoundingClientRect();
    const aRect = annotation.getBoundingClientRect();
    const kRect = key.getBoundingClientRect();

    const maxW = Math.max(140, Math.min(this.maxTooltipWidth, window.innerWidth - this.viewportPad * 2));
    annotation.style.setProperty("--pp-w", `${maxW}px`);
    const tooltipW = maxW;

    const leftInContainer = kRect.left - cRect.left;
    const wouldOverflowRight = leftInContainer + tooltipW > cRect.width - 8;

    let left = !wouldOverflowRight ? kRect.left - aRect.left : kRect.right - aRect.left - tooltipW;

    if (wouldOverflowRight) annotation.classList.add("is-flipped");
    else annotation.classList.remove("is-flipped");

    const vpMin = this.viewportPad - aRect.left;
    const vpMax = window.innerWidth - this.viewportPad - tooltipW - aRect.left;
    left = Math.min(Math.max(left, vpMin), vpMax);

    const top = kRect.bottom - aRect.top + this.gapY;

    annotation.style.setProperty("--pp-left", `${left}px`);
    annotation.style.setProperty("--pp-top", `${top}px`);
  }

  openAnnotation(annotation) {
    this.positionTooltip(annotation);

    annotation.classList.remove("is-open");
    void annotation.offsetHeight;

    requestAnimationFrame(() => {
      annotation.classList.add("is-open");
      annotation.classList.remove("is-force-closed");
    });
  }

  closeAnnotation(annotation) {
    annotation.classList.remove("is-open");
    annotation.classList.add("is-force-closed");
  }

  repositionOpen() {
    document.querySelectorAll(".pinpoint-image__annotation.is-open").forEach((a) => this.positionTooltip(a));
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

        document.querySelectorAll(".pinpoint-image__annotation.is-open").forEach((el) => {
          if (el !== annotation) this.closeAnnotation(el);
        });

        const isOpen = annotation.classList.contains("is-open");
        if (isOpen) this.closeAnnotation(annotation);
        else this.openAnnotation(annotation);

        return;
      }

      document.querySelectorAll(".pinpoint-image__annotation.is-open").forEach((el) => this.closeAnnotation(el));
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
