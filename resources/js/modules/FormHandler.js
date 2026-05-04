class FormHandler {
  constructor() {
    this.instances = document.querySelectorAll(".newsletter-instance");
    this.hash = window.location.hash.replace("#", "");

    this.instances.forEach((root) => this.setup(root));
    this.setupModules();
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

  setupModules() {
    document.querySelectorAll(".js-form-module").forEach((root) => {
      const form = root.querySelector("form");
      if (!form) return;

      const thankYou = root.querySelector("[data-form-thank-you]");
      const fields = root.querySelector("[data-form-fields]");
      const submit = root.querySelector("[data-form-submit]");

      form.addEventListener("submit", async (e) => {
        e.preventDefault();

        try {
          const response = await fetch(form.action, {
            method: "POST",
            headers: { "X-Requested-With": "XMLHttpRequest" },
            body: new FormData(form),
          });

          const data = await response.json();

          if (data.success) {
            thankYou.classList.remove("hidden");
            fields.classList.add("hidden");
            submit.classList.add("hidden");

            setTimeout(() => {
              thankYou.classList.add("hidden");
              fields.classList.remove("hidden");
              submit.classList.remove("hidden");
              form.reset();
            }, 7000);
          }
        } catch (err) {
          console.error("Form submission error", err);
        }
      });
    });
  }
}

export default FormHandler;
