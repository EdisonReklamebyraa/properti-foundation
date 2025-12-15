import Swiper from "swiper";
import { Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

export default function PropertySwiper() {
  document.querySelectorAll(".property-swiper").forEach((container) => {
    if (container.__PropertySwiper) return;

    const instance = new Swiper(container, {
      modules: [Pagination, Navigation],
      slidesPerView: 1,
      spaceBetween: 20,
      loop: true,
      navigation: {
        nextEl: ".property-button-next",
        prevEl: ".property-button-prev",
      },
      watchOverflow: false,
    });

    container.__PropertySwiper = instance;
  });
}
