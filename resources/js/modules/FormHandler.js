class FormHandler {
  constructor() {
    this.thankYouMessage = document.getElementById("thank-you-message");
    this.formContainer = document.querySelector(".form-container");

    if (this.thankYouMessage && this.formContainer) {
      const isVisible = window.getComputedStyle(this.thankYouMessage).display !== "none";
      console.log(isVisible);
      if (isVisible) this.init();
    }
  }

  init() {
    setTimeout(() => {
      window.location.reload();
    }, 7000);
  }
}

export default FormHandler;
