class SplitContentImageResizer {
  constructor() {
    this.splitContent = document.querySelectorAll(".splitContent");
    this.splitContentImage = document.querySelectorAll(".splitContentImage");

    if (this.splitContent.length) {
      this.init();
    }
  }

  init() {
    this.splitContent.forEach((element, i) => {
      const contentHeight = element.clientHeight;
      const imageEl = this.splitContentImage[i];

      if (!imageEl) return;

      const minHeight = 450;
      const maxHeight = 815;

      const newHeight = Math.min(Math.max(contentHeight, minHeight), maxHeight);

      imageEl.style.height = `${newHeight}px`;
    });
  }
}

export default SplitContentImageResizer;
