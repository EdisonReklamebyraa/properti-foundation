import Swiper from "swiper";
import { Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

function alignActiveToLeft(swiper) {
  const slide = swiper.slides[swiper.activeIndex];
  if (!slide) return;
  const slideOffset = slide.swiperSlideOffset ?? slide.offsetLeft ?? 0;

  let translate = -slideOffset;

  const min = swiper.maxTranslate();
  const max = 0;

  if (translate < min) translate = min;
  if (translate > max) translate = max;

  swiper.setTranslate(translate);
  swiper.updateProgress();
}

function updateActiveCaption(swiper, container) {
  const wrapper = container.closest(".content-media-slider");
  if (!wrapper) return;

  wrapper.querySelectorAll(".content-media-caption").forEach((el) => {
    el.classList.toggle("hidden", Number(el.dataset.captionIndex) !== swiper.activeIndex);
  });
}

export default function ContentMediaSwiper() {
  document.querySelectorAll(".contentSwiper").forEach((container) => {
    if (container.__contentMediaSwiper) return;

    const instance = new Swiper(container, {
      modules: [Pagination, Navigation],
      slidesPerView: "auto",
      spaceBetween: 20,
      loop: false,
      slideToClickedSlide: true,
      slidesPerGroup: 1,

      navigation: {
        nextEl: ".content-button-next",
        prevEl: ".content-button-prev",
      },

      on: {
        init(swiper) {
          alignActiveToLeft(swiper);
          updateActiveCaption(swiper, container);
        },
        slideChangeTransitionEnd(swiper) {
          alignActiveToLeft(swiper);
          updateActiveCaption(swiper, container);
        },
        resize(swiper) {
          alignActiveToLeft(swiper);
        },
      },
    });

    container.__contentMediaSwiper = instance;
  });
}
