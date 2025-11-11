import Swiper from "swiper";
import { Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

export default function ArticleTeaserSwiper() {
  document.querySelectorAll(".articleSwiper").forEach((container) => {
    if (container.__ArticleTeaserSwiper) return;

    const instance = new Swiper(container, {
      modules: [Pagination, Navigation],
      slidesPerView: 1.1,
      spaceBetween: 20,
      loop: true,
      breakpoints: {
        768: {
          slidesPerView: 3,
          spaceBetween: 20,
        },
      },
      navigation: {
        nextEl: ".article-button-next",
        prevEl: ".article-button-prev",
      },
    });

    container.__ArticleTeaserSwiper = instance;
  });
}
