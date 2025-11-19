import Swiper from "swiper";
import { Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

function alignActiveToLeft(swiper) {
  const slide = swiper.slides[swiper.activeIndex];
  if (!slide) return;

  const slideOffset = (slide.swiperSlideOffset ?? slide.offsetLeft) || 0;

  // base translate for left-align
  let translate = -slideOffset;

  // clamp between allowed min/max translate
  const min = swiper.maxTranslate(); // usually negative
  const max = 0;

  if (translate < min) translate = min;
  if (translate > max) translate = max;

  swiper.setTranslate(translate);
  swiper.updateProgress();
}

function alignActiveToRight(swiper) {
  const slide = swiper.slides[swiper.activeIndex];
  if (!slide) return;

  const slideOffset = (slide.swiperSlideOffset ?? slide.offsetLeft) || 0;
  const slideWidth = slide.offsetWidth || 0;
  const containerWidth = swiper.width || swiper.el.clientWidth || slide.parentElement.offsetWidth || 0;

  // base translate for right-align: right edge of slide at right edge of container
  let translate = containerWidth - (slideOffset + slideWidth);

  // clamp so we never reveal "empty space"
  const min = swiper.maxTranslate();
  const max = 0;

  if (translate < min) translate = min;
  if (translate > max) translate = max;

  swiper.setTranslate(translate);
  swiper.updateProgress();
}

export default function ContentMediaSwiper() {
  document.querySelectorAll(".contentSwiper").forEach((container) => {
    if (container.__contentMediaSwiper) return;

    const instance = new Swiper(container, {
      modules: [Pagination, Navigation],
      slidesPerView: "auto",
      spaceBetween: 20,
      loop: true,
      loopAdditionalSlides: 2,
      slideToClickedSlide: true,

      navigation: {
        nextEl: ".content-button-next",
        prevEl: ".content-button-prev",
      },

      on: {
        init(swiper) {
          swiper.__lastAlign = "left";
          alignActiveToLeft(swiper);
        },

        // runs after every change (buttons or swipe)
        slideChangeTransitionEnd(swiper) {
          const dir = swiper.swipeDirection || "next";

          if (dir === "prev") {
            alignActiveToRight(swiper);
            swiper.__lastAlign = "right";
          } else {
            alignActiveToLeft(swiper);
            swiper.__lastAlign = "left";
          }
        },

        // keep layout correct on resize / breakpoint change
        resize(swiper) {
          if (swiper.__lastAlign === "right") {
            alignActiveToRight(swiper);
          } else {
            alignActiveToLeft(swiper);
          }
        },
      },
    });

    container.__contentMediaSwiper = instance;
  });
}
