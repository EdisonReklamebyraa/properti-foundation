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
      console.log("tekstinnhold", contentHeight);

      const imageEl = this.splitContentImage[i];
      if (!imageEl) return;

      const imageHeight = imageEl.clientHeight;
      console.log("bilde", imageHeight);

      if (contentHeight >= 450 && contentHeight <= 815) {
        imageEl.style.height = contentHeight + "px";
        console.log("bilde etter resize", imageEl.style.height);
      } else {
        imageEl.style.height = "";
      }
    });
  }
}

export default SplitContentImageResizer;
