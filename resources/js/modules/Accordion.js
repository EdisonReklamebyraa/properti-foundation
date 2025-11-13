class Accordion {
  constructor() {
    this.detailsElements = document.querySelectorAll("details");
    this.init();
  }

  init() {
    this.detailsElements.forEach((details) => {
      details.addEventListener("toggle", () => {
        const plusIcon = details.querySelector(".plus-icon");
        const minusIcon = details.querySelector(".minus-icon");
        if (details.open) {
          plusIcon.classList.add("hidden");
          minusIcon.classList.remove("hidden");
        } else {
          plusIcon.classList.remove("hidden");
          minusIcon.classList.add("hidden");
        }
      });
    });
  }
}

export default Accordion;
