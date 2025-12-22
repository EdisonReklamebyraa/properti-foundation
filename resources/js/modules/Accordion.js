class Accordion {
  constructor() {
    this.detailsElements = document.querySelectorAll(".accordion-details");
    console.log(this.detailsElements);
    this.init();
  }

  init() {
    this.detailsElements.forEach((details) => {
      const summary = details.querySelector("summary");
      const content = details.querySelector(".accordion-content");
      const arrow = details.querySelector(".accordion-arrow");

      if (details.hasAttribute("open")) {
        details.classList.add("is-open");
        content.style.maxHeight = content.scrollHeight + "px";
        content.style.opacity = "1";
        if (arrow) arrow.classList.add("rotate-180");
      } else {
        content.style.maxHeight = "0px";
        content.style.opacity = "0";
        if (arrow) arrow.classList.remove("rotate-180");
      }

      summary.addEventListener("click", (event) => {
        event.preventDefault();

        const isOpen = details.hasAttribute("open");

        if (isOpen) {
          details.classList.remove("is-open");
          this.closeDetails(details);
        } else {
          this.detailsElements.forEach((other) => {
            if (other !== details) {
              other.classList.remove("is-open");
              this.closeDetails(other);
            }
          });

          details.classList.add("is-open");
          this.openDetails(details);
        }
      });
    });
  }

  openDetails(details) {
    const content = details.querySelector(".accordion-content");
    const arrow = details.querySelector(".accordion-arrow");

    details.setAttribute("open", "true");

    content.style.maxHeight = content.scrollHeight + "px";
    content.style.opacity = "1";

    if (arrow) arrow.classList.add("rotate-180");
  }

  closeDetails(details) {
    if (!details.hasAttribute("open")) return;

    const content = details.querySelector(".accordion-content");
    const arrow = details.querySelector(".accordion-arrow");

    content.style.maxHeight = content.scrollHeight + "px";
    void content.offsetHeight;
    content.style.maxHeight = "0px";
    content.style.opacity = "0";

    if (arrow) arrow.classList.remove("rotate-180");

    const onTransitionEnd = (event) => {
      if (event.propertyName !== "max-height") return;
      content.removeEventListener("transitionend", onTransitionEnd);
      details.removeAttribute("open");
    };

    content.addEventListener("transitionend", onTransitionEnd);
  }
}

export default Accordion;
