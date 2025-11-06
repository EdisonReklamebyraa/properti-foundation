class SplitContentImageResizer {
  constructor() {
    this.splitContent = document.querySelectorAll(".splitContent");
    this.splitContentImage = document.querySelectorAll(".splitContentImage");

    if (this.splitContent && this.splitContent.length) {
      this.init();
    }
  }

  init() {
    this.splitContent.forEach((element, i) => {
      const contentHeight = element.clientHeight;

      const imageEl = this.splitContentImage[i];
      if (!imageEl) return;

      if (contentHeight >= 450 && contentHeight <= 815) {
        imageEl.style.height = contentHeight + "px";
      } else {
        imageEl.style.height = "";
      }
    });
  }
}

export default SplitContentImageResizer;
