class FormHandler {
  constructor() {
    this.newsletterContainer = document.querySelector(".form-container");
    if (!this.newsletterContainer) {
      return;
    }
    this.newsletterForm = this.newsletterContainer.querySelector(".form-container > form");

    if (this.newsletterContainer) {
      this.init();
    }
  }
  init() {
    this.newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.sendForm();
    });
  }
  sendForm = async () => {
    const token = await getToken();
    this.newsletterForm.querySelectorAll('form input[name="_token"]').forEach(function (item) {
      item.value = token;
    });
    fetch(this.newsletterForm.action, {
      headers: {
        "X-Requested-Width": "XMLHttpRequest",
      },
      method: "POST",
      body: new FormData(this.newsletterForm),
    }).then((response) => {
      if (response.status == 200) {
        this.newsletterContainer.innerHTML = "<div class='mb-6 text-xl'>Tusen takk for at du har tatt kontakt! En av våre kontaktpersoner vil snart ta kontakt.</div>";
      }
    });
  };
}
export default FormHandler;
