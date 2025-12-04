class SunPath {
  constructor() {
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
    const columnElement = sliderElement?.closest(".sunpath-column");
    const outputWrapper = columnElement?.querySelector(".sunpath-output");

    if (!sliderElement || !outputElement || !outputWrapper || !columnElement || imageElements.length === 0) {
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

    const updateOutputText = (hour) => {
      outputElement.textContent = `${hour}:00`;
    };

    const showImageForHour = (hour) => {
      let imageIndex = hour - startHour;
      imageIndex = Math.max(0, Math.min(imageIndex, imageElements.length - 1));

      imageElements.forEach((img, index) => {
        img.style.display = index === imageIndex ? "block" : "none";
      });
    };

    const syncSliderLength = () => {
      const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
      if (isDesktop) {
        const columnHeight = columnElement.offsetHeight;
        sliderElement.style.width = `${columnHeight}px`;
      } else {
        sliderElement.style.width = "100%";
      }
    };

    const positionOutput = () => {
      const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

      if (!isDesktop) {
        outputWrapper.style.top = "";
        outputWrapper.style.left = "";
        return;
      }

      const sliderRect = sliderElement.getBoundingClientRect();
      const columnRect = columnElement.getBoundingClientRect();

      const min = parseFloat(sliderElement.min);
      const max = parseFloat(sliderElement.max);
      const val = parseFloat(sliderElement.value);
      const percent = (val - min) / (max - min || 1);

      const thumbSize = 24;

      const travel = sliderRect.height - thumbSize;
      const yCenter = sliderRect.top + thumbSize / 2 + percent * travel;
      const xCenter = sliderRect.left + sliderRect.width / 2;

      const topWithinColumn = yCenter - columnRect.top;
      const leftWithinColumn = xCenter - columnRect.left + 8;

      outputWrapper.style.top = `${topWithinColumn}px`;
      outputWrapper.style.left = `${leftWithinColumn}px`;
    };

    // Initial state
    syncSliderLength();
    updateOutputText(startHour);
    showImageForHour(startHour);
    positionOutput();

    sliderElement.addEventListener("input", () => {
      const hour = parseInt(sliderElement.value, 10);
      updateOutputText(hour);
      showImageForHour(hour);
      positionOutput();
    });

    window.addEventListener("resize", () => {
      syncSliderLength();
      positionOutput();
    });
  }
}

export default SunPath;
