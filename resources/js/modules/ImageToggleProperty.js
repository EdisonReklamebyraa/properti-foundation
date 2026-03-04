class ImageToggleProperty {
  constructor() {}

  init() {
    const imageSwiper = document.querySelector(".property-swiper--images");
    const planSwiper = document.querySelector(".property-swiper--plans");
    const toggle = document.querySelector(".property-toggle");

    const prevBtn = document.querySelector(".property-button-prev");
    const nextBtn = document.querySelector(".property-button-next");

    if (!imageSwiper) return;

    const updateNavVisibility = (activeSwiper) => {
      if (!activeSwiper || !prevBtn || !nextBtn) return;

      const slides = activeSwiper.querySelectorAll(".swiper-wrapper > .swiper-slide:not(.swiper-slide-duplicate)");
      const showNav = slides.length > 1;

      [prevBtn, nextBtn].forEach((btn) => {
        btn.classList.toggle("opacity-0", !showNav);
        btn.classList.toggle("pointer-events-none", !showNav);
      });
    };

    if (toggle && planSwiper) {
      const pill = toggle.querySelector(".property-toggle-bg");
      const imageBtn = toggle.querySelector(".image-show-button");
      const planBtn = toggle.querySelector(".floor-plan-show-button");

      if (!pill || !imageBtn || !planBtn) return;

      const movePillToButton = (btn) => {
        const toggleRect = toggle.getBoundingClientRect();
        const btnRect = btn.getBoundingClientRect();

        const width = btnRect.width;
        const left = btnRect.left - toggleRect.left;

        pill.style.width = `${width}px`;
        pill.style.transform = `translateX(${left}px) translateY(-50%)`;
      };

      const showImages = () => {
        movePillToButton(imageBtn);

        imageSwiper.classList.remove("opacity-0", "pointer-events-none");
        imageSwiper.classList.add("opacity-100");

        planSwiper.classList.remove("opacity-100");
        planSwiper.classList.add("opacity-0", "pointer-events-none");

        updateNavVisibility(imageSwiper);
      };

      const showPlans = () => {
        movePillToButton(planBtn);

        planSwiper.classList.remove("opacity-0", "pointer-events-none");
        planSwiper.classList.add("opacity-100");

        imageSwiper.classList.remove("opacity-100");
        imageSwiper.classList.add("opacity-0", "pointer-events-none");

        updateNavVisibility(planSwiper);
      };

      requestAnimationFrame(() => {
        showImages();
      });

      imageBtn.addEventListener("click", showImages);
      planBtn.addEventListener("click", showPlans);
    } else {
      updateNavVisibility(imageSwiper);
    }
  }
}

export default ImageToggleProperty;
