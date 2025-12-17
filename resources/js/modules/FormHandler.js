class FormHandler {
  constructor() {
    this.instances = document.querySelectorAll(".newsletter-instance");
    this.hash = window.location.hash.replace("#", "");

    this.instances.forEach((root) => this.setup(root));
  }

  setup(root) {
    const thankYou = root.querySelector(".thank-you-message");
    const formContainer = root.querySelector(".form-container");
    if (!thankYou || !formContainer) return;

    const thankVisible = window.getComputedStyle(thankYou).display !== "none";
    if (!thankVisible) return;

    const sectionId = root.closest("section[id]")?.id;

    if (this.hash && sectionId && this.hash !== sectionId) {
      thankYou.style.display = "none";
      formContainer.style.display = "";
      return;
    }

    setTimeout(() => {
      thankYou.style.display = "none";
      formContainer.style.display = "";

      const form = root.querySelector("form");
      form?.reset();
    }, 7000);
  }
}

export default FormHandler;
