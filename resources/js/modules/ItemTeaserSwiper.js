import Swiper from "swiper";
import { Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

export default function ItemTeaserSwiper() {
  document.querySelectorAll(".itemSwiper").forEach((container) => {
    if (container.__ItemTeaserSwiper) return;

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
        nextEl: ".item-button-next",
        prevEl: ".item-button-prev",
      },
    });

    container.__ItemTeaserSwiper = instance;
  });
}
