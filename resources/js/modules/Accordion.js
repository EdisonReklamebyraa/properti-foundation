class Accordion {
  constructor() {
    this.detailsElements = document.querySelectorAll("details");
    this.init();
  }

  init() {
    this.detailsElements.forEach((details) => {
      const summary = details.querySelector("summary");
      const content = details.querySelector(".accordion-content");

      // Initial state: if open in markup, make sure icon matches
      if (details.hasAttribute("open")) {
        details.classList.add("is-open");
        content.style.maxHeight = content.scrollHeight + "px";
        content.style.opacity = "1";
      } else {
        content.style.maxHeight = "0px";
        content.style.opacity = "0";
      }

      summary.addEventListener("click", (event) => {
        event.preventDefault();

        const isOpen = details.hasAttribute("open");

        if (isOpen) {
          // Immediately animate icon back to plus
          details.classList.remove("is-open");
          this.closeDetails(details);
        } else {
          // Close others
          this.detailsElements.forEach((other) => {
            if (other !== details) {
              other.classList.remove("is-open");
              this.closeDetails(other);
            }
          });

          // Immediately animate icon to minus
          details.classList.add("is-open");
          this.openDetails(details);
        }
      });
    });
  }

  openDetails(details) {
    const content = details.querySelector(".accordion-content");

    details.setAttribute("open", "true");

    content.style.maxHeight = content.scrollHeight + "px";
    content.style.opacity = "1";
  }

  closeDetails(details) {
    if (!details.hasAttribute("open")) return;

    const content = details.querySelector(".accordion-content");

    // Start transition from current height
    content.style.maxHeight = content.scrollHeight + "px";
    void content.offsetHeight; // force reflow
    content.style.maxHeight = "0px";
    content.style.opacity = "0";

    const onTransitionEnd = (event) => {
      if (event.propertyName !== "max-height") return;
      content.removeEventListener("transitionend", onTransitionEnd);
      details.removeAttribute("open");
    };

    content.addEventListener("transitionend", onTransitionEnd);
  }
}

export default Accordion;
