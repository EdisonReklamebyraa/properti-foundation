class ImageParralax {
  constructor() {
    this.init();
  }

  init() {
    console.log("hello");
    const images = document.querySelectorAll(".parallax-image");
    if (!images.length) return;

    const speed = 0.1;

    const updateParallax = () => {
      images.forEach((img) => {
        const rect = img.getBoundingClientRect();
        const offset = rect.top * speed;
        img.style.transform = `translateY(${offset}px)`;
      });
    };

    const onScroll = () => {
      requestAnimationFrame(updateParallax);
    };

    window.addEventListener("scroll", onScroll);
    updateParallax();
  }
}

export default ImageParralax;
