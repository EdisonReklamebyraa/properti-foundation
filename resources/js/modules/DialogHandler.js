class DialogHandler {
  constructor() {
    const buttons = document.querySelectorAll(".js-dialog-open");
    const dialogs = document.querySelectorAll(".js-dialog");

    buttons.forEach((btn, index) => {
      const dialog = dialogs[index];
      if (!dialog) return;

      btn.addEventListener("click", (e) => {
        e.preventDefault();
        dialog.showModal();
      });

      dialog.querySelector("[data-dialog-close]")?.addEventListener("click", () => {
        dialog.close();
      });

      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) dialog.close();
      });

      const form = dialog.querySelector("form");
      if (!form) return;

      const thankYou = dialog.querySelector("[data-dialog-thank-you]");
      const fields = dialog.querySelector("[data-dialog-fields]");
      const submit = dialog.querySelector("[data-dialog-submit]");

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

export default DialogHandler;
