class propertyItem {
  constructor() {
    this.propertyItemMainImage = document.getElementById("property_item_main_image");
    if (this.propertyItemMainImage) {
      this.propertyItemImages = document.querySelectorAll(".swiper-slide");
      this.init();
    }
  }

  init() {
    if (this.propertyItemImages.length != 0) {
      let image = this.propertyItemImages[0].querySelector("img");
      this.propertyItemMainImage.href = image.dataset.zoom;
      this.propertyItemMainImage.src = image.dataset.zoom;
      this.propertyItemMainImage.alt = image.dataset.alt;
    } else {
      this.propertyItemMainImage.src = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAAXNSR0IArs4c6QAAAA1JREFUGFdj+P///38ACfsD/QVDRcoAAAAASUVORK5CYII=";
    }
    let allImages = document.querySelectorAll(".property_item_slide");
    let allSlider = document.querySelectorAll("[data-slider_index]");

    allImages.forEach((img, index) => {
      img.dataset.image_index = index + 1;
    });
    allSlider.forEach((img, index) => {
      img.dataset.slider_index = index + 1;
    });
    this.propertyItemImages.forEach((item) => {
      item.addEventListener("click", (e) => {
        let image = item.querySelector("img");
        this.propertyItemMainImage.href = image.dataset.zoom;
        this.propertyItemMainImage.dataset.active_index = image.dataset.image_index;
        this.propertyItemMainImage.alt = image.dataset.alt;
        this.propertyItemMainImage.src = image.dataset.zoom;

        allImages.forEach((img, index) => {
          img.dataset.image_index = index + 1;
        });
        allSlider.forEach((img, index) => {
          img.dataset.slider_index = index + 1;
        });
      });
    });
    let fsLightboxElements = document.querySelectorAll(".properti_item_lightbox");
    document.addEventListener("click", (ev) => {
      if (ev.target.classList.contains("property_item_main_image") || ev.target.id == "property_item_main_image") {
        fsLightboxElements.forEach((el) => {
          if (el.dataset.slider_index == ev.target.dataset.active_index) {
            el.click();
          }
        });
      }
    });
  }
}

export default propertyItem;
