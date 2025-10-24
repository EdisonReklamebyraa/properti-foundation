// modules/ContentMediaSwiper.js
import Swiper from "swiper";
import { Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

export default function ContentMediaSwiper() {
  document.querySelectorAll(".contentSwiper").forEach((container) => {
    if (container.__contentMediaSwiper) return;

    const instance = new Swiper(container, {
      modules: [Pagination, Navigation],
      slidesPerView: "auto",
      spaceBetween: 20,
      observer: true,
      observeParents: true,
      freeMode: true,
      watchSlidesProgress: true,
      loop: true,
      navigation: {
        nextEl: ".content-button-next",
        prevEl: ".content-button-prev",
      },
    });

    container.__contentMediaSwiper = instance;
  });
}
