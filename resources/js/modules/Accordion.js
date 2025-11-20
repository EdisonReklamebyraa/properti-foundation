class Accordion {
  constructor() {
    this.detailsElements = document.querySelectorAll("details");
    this.init();
  }

  init() {
    this.detailsElements.forEach((details) => {
      const summary = details.querySelector("summary");
      const content = details.querySelector(".accordion-content");

      if (details.hasAttribute("open")) {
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
          this.closeDetails(details);
        } else {
          this.detailsElements.forEach((other) => {
            if (other !== details) {
              this.closeDetails(other);
            }
          });
          this.openDetails(details);
        }
      });
    });
  }

  openDetails(details) {
    const content = details.querySelector(".accordion-content");
    const plusIcon = details.querySelector(".plus-icon");
    const minusIcon = details.querySelector(".minus-icon");

    details.setAttribute("open", "true");

    content.style.maxHeight = content.scrollHeight + "px";
    content.style.opacity = "1";

    plusIcon?.classList.add("hidden");
    minusIcon?.classList.remove("hidden");
  }

  closeDetails(details) {
    if (!details.hasAttribute("open")) return;

    const content = details.querySelector(".accordion-content");
    const plusIcon = details.querySelector(".plus-icon");
    const minusIcon = details.querySelector(".minus-icon");

    content.style.maxHeight = content.scrollHeight + "px";
    void content.offsetHeight;
    content.style.maxHeight = "0px";
    content.style.opacity = "0";

    plusIcon?.classList.remove("hidden");
    minusIcon?.classList.add("hidden");

    const onTransitionEnd = (event) => {
      if (event.propertyName !== "max-height") return;
      content.removeEventListener("transitionend", onTransitionEnd);
      details.removeAttribute("open");
    };

    content.addEventListener("transitionend", onTransitionEnd);
  }
}

export default Accordion;
