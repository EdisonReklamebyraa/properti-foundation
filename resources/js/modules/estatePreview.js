class estatePreview {
  constructor() {
    this.property_items = document.querySelectorAll(".properti-explorer");
    if (this.property_items.length != 0) {
      this.transText();
      this.init();
    }
  }

  transText() {
    if (document.documentElement.lang == "nb") {
      this.sold = "SOLGT";
      this.reserve = "Reservert";
      this.coming_to_sale = "Kommer for salg";
      // type
      this.plot = "tomt";
      this.apartment = "leilighet";
      this.detached_house = "enebolig";
      this.terraced_house = "rekkehus";
      this.leisure_property = "fritidsbolig";
      this.semi_detached_house = "tomannsbolig";
      this.rooms = "roms";
      this.price = "Pris";
    } else {
      this.sold = "SOLD";
      this.reserve = "Reserved";
      this.coming_to_sale = "Coming for sale";
      this.rooms = "rooms";
      this.price = "Price";
      // type
      this.plot = "plot";
      this.apartment = "apartment";
      this.detached_house = "detached house";
      this.terraced_house = "terraced house";
      this.leisure_property = "leisure property";
      this.semi_detached_house = "semi-detached house";
    }
  }

  init() {
    const container = document.querySelector(".properti-explorer");
    const popBox = document.createElement("div");
    popBox.classList.add("preview-box");
    container.append(popBox);

    // Highlight the current property item on load
    document.querySelectorAll('[data-current="true"]').forEach((el) => {
      el.classList.add("current");
    });

    let margin = 50;

    if (window.matchMedia("(max-width: 600px)").matches) {
      margin = 0;
    }

    // console.log(popBox);
    container.addEventListener("mousemove", (ev) => {
      popBox.style.top = ev.clientY + margin + "px";
      popBox.style.right = ev.clientX + "px";
      popBox.style.left = ev.clientX + margin + "px";
      // console.log(popBox);
      if (ev.target.parentElement.classList.contains("property_item_svg")) {
        console.log(ev);
        if (ev.target.parentElement.dataset.slug) {
          this.setContent(ev.target.parentElement, popBox);
        }
        popBox.style.display = "block";
        return;
      }
      popBox.style.display = "none";
    });

    var x = document.querySelector(".property_explorer_svg");
    if (x) {
      x.addEventListener(
        "click",
        (ev) => {
          const ele = ev.target;
          if (ele.classList.contains("st0") || ele.classList.contains("st2")) {
            const item = ele.parentElement;
            estate_items.forEach((estate) => {
              if (estate.id == item.dataset.id) {
                location.href = estate.url;
              }
            });
          }
        },
        { passive: true },
      );
    }
  }

  setContent(target, popBox) {
    popBox.classList.add("estate-popup");
    popBox.innerHTML = "<strong>" + target.dataset.name + "</strong>";
    if (target.dataset.sold == "1") {
      popBox.innerHTML = popBox.innerHTML + `<br>(${this.sold})`;
    }
    if (target.dataset.coming_for_sale == "true") {
      popBox.innerHTML = popBox.innerHTML + `<br><p style="margin-top:-1px;margin-bottom: -1.3rem;">${this.coming_to_sale}</p>`;
    }
    if (target.dataset.reserved == "true") {
      popBox.innerHTML = popBox.innerHTML + `<br><p style="margin-top:-1px;margin-bottom: -1.3rem;">${this.reserve}</p>`;
    }

    if (target.dataset.coming_for_sale != "true" && target.dataset.sold == "0" && parseInt(target.dataset.price) > 0) {
      popBox.innerHTML = popBox.innerHTML + `<br><p style="margin-top:.5rem;margin-bottom: -1.6rem;">${this.price}: kr ${new Intl.NumberFormat("nb-NO").format(target.dataset.price)}</p>`;
    }

    if (target.dataset.type) {
      let type;
      if (target.dataset.type == "apartment") {
        type = this.apartment;
      } else if (target.dataset.type == "plot") {
        type = this.plot;
      } else if (target.dataset.type == "detached_house") {
        type = this.detached_house;
      } else if (target.dataset.type == "terraced_house") {
        type = this.terraced_house;
      } else if (target.dataset.type == "leisure_property") {
        type = this.leisure_property;
      } else if (target.dataset.type == "semi_detached_house") {
        type = this.semi_detached_house;
      }
      if (parseInt(target.dataset.rooms) > 0) {
        popBox.innerHTML = popBox.innerHTML + "<br>" + target.dataset.rooms + `-${this.rooms}` + " " + type;
      } else if (type) {
        popBox.innerHTML = popBox.innerHTML + "<br>" + type;
      }
    }
    if (target.dataset.size && parseInt(target.dataset.size) > 0) {
      popBox.innerHTML = popBox.innerHTML + "<br>BRA: " + target.dataset.size;
    }
    popBox.id = "info-" + target.id;
  }
}

export default estatePreview;
