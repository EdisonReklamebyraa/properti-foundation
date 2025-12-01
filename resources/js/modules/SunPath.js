class SunPath {
  constructor() {
    // Find *all* sliders for this module
    const sliders = document.querySelectorAll('input[type="range"][id^="slider-"]');

    sliders.forEach((slider) => {
      const blockId = slider.id.replace("slider-", "");
      this.initBlock(blockId);
    });
  }

  initBlock(blockId) {
    const sliderElement = document.getElementById(`slider-${blockId}`);
    const outputElement = document.getElementById(`output-${blockId}`);
    const imageElements = document.querySelectorAll(`.time-image-${blockId}`);
    console.log(imageElements);

    if (!sliderElement || !outputElement || imageElements.length === 0) {
      console.warn(`SunPath: missing elements for blockId "${blockId}"`);
      return;
    }

    const startHour = parseInt(sliderElement.dataset.start, 10);
    const imageCount = parseInt(sliderElement.dataset.count, 10);

    if (Number.isNaN(startHour) || Number.isNaN(imageCount)) {
      console.error(`SunPath: invalid data-start or data-count on slider-${blockId}`);
      return;
    }

    const maxHour = Math.min(24, startHour + imageCount - 1);

    sliderElement.min = startHour;
    sliderElement.max = maxHour;
    sliderElement.value = startHour;

    const updateOutput = (hour) => {
      outputElement.textContent = `${hour}:00`;
    };

    const showImageForHour = (hour) => {
      let imageIndex = hour - startHour;
      imageIndex = Math.max(0, Math.min(imageIndex, imageElements.length - 1));

      imageElements.forEach((img, index) => {
        img.style.display = index === imageIndex ? "block" : "none";
      });
    };

    // initial state
    updateOutput(startHour);
    showImageForHour(startHour);

    // on slide
    sliderElement.addEventListener("input", () => {
      const hour = parseInt(sliderElement.value, 10);
      updateOutput(hour);
      showImageForHour(hour);
    });
  }
}

export default SunPath;
