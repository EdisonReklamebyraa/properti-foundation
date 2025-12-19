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

export default function ImageSlider() {
  document.querySelectorAll(".imageSwiper").forEach((container) => {
    if (container.__ImageSlider) return;

    const scope = container.closest("section") || document;
    const nextBtn = scope.querySelector(".slider-button-next");
    const prevBtn = scope.querySelector(".slider-button-prev");

    const instance = new Swiper(container, {
      modules: [Pagination, Navigation],
      slidesPerView: "auto",
      spaceBetween: 20,
      loop: false,
      slideToClickedSlide: true,
      slidesPerGroup: 1,

      navigation: {
        nextEl: nextBtn,
        prevEl: prevBtn,
        hideOnClick: false,
      },

      on: {
        init(swiper) {
          alignActiveToLeft(swiper);
        },
        slideChangeTransitionEnd(swiper) {
          alignActiveToLeft(swiper);
        },
        resize(swiper) {
          alignActiveToLeft(swiper);
        },
      },
    });

    container.__ImageSlider = instance;
  });
}
