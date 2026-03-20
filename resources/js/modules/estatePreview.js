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
    } else if (document.documentElement.lang == "de") {
      this.sold = "VERKAUFT";
      this.reserve = "Reserviert";
      this.coming_to_sale = "Demnächst zum Verkauf";
      // type
      this.plot = "Grundstück";
      this.apartment = "Wohnung";
      this.detached_house = "Einfamilienhaus";
      this.terraced_house = "Reihenhaus";
      this.leisure_property = "Ferienhaus";
      this.semi_detached_house = "Doppelhaus";
      this.rooms = "Zimmer";
      this.price = "Preis";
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

  initTouchZoom() {
    const container = document.querySelector(".properti-explorer .bg-cover");
    if (!container) return;

    let scale = 1, tx = 0, ty = 0;
    let startScale = 1, startTx = 0, startTy = 0, startDist = 0;
    let pinchLocalX = 0, pinchLocalY = 0;
    let panStartX = 0, panStartY = 0, panStartTx = 0, panStartTy = 0;
    let tapStartX = 0, tapStartY = 0, tapStartTime = 0;
    let isPan = false;
    const MAX_SCALE = 4;
    const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

    container.style.transformOrigin = "0 0";
    container.style.willChange = "transform";

    const applyTransform = () => {
      container.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    };

    const clampPan = () => {
      const W = container.offsetWidth;
      const H = container.offsetHeight;
      tx = clamp(tx, W * (1 - scale), 0);
      ty = clamp(ty, H * (1 - scale), 0);
    };

    container.addEventListener("touchstart", (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        e.stopPropagation();
        const rect = container.getBoundingClientRect();
        pinchLocalX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
        pinchLocalY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
        startScale = scale;
        startTx = tx;
        startTy = ty;
        startDist = Math.hypot(
          e.touches[1].clientX - e.touches[0].clientX,
          e.touches[1].clientY - e.touches[0].clientY
        );
      } else if (e.touches.length === 1) {
        tapStartX = e.touches[0].clientX;
        tapStartY = e.touches[0].clientY;
        tapStartTime = Date.now();
        isPan = false;
        if (scale > 1) {
          e.preventDefault();
          e.stopPropagation();
          panStartX = e.touches[0].clientX;
          panStartY = e.touches[0].clientY;
          panStartTx = tx;
          panStartTy = ty;
        }
      }
    }, { passive: false });

    container.addEventListener("touchmove", (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        e.stopPropagation();
        const dist = Math.hypot(
          e.touches[1].clientX - e.touches[0].clientX,
          e.touches[1].clientY - e.touches[0].clientY
        );
        const newScale = clamp(startScale * (dist / startDist), 1, MAX_SCALE);
        tx = startTx + pinchLocalX * (1 - newScale / startScale);
        ty = startTy + pinchLocalY * (1 - newScale / startScale);
        scale = newScale;
        clampPan();
        applyTransform();
      } else if (e.touches.length === 1 && scale > 1) {
        e.preventDefault();
        e.stopPropagation();
        isPan = true;
        tx = panStartTx + (e.touches[0].clientX - panStartX);
        ty = panStartTy + (e.touches[0].clientY - panStartY);
        clampPan();
        applyTransform();
      }
    }, { passive: false });

    container.addEventListener("touchend", (e) => {
      // Transitioning from 2-finger pinch to 1-finger pan: re-anchor pan origin
      // to the remaining touch so the next move doesn't jump.
      if (e.touches.length === 1 && scale > 1) {
        panStartX = e.touches[0].clientX;
        panStartY = e.touches[0].clientY;
        panStartTx = tx;
        panStartTy = ty;
        isPan = false;
        tapStartX = e.touches[0].clientX;
        tapStartY = e.touches[0].clientY;
        tapStartTime = Date.now();
        return;
      }

      if (scale < 1.05) {
        scale = 1; tx = 0; ty = 0;
        container.style.transition = "transform 0.25s ease";
        applyTransform();
        setTimeout(() => { container.style.transition = ""; }, 250);
      }

      // For short taps: suppress browser's own click synthesis and dispatch our own.
      // This is needed because touch-action:none + SVG is unreliable for native click synthesis.
      if (!isPan && e.changedTouches.length === 1) {
        const dx = e.changedTouches[0].clientX - tapStartX;
        const dy = e.changedTouches[0].clientY - tapStartY;
        if (Math.hypot(dx, dy) < 10 && Date.now() - tapStartTime < 300) {
          e.preventDefault();
          const el = document.elementFromPoint(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
          if (el) {
            const target = el.closest('[data-slug]') || el;
            target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
          }
        }
      }
    }, { passive: false });
  }

  init() {
    const container = document.querySelector(".properti-explorer");
    const popBox = document.createElement("div");
    popBox.classList.add("preview-box");
    container.append(popBox);

    this.initTouchZoom();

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
        if (ev.target.parentElement.dataset.localized == "false") {
          popBox.style.display = "none";
          return;
        }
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
          if (ele.classList.contains("st0")) {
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
      popBox.innerHTML = popBox.innerHTML + `<br><p style="margin-top:.5rem;margin-bottom: -1.6rem;">${this.price}: NOK ${new Intl.NumberFormat("nb-NO").format(target.dataset.price)}</p>`;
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
